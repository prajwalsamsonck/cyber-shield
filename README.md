# Cyber Shield

[![CI](https://github.com/prajwalsamsonck/cyber-shield/actions/workflows/ci.yml/badge.svg)](https://github.com/prajwalsamsonck/cyber-shield/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev/)

Cyber Shield is a full-stack container image security assessment platform. It
uses Trivy to inspect Docker and OCI images, summarizes vulnerability and
configuration findings, predicts an overall risk class with a Random Forest
classifier, and stores auditable scan history.

## Features

- Real container image scanning through Trivy
- Critical, High, Medium, Low, secret, and misconfiguration summaries
- Random Forest risk classification with model confidence
- Weighted 0-100 risk score for prioritization
- Interactive React dashboard and charts
- SQLite-backed scan history
- Downloadable raw Trivy JSON reports
- CSV dataset preview
- Health checks, input validation, tests, and continuous integration

## Architecture

```mermaid
flowchart LR
    UI["React dashboard"] --> API["Flask API"]
    API --> Scanner["Trivy CLI"]
    Scanner --> Parser["Finding extraction"]
    Parser --> Model["Random Forest"]
    API --> DB["SQLite"]
    API --> Reports["Raw JSON reports"]
    Model --> UI
    DB --> UI
```

See [Architecture](docs/ARCHITECTURE.md) for the complete workflow.

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Chart.js, Framer Motion |
| Backend | Python, Flask |
| Scanner | Aqua Security Trivy |
| Model | scikit-learn Random Forest |
| Storage | SQLite and JSON files |
| Testing | Python `unittest`, Vite build, npm audit |

## Prerequisites

- Python 3.10 or newer
- Node.js 20 or newer
- [Trivy](https://trivy.dev/latest/getting-started/installation/)

Verify the tools:

```powershell
python --version
node --version
npm --version
trivy --version
```

## Installation

```powershell
git clone https://github.com/prajwalsamsonck/cyber-shield.git
cd cyber-shield

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

python model\train_model.py

cd frontend
npm ci
npm run build
cd ..
```

On macOS or Linux, activate the environment with:

```bash
source .venv/bin/activate
```

If Trivy is not on `PATH`, set `TRIVY_BIN` to its absolute executable path.
See `.env.example` for the available runtime variables.

## Run

```powershell
.\.venv\Scripts\Activate.ps1
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000).

In VS Code, the `Cyber Shield: Backend`, `Cyber Shield: Start All`,
`Cyber Shield: Train Model`, and `Cyber Shield: Run Tests` tasks are also
available through **Tasks: Run Task**.

## Development Mode

Run Flask:

```powershell
python app.py
```

Run Vite in a second terminal:

```powershell
cd frontend
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite proxies `/api`
requests to Flask on port 5000.

## Model

The classifier receives six integer features:

```text
critical, high, medium, low, secrets, misconfigs
```

It predicts one of `Low`, `Medium`, `High`, or `Critical`. The labelled
training data contains 40 curated scan summaries. Training uses five-fold
stratified cross-validation and writes evaluation results to
`model/metrics.json`. The current balanced accuracy is 60.1%; this is reported
as a baseline, not as production-grade validation.

The GitHub advisory export is reference data and is not treated as labelled
container-scan data. See [Data Documentation](docs/DATA.md) and the
[Model Card](docs/MODEL_CARD.md).

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Trivy and model readiness |
| `GET` | `/api/dashboard` | Latest assessment and chart history |
| `POST` | `/api/scans` | Run a complete image assessment |
| `GET` | `/api/prediction` | Latest model inputs and output |
| `GET` | `/api/reports` | Persisted scan summaries |
| `GET` | `/api/reports/<id>/raw` | Download a raw Trivy report |

Example:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:5000/api/scans `
  -ContentType application/json `
  -Body '{"image":"alpine:3.19"}'
```

## Testing

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v

cd frontend
npm ci
npm run build
npm audit --omit=dev
```

## Project Structure

```text
cyber-shield/
|-- app.py
|-- frontend/
|-- model/
|   |-- training_dataset.csv
|   |-- github_advisories.csv
|   |-- train_model.py
|   |-- metrics.json
|   `-- risk_classifier.pkl
|-- database/
|-- scans/
|-- tests/
|-- docs/
`-- .github/
```

## Limitations

This is an educational security engineering project. The labelled model
dataset is small, and the risk output should be used for demonstration and
prioritization rather than as the sole basis for production decisions.

## License

Application code is licensed under the [MIT License](LICENSE). Advisory
reference data and external tools retain their own licenses; see
[Third-Party Notices](THIRD_PARTY_NOTICES.md).
