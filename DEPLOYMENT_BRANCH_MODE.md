# Deployment instructions — branch mode (no custom deploy-pages action)

## Step 0 — remove the old failure source

In the existing repository, delete every file under `.github/workflows/` that deploys
GitHub Pages. Commit this deletion before enabling branch deployment.

If the old `github-pages` environment has required reviewers or a wait timer, those
settings no longer need to control this site. The repository Pages source will be the
`main` branch, `/docs` folder.

## Step 1 — upload V3

Upload the contents of this extracted package to the repository root. Confirm:

- `/docs/index.html`
- `/docs/service-worker.js`
- `/docs/model/model.json`
- `/docs/assets/js/app.js`
- `/docs/.nojekyll`

Do **not** move the files inside `/docs` to another folder.

## Step 2 — change Pages source

GitHub repository → Settings → Pages → Build and deployment:

- Source: `Deploy from a branch`
- Branch: `main`
- Folder: `/docs`
- Save

This is GitHub's recommended mode when a static site does not require a custom build
process.

## Step 3 — verify

After GitHub publishes the branch source, open:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/health.html`

The health page tests the actual deployed path, model fetch, ES-module loading and a
sample model inference. It must show `PASS` before clinical review of the interface.

Then open:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

## If the old custom workflow still runs

That means the old workflow file still exists in the GitHub repository. Uploading a ZIP
does not always delete existing hidden files. Delete `.github/workflows/...` manually
from GitHub and commit the deletion.

## Cache update

V3 uses service-worker cache `anemia-assist-v1.2.0` and network-first retrieval for
HTML, JavaScript, CSS and model JSON. This prevents an older cached V1/V2 application
from masking the new deployment.
