#!/usr/bin/env python3
"""Train and evaluate the Cyber Shield risk classifier."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
)
from sklearn.model_selection import StratifiedKFold, cross_val_predict

MODEL_DIR = Path(__file__).resolve().parent
TRAINING_DATA_PATH = MODEL_DIR / "training_dataset.csv"
ADVISORY_REFERENCE_PATH = MODEL_DIR / "github_advisories.csv"
MODEL_OUTPUT_PATH = MODEL_DIR / "risk_classifier.pkl"
METRICS_OUTPUT_PATH = MODEL_DIR / "metrics.json"

FEATURE_COLUMNS = [
    "critical",
    "high",
    "medium",
    "low",
    "secrets",
    "misconfigs",
]
LABEL_COLUMN = "risk_label"
CLASS_ORDER = ["Low", "Medium", "High", "Critical"]


def build_classifier() -> RandomForestClassifier:
    return RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=1,
        random_state=42,
        class_weight="balanced",
    )


def load_training_data() -> pd.DataFrame:
    data = pd.read_csv(TRAINING_DATA_PATH)
    required_columns = FEATURE_COLUMNS + [LABEL_COLUMN]
    missing = [column for column in required_columns if column not in data.columns]
    if missing:
        raise ValueError(f"Training dataset is missing columns: {', '.join(missing)}")

    data = data[required_columns].copy()
    for column in FEATURE_COLUMNS:
        data[column] = pd.to_numeric(data[column], errors="raise").astype(int)
        if (data[column] < 0).any():
            raise ValueError(f"Training feature '{column}' cannot contain negatives.")

    invalid_labels = sorted(set(data[LABEL_COLUMN]) - set(CLASS_ORDER))
    if invalid_labels:
        raise ValueError(f"Unsupported risk labels: {', '.join(invalid_labels)}")
    return data


def advisory_reference_summary() -> dict | None:
    """Summarize the advisory export without treating it as labelled scan data."""
    if not ADVISORY_REFERENCE_PATH.is_file():
        return None

    advisories = pd.read_csv(ADVISORY_REFERENCE_PATH)
    if "Severity" not in advisories.columns:
        return {"rows": len(advisories), "severityCounts": {}}

    severity_counts = (
        advisories["Severity"].astype(str).str.strip().value_counts().sort_index()
    )
    return {
        "rows": len(advisories),
        "severityCounts": {
            str(severity): int(count)
            for severity, count in severity_counts.items()
        },
    }


def evaluate_classifier(data: pd.DataFrame) -> dict:
    features = data[FEATURE_COLUMNS].to_numpy()
    labels = data[LABEL_COLUMN]
    folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    predictions = cross_val_predict(build_classifier(), features, labels, cv=folds)

    return {
        "evaluation": "5-fold stratified cross-validation",
        "accuracy": round(float(accuracy_score(labels, predictions)), 4),
        "balancedAccuracy": round(
            float(balanced_accuracy_score(labels, predictions)), 4
        ),
        "classificationReport": classification_report(
            labels,
            predictions,
            labels=CLASS_ORDER,
            output_dict=True,
            zero_division=0,
        ),
        "confusionMatrix": {
            "labels": CLASS_ORDER,
            "values": confusion_matrix(
                labels, predictions, labels=CLASS_ORDER
            ).tolist(),
        },
    }


def main() -> None:
    data = load_training_data()
    metrics = {
        "trainingRows": len(data),
        "features": FEATURE_COLUMNS,
        "classDistribution": {
            label: int(count)
            for label, count in data[LABEL_COLUMN].value_counts().items()
        },
        "advisoryReference": advisory_reference_summary(),
        **evaluate_classifier(data),
    }

    classifier = build_classifier()
    classifier.fit(data[FEATURE_COLUMNS].to_numpy(), data[LABEL_COLUMN])
    joblib.dump(classifier, MODEL_OUTPUT_PATH)
    METRICS_OUTPUT_PATH.write_text(
        json.dumps(metrics, indent=2), encoding="utf-8"
    )

    print(f"Training rows: {len(data)}")
    print(f"Accuracy: {metrics['accuracy']:.1%}")
    print(f"Balanced accuracy: {metrics['balancedAccuracy']:.1%}")
    print(f"Model: {MODEL_OUTPUT_PATH}")
    print(f"Metrics: {METRICS_OUTPUT_PATH}")


if __name__ == "__main__":
    main()
