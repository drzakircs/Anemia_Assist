# AnemiaAssist — GitHub Pages Branch Deployment V3

This package deliberately contains **no custom GitHub Actions Pages workflow**.
The application is a static browser-only site and should be published directly from
`main:/docs` using GitHub Pages **Deploy from a branch**.

## Why V3 exists

The previous custom workflow successfully uploaded the Pages artifact but repeatedly
stalled at `actions/deploy-pages` with `deployment_queued` until timeout. V3 removes
that custom deployment path entirely.

## Publish

1. Delete any old `.github/workflows/pages.yml`, `deploy.yml`, or other Pages workflow
   from the repository and commit that deletion.
2. Upload this package to the repository root. The public application must be under
   `/docs` exactly as supplied.
3. In GitHub: `Settings → Pages → Build and deployment`.
4. Set `Source` to **Deploy from a branch**.
5. Select branch **main** and folder **/docs**.
6. Save.
7. Open the published `/health.html` page first. It should show **PASS**.

The public site contains no patient dataset, training CSV, API key, server secret, or
runtime external dependency.
