# Architecture

Cyber Shield is a local full-stack application with a React dashboard and a
Flask API.

```mermaid
flowchart LR
    User["User"] --> React["React dashboard"]
    React -->|JSON over /api| Flask["Flask API"]
    Flask --> Trivy["Trivy CLI"]
    Trivy --> Registry["Container registry"]
    Trivy --> Report["Trivy JSON"]
    Report --> Parser["Feature extraction"]
    Parser --> Model["Random Forest classifier"]
    Model --> Flask
    Flask --> SQLite["SQLite scan history"]
    Flask --> Files["Raw JSON reports"]
    Flask --> React
```

## Components

- `frontend/`: React, Vite, Tailwind CSS, Chart.js, and Axios.
- `app.py`: API routes, Trivy process execution, feature extraction, model
  inference, persistence, and production frontend serving.
- `model/`: labelled training data, advisory reference data, training script,
  metrics, and serialized classifier.
- `database/`: runtime SQLite database location.
- `scans/`: runtime raw Trivy report location.
- `tests/`: backend unit and API tests.

## Scan Lifecycle

1. The dashboard sends an image reference to `POST /api/scans`.
2. Flask validates the reference and invokes `trivy image --format json`.
3. The report parser counts Critical, High, Medium, Low, secret, and
   misconfiguration findings.
4. The classifier predicts Low, Medium, High, or Critical risk.
5. Flask stores the summary in SQLite and the complete report as JSON.
6. The dashboard refreshes its metrics, charts, model view, and reports.

## Trust Boundaries

Container image names and registry responses are untrusted inputs. The backend
uses argument-list subprocess execution instead of shell interpolation,
validates image-reference characters, limits scan duration, and confines raw
report downloads to the `scans/` directory.
