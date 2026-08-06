# AnemiaAssist

**AnemiaAssist** is a static, browser-only clinical decision-support research application for structured CBC review. It is designed for direct deployment on GitHub Pages without a backend, database, API key, or external service.

## What the system does

- Interprets haemoglobin using the WHO 2024 population-specific cutoffs.
- Runs a calibrated CBC morphology-risk ensemble completely in the browser.
- Identifies uncertain cases using a cross-validated referral band.
- Returns a class-conditional conformal prediction set.
- Provides adult CBC morphology heuristics and derived indices.
- Generates printable, text, and JSON reports locally.
- Supports de-identified batch CSV analysis.
- Works offline after the first successful load through a service worker.

## Critical clinical limitation

This software is **decision support only**. It does not diagnose anaemia, determine cause, prescribe treatment, or replace clinician judgment, laboratory confirmation, local policy, specialist review, or emergency assessment.

The machine-learning target is the probability that CBC measurements resemble an **abnormal/anemic RBC morphology report** in the development dataset. The WHO haemoglobin interpretation is a separate rule-based clinical layer.

## Browser model

The exported model combines:

1. Standardized logistic regression on 8 core CBC features plus 9 deterministic indices.
2. Gradient boosting on the same feature representation.
3. Validation-derived probability blending.
4. Platt calibration.
5. Cross-validated screening, balanced, and confirmation thresholds.
6. A selective-prediction referral band.
7. Class-conditional conformal prediction.

Internal five-fold cross-fitted performance:

| Metric | Estimate |
|---|---:|
| Accuracy | 0.919 |
| Balanced accuracy | 0.918 |
| Sensitivity | 0.944 |
| Specificity | 0.891 |
| F1 | 0.926 |
| MCC | 0.838 |
| ROC-AUC | 0.964 |
| PR-AUC | 0.972 |
| Brier score | 0.063 |

These are internal estimates, not external clinical validation.

## Deploy to GitHub Pages

### Fastest method: deploy from the main branch

1. Create a new GitHub repository.
2. Upload **all files and folders from this package** to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **GitHub Actions**.
5. The included `.github/workflows/pages.yml` workflow deploys the site after each push to `main`.

The application will normally be available at:

`https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`

GitHub Pages publishes static HTML, CSS, and JavaScript from a repository. The included workflow uses the official Pages deployment actions.

### Alternative: deploy from branch

Select **Deploy from a branch**, choose `main`, and publish the repository root. The included `.nojekyll` file ensures direct static publication.

## Local testing

Opening `index.html` directly with `file://` will not load the JSON model in many browsers. Run a local server:

```bash
python -m http.server 8000
```

Then open:

`http://localhost:8000`

Run the exported-model consistency test:

```bash
npm test
```

No npm packages are required.

## Required CBC units

| Field | Unit |
|---|---|
| WBC | 10^9/L |
| RBC | 10^12/L |
| HGB | g/dL |
| HCT | % |
| MCV | fL |
| MCH | pg |
| MCHC | g/dL |
| PLT | 10^9/L |

## Repository structure

```text
index.html                 Main application
assets/css/styles.css      Responsive interface
assets/js/app.js           UI and workflow controller
assets/js/model.js         Browser model evaluator
assets/js/clinical.js      WHO interpretation and clinical prompts
assets/js/report.js        Local report generation
model/model.json           Versioned exported model
training/                  Reproducible Python training/export code
tests/                     Model consistency and static validation
docs/                      Safety, model, deployment, SRS, and user guides
.github/workflows/          GitHub Pages deployment workflow
service-worker.js          Offline application cache
```

## Privacy

- No patient data is sent to a server.
- No analytics, API, external CDN, or remote model is used.
- Patient values are held only in browser memory unless the user explicitly downloads a report.
- Only the disclaimer acknowledgement is stored in local storage.
- GitHub Pages is public hosting; do not commit patient records, batch files, reports, or raw clinical datasets to the repository.

## References

- World Health Organization. *Guideline on haemoglobin cutoffs to define anaemia in individuals and populations*. 2024. https://www.who.int/publications/i/item/9789240088542
- GitHub Docs. *Configuring a publishing source for your GitHub Pages site*. https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Contact

Dr. Zakir Khan  
Email: drzakircs@gmail.com
