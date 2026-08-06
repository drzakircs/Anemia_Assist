# GitHub Pages deployment guide

## Recommended repository setup

1. Create a repository such as `anemia-assist`.
2. Keep the default branch as `main`.
3. Upload the package contents so that `index.html` is in the repository root.
4. Do **not** upload patient reports, CBC spreadsheets, screenshots containing patient data, or private research datasets.

## Automatic deployment

The repository contains:

```text
.github/workflows/pages.yml
```

This workflow:

- checks out the repository;
- configures GitHub Pages;
- uploads the static repository as a Pages artifact;
- deploys it to the `github-pages` environment.

In GitHub:

1. Open **Settings**.
2. Select **Pages**.
3. Select **GitHub Actions** as the source.
4. Push to `main` or manually run the workflow from the **Actions** tab.
5. Review the deployment URL shown by the workflow.

## Branch deployment alternative

GitHub Pages can also publish from a selected branch and either the repository root or `/docs` folder. For this package:

- source branch: `main`;
- folder: `/(root)`;
- `.nojekyll`: already included.

## Custom domain

Configure the domain in **Settings → Pages**. Add the DNS records requested by GitHub. Do not add a `CNAME` file until the domain is configured and verified.

## HTTPS and service worker

GitHub Pages serves the application using HTTPS. HTTPS is required for reliable service-worker installation and offline caching.

## Update procedure

1. Retrain/export a new model if required.
2. Change the model version in the training script.
3. Replace `model/model.json`.
4. Increase the cache name in `service-worker.js`.
5. Run `npm test`.
6. Review the model card and validation report.
7. Commit and push.

## Rollback

Revert the deployment commit or use a release tag. Clinical owners should document the reason, impact, and model version being restored.

## Official GitHub references

- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
