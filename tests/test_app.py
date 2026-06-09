import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import app as cyber_shield


class CyberShieldTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        root = Path(self.temp_dir.name)
        self.database_patch = patch.object(cyber_shield, "DATABASE_PATH", root / "history.db")
        self.database_patch.start()
        cyber_shield.init_db()
        self.client = cyber_shield.app.test_client()

    def tearDown(self):
        self.database_patch.stop()
        self.temp_dir.cleanup()

    def test_parse_trivy_report_counts_findings(self):
        report = {
            "Results": [
                {
                    "Vulnerabilities": [
                        {"Severity": "CRITICAL"},
                        {"Severity": "HIGH"},
                        {"Severity": "MEDIUM"},
                        {"Severity": "LOW"},
                    ],
                    "Secrets": [{}, {}],
                    "Misconfigurations": [{}],
                }
            ]
        }
        features = cyber_shield.parse_trivy_report(report)
        self.assertEqual(features, cyber_shield.ScanFeatures(1, 1, 1, 1, 2, 1))

    def test_scan_api_rejects_empty_image(self):
        response = self.client.post("/api/scans", json={})
        self.assertEqual(response.status_code, 400)

    def test_scan_api_rejects_invalid_image_reference(self):
        response = self.client.post("/api/scans", json={"image": "bad image; rm -rf"})
        self.assertEqual(response.status_code, 400)

    def test_zero_finding_scan_is_low_and_persisted(self):
        report_path = cyber_shield.ROOT / "scans" / "test.json"
        with (
            patch.object(cyber_shield, "run_trivy_json", return_value={"Results": []}),
            patch.object(cyber_shield, "save_scan_json", return_value=report_path),
        ):
            response = self.client.post("/api/scans", json={"image": "scratch:test"})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json["predictedRisk"], "Low")
        self.assertEqual(response.json["riskScore"], 0)
        self.assertEqual(len(self.client.get("/api/reports").json), 1)

    def test_dashboard_and_spa_routes_load(self):
        self.assertEqual(self.client.get("/api/dashboard").status_code, 200)
        response = self.client.get("/trivy")
        self.assertEqual(response.status_code, 200)
        response.close()


if __name__ == "__main__":
    unittest.main()
