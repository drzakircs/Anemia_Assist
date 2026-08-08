# Model retraining and export guide

## Requirements

Python packages:

- numpy
- pandas
- scipy
- scikit-learn

## Input dataset

The training script expects a CSV containing:

- `report_id`
- `target_binary_corrected`
- WBC, RBC, HGB, HCT, MCV, MCH, MCHC, PLT

The public repository does not include the clinical training dataset.

## Command

```bash
python training/train_export_browser_model.py \
  --data /secure/path/cbc_morphology_corrected.csv \
  --output model
```

## Exported files

- `model/model.json`
- `model/training_results.json`
- `model/consistency_cases.json`

The training script may also create row-level research outputs during development. Do not publish patient-level or record-level outputs to GitHub Pages.

## Required review after retraining

1. Confirm target provenance and adjudication.
2. Review class balance and missingness.
3. Perform nested or repeated validation.
4. Evaluate calibration and subgroup performance.
5. Review threshold and referral policy.
6. Run JavaScript consistency tests.
7. Update the model card.
8. Increment model and service-worker versions.
9. Obtain clinical and governance approval.
