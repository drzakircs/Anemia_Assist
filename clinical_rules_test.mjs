# GitHub Pages deployment troubleshooting

## Deployment stays at `deployment_queued`

The artifact upload and Pages deployment are separate stages. A log that says the
`github-pages` artifact was found and a deployment was created confirms that the
application package built successfully. A long `deployment_queued` state normally
means the Pages backend or repository deployment environment has not started the
release yet.

Check these items:

1. **Settings → Pages → Source** is `GitHub Actions`.
2. **Settings → Environments → github-pages** has no required reviewer waiting for
   approval and no non-zero wait timer.
3. The environment allows deployments from `main`.
4. There is only one Pages deployment workflow in `.github/workflows/`.
5. Cancel older queued, waiting, or in-progress Pages runs before rerunning the newest
   workflow.
6. On the workflow page, look for **Review deployments** or **Start all waiting jobs**.

The included workflow increases the `deploy-pages` polling timeout to 30 minutes and
cancels obsolete concurrent runs. It cannot bypass an environment approval rule.

## `punycode` deprecation warning

This is a Node.js dependency warning emitted by an action runtime. It is not a failure
of the application and does not explain a queued Pages deployment.

## Artifact succeeds but the website shows 404

- Confirm `index.html` is at the repository root.
- Confirm Pages uses `GitHub Actions`, not an old branch source.
- Open the successful deployment job and use its `page_url` output.
- Allow DNS/CDN propagation after the first deployment.

## Application loads but model stays unavailable

Confirm these deployed paths exist:

```text
model/model.json
assets/js/model.js
assets/js/app.js
```

Use the browser developer console and Network panel to check for 404 responses.
GitHub Pages must be accessed through HTTPS; opening `index.html` directly with
`file://` will not load the JSON model reliably.
