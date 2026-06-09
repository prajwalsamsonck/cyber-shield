#!/usr/bin/env python3
"""Cyber Shield Flask application."""

from __future__ import annotations

import json
import os
import re
import shutil
import sqlite3
import subprocess
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path

import joblib
from flask import Flask, jsonify, request, send_from_directory

ROOT = Path(__file__).resolve().parent
DATABASE_DIR = ROOT / "database"
DATABASE_PATH = DATABASE_DIR / "scan_history.db"
SCANS_DIR = ROOT / "scans"
MODEL_PATH = ROOT / "model" / "risk_classifier.pkl"
FRONTEND_DIST = ROOT / "frontend" / "dist"

FEATURE_ORDER = ("critical", "high", "medium", "low", "secrets", "misconfigs")
IMAGE_REFERENCE_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._/@:-]{0,254}$")
TRIVY_FALLBACK_PATHS = ("/opt/homebrew/bin/trivy", "/usr/local/bin/trivy")

app = Flask(__name__)


@dataclass(frozen=True)
class ScanFeatures:
    """Finding counts passed to the risk classifier."""

    critical: int
    high: int
    medium: int
    low: int
    secrets: int
    misconfigs: int

    def as_model_row(self) -> list[list[int]]:
        return [[getattr(self, name) for name in FEATURE_ORDER]]


def resolve_trivy_executable() -> str:
    """Resolve Trivy from TRIVY_BIN, PATH, or common Homebrew locations."""
    override = os.getenv("TRIVY_BIN", "").strip()
    if override and Path(override).is_file():
        return override

    executable = shutil.which("trivy")
    if executable:
        return executable

    for candidate in TRIVY_FALLBACK_PATHS:
        if Path(candidate).is_file():
            return candidate
    raise FileNotFoundError("trivy")


def get_connection() -> sqlite3.Connection:
    DATABASE_DIR.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


@contextmanager
def database_connection():
    connection = get_connection()
    try:
        yield connection
    finally:
        connection.close()


