# Software requirements specification

## 1. Purpose

Provide clinicians with an offline-capable CBC decision-support assistant for structured anaemia review and morphology-risk prioritization.

## 2. Users

- Physicians
- Haematologists
- Pathologists
- Laboratory clinicians
- Clinical researchers
- Approved auditors

## 3. Functional requirements

### FR-01 Patient context

The system shall accept an optional local reference ID, WHO population category, encounter date, clinician name, and haemoglobin-adjustment status.

### FR-02 CBC input

The system shall require WBC, RBC, HGB, HCT, MCV, MCH, MCHC, and PLT in the displayed units.

### FR-03 Input verification

The system shall reject missing, nonnumeric, or implausible values and warn about selected CBC internal inconsistencies.

### FR-04 WHO interpretation

The system shall classify haemoglobin into no anaemia, mild, moderate, or severe categories according to the selected WHO 2024 population group.

### FR-05 Scope control

The system shall suppress clinical interpretation of the ML score for paediatric and pregnancy categories because the model was not developed with demographic metadata.

### FR-06 ML inference

The system shall derive features and evaluate the exported ensemble locally in the browser.

### FR-07 Uncertainty

The system shall display a referral action and conformal prediction set.

### FR-08 Explainability

The system shall display the most influential logistic-component contributions.

### FR-09 Reporting

The system shall support print/PDF, text, JSON, and clipboard reports without a server.

### FR-10 Batch processing

The system shall process de-identified CSV files locally and export an analyzed CSV.

### FR-11 Model evidence

The system shall display model version, hash, target definition, internal metrics and limitations.

### FR-12 Privacy

The system shall not transmit patient inputs or use third-party analytics.

## 4. Nonfunctional requirements

- Static GitHub Pages compatibility
- Responsive mobile and desktop interface
- HTTPS-compatible service worker
- No external runtime dependencies
- Model consistency within floating-point tolerance
- Clear clinical disclaimers
- Public-safe repository content

## 5. Constraints

- No backend storage
- No authentication
- No integration with EHR/LIS
- No automatic altitude or smoking adjustment
- No clinical external validation within this package

## 6. Acceptance criteria

- All required assets return HTTP 200 when served.
- Exported JavaScript probabilities match Python reference probabilities for consistency cases.
- Missing inputs prevent analysis.
- Adult example produces a result.
- Nonadult population suppresses the ML interpretation.
- Severe haemoglobin category produces a safety flag.
- Reports contain limitations.
- GitHub Pages workflow is syntactically valid.
