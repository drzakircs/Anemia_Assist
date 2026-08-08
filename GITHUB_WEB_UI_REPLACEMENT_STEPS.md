# Exact GitHub web-interface replacement steps

Use these steps when replacing the existing repository without Git or GitHub Desktop.

## A. Stop the old custom deployment

1. Open the repository on GitHub.
2. Open the `.github` folder.
3. Open `workflows`.
4. Delete `pages.yml` and any other Pages deployment workflow such as `deploy.yml`,
   `static.yml`, or `github-pages.yml`.
5. Commit the deletion directly to `main`.

This step is mandatory. Uploading V3 does not automatically delete old hidden workflow files.

## B. Upload V3

1. Extract the V3 ZIP on your computer.
2. Open the extracted `AnemiaAssist_GitHub_Pages_BranchDeploy_V3` folder.
3. Upload its contents to the repository root.
4. Preserve the `docs` folder exactly.
5. Commit to `main`.

Verify on GitHub that these files exist:

- `docs/index.html`
- `docs/health.html`
- `docs/service-worker.js`
- `docs/model/model.json`
- `docs/assets/js/app.js`
- `docs/.nojekyll`

Verify that `.github/workflows/` no longer contains a Pages deployment workflow.

## C. Change Pages configuration

Repository → Settings → Pages → Build and deployment

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/docs**
- Click **Save**

Do not select `GitHub Actions` for this V3 package.

## D. Validate the deployed application

First open:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/health.html`

Expected result: `PASS` with model version, model record count and a numeric runtime
prediction.

Then open the application root:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

If an older page appears, hard-refresh once. V3's service worker will replace prior caches.

## E. If the repository still has a stuck Pages state

Use a clean repository as a control test:

1. Create a new public repository, for example `anemia-assist-v3`.
2. Upload this same V3 package.
3. Set Pages to `main` + `/docs` using **Deploy from a branch**.
4. Test `/health.html`.

If a fresh repository publishes correctly, the old repository has a Pages/environment state
problem rather than an application-code problem.
