# Clinical safety and governance plan

## Safety objective

Use AnemiaAssist as supervised decision support while preventing autonomous diagnosis, missed urgent cases, incorrect unit entry, inappropriate population use, and over-reliance on model probability.

## Built-in controls

- Mandatory safety acknowledgement
- Explicit separation of WHO haemoglobin rule and ML target
- Adult/nonpregnant ML scope enforcement
- Plausible-range validation
- CBC internal-consistency prompts
- Severe-anaemia flag
- Uncertainty referral band
- Conformal ambiguity set
- Model version and hash display
- No network transmission or analytics
- Printable limitation statement

## Local controls required

### Clinical ownership

Assign a named clinical owner, technical owner, laboratory owner, and information-governance owner.

### Validation

Use a locked model version and a representative local cohort. Report discrimination, calibration, sensitivity, specificity, PPV, NPV, subgroup performance, referral rate, and decision-curve net benefit.

### Critical values

The application does not replace the laboratory's critical-value notification process. Local policy takes priority.

### Model change management

Any change to features, coefficients, trees, calibration, thresholds, user interface, or clinical wording requires:

1. version increment;
2. regression test;
3. validation review;
4. clinical approval;
5. deployment record;
6. rollback plan.

### Incident response

Document false-negative incidents, unsafe delays, unit errors, data-display errors, unavailable model files, unexpected drift, and user misunderstanding. Suspend the system if a safety threshold is exceeded.

## Minimum monitoring indicators

- Number of assessments
- Missing/invalid input rate
- Referral-band rate
- Severe-anaemia alerts
- Model/clinical-rule discordance
- Observed sensitivity and specificity where reference labels become available
- Calibration drift
- Subgroup performance
- Clinician override rate
- Safety incidents

The current static build intentionally contains no analytics. Monitoring must be implemented in an approved clinical environment rather than by adding public tracking to GitHub Pages.
