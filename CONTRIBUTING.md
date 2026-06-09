# Contributing

## Development Setup

1. Create and activate a Python virtual environment.
2. Install `requirements.txt`.
3. Install Trivy and ensure `trivy --version` succeeds.
4. Run `npm ci` inside `frontend/`.
5. Train the classifier with `python model/train_model.py`.
6. Build the dashboard with `npm run build`.

## Quality Checks

Run these commands before opening a pull request:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe model\train_model.py
cd frontend
npm ci
npm run build
npm audit --omit=dev
```

## Pull Requests

- Keep changes focused and explain the behavior they change.
- Add or update tests for backend behavior.
- Rebuild `model/risk_classifier.pkl` and `model/metrics.json` when training
  data or model configuration changes.
- Do not commit local databases, scan reports, environments, or dependency
  directories.
