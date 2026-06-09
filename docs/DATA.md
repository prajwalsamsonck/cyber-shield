# Data Documentation

## Labelled Training Data

`model/training_dataset.csv` is the classifier's training dataset. It contains
40 curated scan-summary examples with these columns:

| Column | Description |
| --- | --- |
| `critical` | Critical vulnerability count |
| `high` | High vulnerability count |
| `medium` | Medium vulnerability count |
| `low` | Low vulnerability count |
| `secrets` | Secret finding count |
| `misconfigs` | Misconfiguration finding count |
| `risk_label` | Low, Medium, High, or Critical target |

The rows encode a project-specific demonstration policy. They are not a
validated industry benchmark.

## Advisory Reference Data

`model/github_advisories.csv` contains 3,350 exported GitHub Advisory Database
records. It is used for descriptive reference only.

Earlier versions grouped arbitrary advisory records into synthetic scan rows.
That approach was removed because each 80-record group contained at least one
critical advisory, causing all 42 derived rows to receive the same label and
skewing the classifier.

The advisory content is attributed in `THIRD_PARTY_NOTICES.md`.

## Runtime Data

Successful scans produce:

- Summary rows in `database/scan_history.db`
- Full scanner reports in `scans/scan_<id>.json`

Runtime data is excluded from version control.
