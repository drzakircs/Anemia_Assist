# Model card — AnemiaAssist CBC Morphology Risk Ensemble

## Model identity

- Name: AnemiaAssist CBC Morphology Risk Ensemble
- Version: 2026.07.30-v1
- Runtime: browser-native JavaScript
- Model file: `model/model.json`
- Required predictors: 8 core CBC values
- Output: calibrated probability of an abnormal/anemic RBC morphology target

## Intended use

Supervised clinical decision support for adult, nonpregnant CBC review in a research or locally validated setting. The score can support prioritization, structured review, and uncertainty referral.

## Out-of-scope use

- Autonomous diagnosis
- Treatment recommendations
- Paediatric application
- Pregnancy application
- External laboratories without validation
- Etiological classification
- Emergency triage replacement
- Population screening without governance and recalibration

## Training data

- 744 paired CBC and morphology reports
- 396 morphology-derived Anemic targets
- 348 morphology-derived Healthy targets
- 81 source-folder labels corrected using paired morphology report text

Demographic, site, analyzer, altitude, smoking, medication, diagnosis, and outcome metadata were unavailable.

## Predictors

Core values:

`WBC, RBC, HGB, HCT, MCV, MCH, MCHC, PLT`

Deterministic derived features:

- Mentzer index
- HGB/HCT ratio
- HCT/RBC ratio
- HGB/RBC ratio
- MCV×RBC
- MCH/RBC ratio
- Platelet/WBC ratio
- Shine–Lal index
- England–Fraser index

Derived indices are predictors only and must not be interpreted as standalone diagnoses.

## Architecture

1. L2-regularized, class-balanced logistic regression after standardization.
2. Gradient boosting with shallow trees.
3. Weighted blend selected by cross-fitted log loss.
4. Platt calibration on blended log odds.
5. Three development-derived operating thresholds.
6. Selective referral band.
7. Class-conditional conformal prediction.

## Internal validation

Five-fold cross-fitting was used for base predictions. Calibration was also cross-fitted. The balanced operating point produced:

| Metric | Estimate | 95% bootstrap interval |
|---|---:|---:|
| Accuracy | 0.919 | 0.898–0.937 |
| Balanced accuracy | 0.918 | 0.896–0.936 |
| Sensitivity | 0.944 | 0.919–0.965 |
| Specificity | 0.891 | 0.853–0.920 |
| F1 | 0.926 | 0.906–0.942 |
| MCC | 0.838 | 0.795–0.874 |
| ROC-AUC | 0.964 | 0.949–0.977 |
| PR-AUC | 0.972 | 0.958–0.983 |
| Brier score | 0.063 | 0.050–0.077 |

The referral policy accepted approximately 91.3% of internal cross-fitted predictions and achieved accepted-case balanced accuracy of approximately 0.954.

## Thresholds

- Screening: prioritizes sensitivity ≥0.95 where feasible.
- Balanced: maximizes MCC, with balanced accuracy and F1 as tie-breakers.
- Confirmation: prioritizes specificity ≥0.95 where feasible.

The web interface uses the balanced threshold for classification and the referral band for uncertainty.

## Explainability

The interface displays signed standardized logistic contributions. This is a transparent component-level explanation. It is not a causal analysis and does not fully explain the gradient-boosting component.

## Risks

- Target-label error or ambiguity
- Dataset shift
- Calibration drift
- Underrepresentation of normocytic abnormal patterns
- Missing demographic/subgroup evidence
- Input transcription and unit errors
- Automation bias
- False reassurance from a low score
- Overreaction to a high score

## Required validation before clinical deployment

1. Independent expert adjudication of labels.
2. Locked-model external validation.
3. Analyzer/site-specific calibration assessment.
4. Subgroup performance assessment.
5. Prospective workflow and safety evaluation.
6. Clinical governance approval and version control.