def init_db() -> None:
    with database_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                image_name TEXT NOT NULL,
                critical INTEGER NOT NULL,
                high INTEGER NOT NULL,
                medium INTEGER NOT NULL,
                low INTEGER NOT NULL,
                secrets INTEGER NOT NULL,
                misconfigs INTEGER NOT NULL,
                predicted_risk TEXT NOT NULL,
                created_at TEXT NOT NULL,
                report_path TEXT
            );
            """
        )
        connection.commit()


@lru_cache(maxsize=1)
def load_classifier():
    if not MODEL_PATH.is_file():
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}. Run: python model/train_model.py"
        )
    return joblib.load(MODEL_PATH)


def parse_trivy_report(data: dict) -> ScanFeatures:
    counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    secrets = 0
    misconfigs = 0

    for result in data.get("Results") or []:
        for vulnerability in result.get("Vulnerabilities") or []:
            severity = str(vulnerability.get("Severity") or "").strip().lower()
            if severity in counts:
                counts[severity] += 1
        secrets += len(result.get("Secrets") or [])
        misconfigs += len(result.get("Misconfigurations") or [])

    return ScanFeatures(
        critical=counts["critical"],
        high=counts["high"],
        medium=counts["medium"],
        low=counts["low"],
        secrets=secrets,
        misconfigs=misconfigs,
    )


def run_trivy_json(image: str, timeout_seconds: int = 900) -> dict:
    try:
        completed = subprocess.run(
            [resolve_trivy_executable(), "image", "--format", "json", image],
            capture_output=True,
            text=True,
            timeout=timeout_seconds,
            check=False,
        )
    except FileNotFoundError as error:
        raise RuntimeError(
            "Trivy is not installed or cannot be found. Install Trivy or set TRIVY_BIN."
        ) from error
    except subprocess.TimeoutExpired as error:
        raise RuntimeError(
            f"Trivy scan timed out after {timeout_seconds} seconds."
        ) from error

    stdout = (completed.stdout or "").strip()
    stderr = (completed.stderr or "").strip()
    if not stdout:
        detail = stderr.splitlines()[-1] if stderr else "No scanner output was returned."
        if len(detail) > 350:
            detail = f"{detail[:347]}..."
        raise RuntimeError(
            "Trivy could not scan that image. Check the image name, network connection, "
            f"and registry access. Details: {detail}"
        )

    try:
        return json.loads(stdout)
    except json.JSONDecodeError as error:
        raise RuntimeError(
            f"Trivy returned invalid JSON (exit code {completed.returncode})."
        ) from error


def save_scan_json(scan_id: int, payload: dict) -> Path:
    SCANS_DIR.mkdir(parents=True, exist_ok=True)
    path = SCANS_DIR / f"scan_{scan_id}.json"
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return path


def fetch_scan(scan_id: int) -> sqlite3.Row | None:
    with database_connection() as connection:
        return connection.execute(
            "SELECT * FROM scans WHERE id = ?;", (scan_id,)
        ).fetchone()


def latest_scan() -> sqlite3.Row | None:
    with database_connection() as connection:
        return connection.execute(
            "SELECT * FROM scans ORDER BY id DESC LIMIT 1;"
        ).fetchone()


def risk_score(features: ScanFeatures) -> int:
    weighted = (
        features.critical * 20
        + features.high * 8
        + features.medium * 2
        + features.low * 0.5
        + features.secrets * 15
        + features.misconfigs * 5
    )
    return min(100, round(weighted))


def serialize_scan(row: sqlite3.Row) -> dict:
    features = ScanFeatures(
        critical=row["critical"],
        high=row["high"],
        medium=row["medium"],
        low=row["low"],
        secrets=row["secrets"],
        misconfigs=row["misconfigs"],
    )
    return {
        "id": row["id"],
        "image": row["image_name"],
        **{name: getattr(features, name) for name in FEATURE_ORDER},
        "predictedRisk": row["predicted_risk"],
        "riskScore": risk_score(features),
        "createdAt": row["created_at"],
        "reportPath": row["report_path"],
    }


def perform_scan(image: str) -> dict:
    report = run_trivy_json(image)
    features = parse_trivy_report(report)
    classifier = load_classifier()
    model_row = features.as_model_row()
    total_findings = sum(model_row[0])
    predicted_risk = (
        "Low" if total_findings == 0 else str(classifier.predict(model_row)[0])
    )

    with database_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO scans (
                image_name, critical, high, medium, low,
                secrets, misconfigs, predicted_risk, created_at, report_path
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            (
                image,
                *model_row[0],
                predicted_risk,
                datetime.now(timezone.utc).isoformat(),
                None,
            ),
        )
        connection.commit()
        scan_id = int(cursor.lastrowid)

    report_path = save_scan_json(scan_id, report)
    with database_connection() as connection:
        connection.execute(
            "UPDATE scans SET report_path = ? WHERE id = ?;",
            (str(report_path.relative_to(ROOT)), scan_id),
        )
        connection.commit()

    row = fetch_scan(scan_id)
    if row is None:
        raise RuntimeError("The completed scan could not be loaded.")

    result = serialize_scan(row)
    if hasattr(classifier, "predict_proba"):
        result["confidence"] = round(
            float(max(classifier.predict_proba(model_row)[0])), 4
        )
    return result


@app.get("/api/health")
def api_health():
    try:
        trivy_ready = bool(resolve_trivy_executable())
    except FileNotFoundError:
        trivy_ready = False

    model_ready = MODEL_PATH.is_file()
    return jsonify(
        {
            "status": "ok" if trivy_ready and model_ready else "degraded",
            "modelReady": model_ready,
            "trivyReady": trivy_ready,
        }
    )


@app.get("/api/dashboard")
def api_dashboard():
    row = latest_scan()
    if row is None:
        summary = {
            **{name: 0 for name in FEATURE_ORDER},
            "predictedRisk": "Low",
            "riskScore": 0,
            "assessedImage": None,
            "lastUpdated": datetime.now(timezone.utc).isoformat(),
        }
    else:
        scan = serialize_scan(row)
        summary = {
            **scan,
            "assessedImage": scan["image"],
            "lastUpdated": scan["createdAt"],
        }

    with database_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM scans ORDER BY id DESC LIMIT 10;"
        ).fetchall()

    summary["scanHistory"] = [
        {
            "id": item["id"],
            "label": item["image_name"],
            "critical": item["critical"],
            "high": item["high"],
            "medium": item["medium"],
        }
        for item in reversed(rows)
    ]
    return jsonify(summary)


@app.post("/api/scans")
def api_create_scan():
    payload = request.get_json(silent=True) or {}
    image = str(payload.get("image") or "").strip()
    if not image:
        return jsonify({"error": "Enter a Docker or OCI image reference."}), 400
    if not IMAGE_REFERENCE_PATTERN.fullmatch(image):
        return jsonify({"error": "Enter a valid Docker or OCI image reference."}), 400

    try:
        return jsonify(perform_scan(image)), 201
    except Exception as error:  # Return a user-readable scanner failure to the client.
        return jsonify({"error": str(error)}), 500


@app.get("/api/prediction")
def api_prediction():
    row = latest_scan()
    if row is None:
        return jsonify({"error": "Run an image assessment first."}), 404

    scan = serialize_scan(row)
    features = ScanFeatures(**{name: row[name] for name in FEATURE_ORDER})
    classifier = load_classifier()
    confidence = None
    if hasattr(classifier, "predict_proba"):
        confidence = round(
            float(max(classifier.predict_proba(features.as_model_row())[0])), 4
        )

    return jsonify(
        {
            **scan,
            "model": type(classifier).__name__,
            "confidence": confidence,
            "features": {
                name: getattr(features, name) for name in FEATURE_ORDER
            },
        }
    )


@app.get("/api/reports")
def api_reports():
    with database_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM scans ORDER BY id DESC LIMIT 100;"
        ).fetchall()
    return jsonify([serialize_scan(row) for row in rows])


@app.get("/api/reports/<int:scan_id>/raw")
def api_raw_report(scan_id: int):
    row = fetch_scan(scan_id)
    if row is None or not row["report_path"]:
        return jsonify({"error": "Report not found."}), 404

    path = (ROOT / row["report_path"]).resolve()
    scans_root = SCANS_DIR.resolve()
    if scans_root not in path.parents or not path.is_file():
        return jsonify({"error": "Report file is missing."}), 404
    return send_from_directory(path.parent, path.name, as_attachment=True)


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def frontend(path: str):
    requested = FRONTEND_DIST / path
    if path and requested.is_file():
        return send_from_directory(FRONTEND_DIST, path)
    if (FRONTEND_DIST / "index.html").is_file():
        return send_from_directory(FRONTEND_DIST, "index.html")
    return "Frontend build missing. Run `cd frontend && npm run build`.", 503


def main() -> None:
    init_db()
    debug = os.getenv("FLASK_DEBUG", "").lower() in {"1", "true", "yes"}
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "5000"))
    app.run(host=host, port=port, debug=debug)


if __name__ == "__main__":
    main()
