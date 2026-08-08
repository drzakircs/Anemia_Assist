# Root-cause analysis of the repeated GitHub Pages failure

## What the log proves

The previous workflow reached all of these stages successfully:

1. the static-site artifact was created;
2. GitHub found the `github-pages` artifact;
3. the Pages deployment API accepted the artifact and created a deployment ID;
4. the deployment stayed in `deployment_queued` until `actions/deploy-pages` timed out;
5. the action then canceled the deployment.

Therefore the repeated error occurred **after the application had been packaged and uploaded**.
It was not caused by HTML syntax, the CBC model, JavaScript imports, or a missing static asset.

## Why V3 changes deployment strategy

AnemiaAssist is already a pure static application and has no build step. A custom Pages
artifact workflow adds an unnecessary deploy action, OIDC token exchange, Pages artifact,
and deployment-status polling step. V3 therefore removes `.github/workflows` entirely and
uses GitHub Pages branch publishing from `main:/docs`.

GitHub's current Pages documentation recommends branch publishing when a site does not
need control over a custom build process, and it explicitly supports either repository root
or `/docs` as the source folder.

## Application-code fixes made in V3

Deployment was the main failure, but the application was reviewed and hardened as well:

- all public paths remain relative and are safe for `username.github.io/repository/`;
- model loading uses `import.meta.url`, so `model/model.json` resolves under a project path;
- service-worker cache bumped to `anemia-assist-v1.2.0`;
- HTML, JS, CSS and model JSON now use network-first retrieval after deployment;
- old service-worker caches are deleted on activation;
- deployment health check added at `health.html`;
- local batch CSV values are HTML-escaped before display;
- report download filenames are sanitized;
- public `/docs` contains no training CSV, spreadsheet, MAT, PDF or ZIP clinical data;
- all JavaScript syntax checks and model-consistency tests pass;
- the public site was smoke-tested under a simulated GitHub project subpath.

## Important existing-repository issue

Uploading new files does not necessarily delete an old hidden workflow already stored in
the GitHub repository. If `.github/workflows/pages.yml` remains in GitHub, the old custom
deployment can continue running even though V3 contains no workflow.

Delete the old workflow in GitHub and commit that deletion before selecting branch publishing.
