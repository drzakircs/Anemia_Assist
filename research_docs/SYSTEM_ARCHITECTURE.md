# System architecture

## Architectural style

Static progressive web application deployed through GitHub Pages.

```text
Clinician browser
│
├── Patient context form
├── CBC input validator
├── WHO haemoglobin rule engine
├── Browser ML engine
│   ├── Feature derivation
│   ├── Logistic component
│   ├── Gradient-boosting component
│   ├── Probability blend
│   ├── Platt calibration
│   ├── Threshold policy
│   └── Conformal uncertainty
├── Clinical prompt generator
├── Report generator
├── Batch CSV processor
└── Service-worker cache

No backend / no database / no API / no analytics
```

## Trust boundaries

- The browser is the calculation boundary.
- GitHub Pages distributes static application files and the public model.
- Clinical data should not be committed to the repository.
- Downloaded reports leave the application boundary and must be handled under local policy.

## Main components

| Component | File | Responsibility |
|---|---|---|
| Interface | `index.html` | Forms, results, model evidence and safety content |
| Styling | `assets/css/styles.css` | Responsive desktop/mobile design |
| Workflow | `assets/js/app.js` | Navigation, input, output and batch orchestration |
| ML runtime | `assets/js/model.js` | Feature engineering and exported-model evaluation |
| Clinical rules | `assets/js/clinical.js` | WHO categories, heuristics and review prompts |
| Reporting | `assets/js/report.js` | Local text, JSON and print outputs |
| Model | `model/model.json` | Coefficients, trees, calibration, thresholds and evidence |
| Offline cache | `service-worker.js` | Static asset caching |
| Deployment | `.github/workflows/pages.yml` | GitHub Pages workflow |

## Nonfunctional characteristics

- No build step required
- No third-party JavaScript
- No remote fonts
- No external API dependency
- Responsive layout
- Offline operation after first load
- Versioned model and cache
- Reproducible Python exporter
