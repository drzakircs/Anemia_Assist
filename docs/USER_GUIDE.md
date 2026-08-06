# AnemiaAssist clinician user guide

## 1. Before use

- Confirm that the application version and model hash match the locally approved version.
- Confirm that local laboratory units match the units displayed by the application.
- Apply local critical-value and urgent-referral policies independently.
- Do not use the machine-learning score for children or pregnancy. The application displays the WHO haemoglobin rule but suppresses the ML interpretation outside the adult, nonpregnant context.

## 2. Enter patient context

Select the WHO population category. The category is used only for haemoglobin interpretation.

Check the adjustment box only when haemoglobin has already been appropriately adjusted for factors such as altitude and smoking. The application does not calculate these adjustments.

Patient ID and clinician fields are optional and remain in browser memory only.

## 3. Enter CBC measurements

Enter:

- WBC
- RBC
- HGB
- HCT
- MCV
- MCH
- MCHC
- PLT

The application validates plausible model ranges and checks selected internal relationships such as HGB/HCT/MCHC and HCT/RBC/MCV.

## 4. Interpret the output

### WHO haemoglobin category

This is a rule-based interpretation using WHO 2024 population-specific thresholds. It is separate from the ML score.

### ML morphology-risk probability

This estimates similarity to an abnormal/anemic RBC morphology target in the development data. It does not identify the aetiology of anaemia.

### Uncertainty action

- Values below the low boundary or above the high boundary are outside the internal referral band.
- Values inside the band are marked for expert review.
- The referral band was selected from cross-fitted development predictions and may require local recalibration.

### Conformal prediction set

The set can contain:

- Healthy morphology pattern
- Anemic/abnormal morphology pattern
- Both classes, indicating ambiguity
- Rarely, no class, requiring review

### Model contributions

Contributions are from the logistic component. Positive values move the model toward the abnormal/anemic target and negative values move it toward the healthy target. They are not causal explanations.

## 5. Clinical review prompts

The prompts are generic considerations. They do not represent a complete diagnostic algorithm and do not prescribe testing or treatment.

## 6. Reports

- **Print / Save PDF:** uses the browser print dialog.
- **Download text:** creates a local plain-text report.
- **Download JSON:** exports structured inputs and outputs.
- **Copy summary:** copies the report text to the clipboard.

Treat downloaded reports as clinical data and store them only in approved systems.

## 7. Batch CSV

The batch tool is intended for de-identified validation or audit data. Required headers:

```text
WBC,RBC,HGB,HCT,MCV,MCH,MCHC,PLT
```

Optional headers:

```text
patient_id,population,adjusted
```

The default population is `adult_woman`. Supported population keys are documented in `docs/DATA_DICTIONARY.md`.
