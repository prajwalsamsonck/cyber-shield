# Model Card

## Purpose

The classifier converts six Trivy finding counts into an overall risk label:
Low, Medium, High, or Critical. Trivy performs vulnerability detection; the
classifier only summarizes the resulting counts.

## Model

- Algorithm: `RandomForestClassifier`
- Trees: 200
- Maximum depth: 12
- Class weighting: balanced
- Random seed: 42

## Inputs

`critical`, `high`, `medium`, `low`, `secrets`, and `misconfigs`.

## Training and Evaluation

The model is trained on `model/training_dataset.csv`. The training script uses
five-fold stratified cross-validation and writes reproducible results to
`model/metrics.json` before fitting the final model on all labelled rows.

Current cross-validation results:

- Accuracy: 57.5%
- Balanced accuracy: 60.1%
- Strongest class: Critical (94.1% F1)
- Weakest class: Medium (20.0% F1)

These results reinforce that additional real, consistently labelled scan data
is the highest-priority model improvement.

## Application Rules

A scan with zero findings is assigned Low risk before model inference. The
dashboard's 0-100 risk score is a separate weighted display metric and does
not determine the model class.

## Limitations

- The labelled dataset is small and manually curated.
- Counts do not capture exploitability, reachability, package importance,
  available fixes, EPSS, or runtime exposure.
- Cross-validation on a small dataset has high variance.
- Tree-vote confidence is not a calibrated real-world probability.

The output is appropriate for demonstration and prioritization, not as the
sole basis for production security decisions.
