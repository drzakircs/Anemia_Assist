# Package validation report

## Model verification

- Corrected target distribution: 396 Anemic, 348 Healthy
- Source-folder label mismatches corrected: 81
- Exported model records: 744
- Browser components: logistic regression and 180-tree gradient boosting
- Calibration: Platt logistic calibration
- JavaScript/Python consistency cases: 7/7 passed at tolerance <1e-9

## Internal cross-fitted results

| Metric | Estimate |
|---|---:|
| Accuracy | 0.9194 |
| Balanced accuracy | 0.9176 |
| Sensitivity | 0.9444 |
| Specificity | 0.8908 |
| Precision | 0.9078 |
| NPV | 0.9337 |
| F1 | 0.9257 |
| MCC | 0.8384 |
| ROC-AUC | 0.9645 |
| PR-AUC | 0.9720 |
| Brier score | 0.0626 |

## Referral policy

- Low boundary: 0.29
- High boundary: 0.71
- Accepted coverage: 0.913
- Accepted-case balanced accuracy: 0.954
- Accepted-case sensitivity: 0.939
- Accepted-case specificity: 0.968

## Static validation

The package includes checks for:

- required files;
- all service-worker assets;
- HTML element IDs referenced by JavaScript;
- JavaScript syntax;
- model JSON schema fields;
- GitHub Pages workflow presence;
- no public clinical training CSV;
- exported probability consistency.

## Limitation

The execution environment permitted HTTP and exported-model tests but blocked automated Chromium navigation by administrator policy. A human-browser acceptance test is therefore still included in the deployment checklist and should be completed after GitHub Pages publication.
