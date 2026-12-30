# Render release guide

The target is [aria-web-invitation.onrender.com](https://aria-web-invitation.onrender.com/) from [archellenaya/web_invitation](https://github.com/archellenaya/web_invitation), branch `main`. Check [progress](PROGRESS.md) for the last verified release. A successful GitHub push alone does not prove a deployment.

## Legacy Render environments

For production builds on Render (`RENDER=true`) without `VITE_SITE_URL`, Vite uses all public event settings from the approved `.env.example` together. This replaces stale sample fields, including explicit placeholder overrides. The two shared map references resolve from the same file. To switch to host-managed settings, set the **entire** Blueprint environment including the site URL in one update. Adding just the URL disables this fallback. Keep the approved public example and Blueprint synchronized. Local development and fixture settings are unaffected.

## Configure the service

1. Sign in to the Render workspace that owns the existing hostname. Locate the Static Site and record its service ID, current successful deploy, commit and public environment settings. Confirm the GitHub integration has access to this repository. Check whether a Blueprint already manages the site.
2. For a managed site, review the [Blueprint](../render.yaml) diff before syncing. For a standalone site, apply the same settings in the dashboard or deliberately adopt the existing resource after verifying its identity. Stop if the preview creates a second site, changes the hostname or removes unrelated settings. Adding YAML to Git does not automatically convert an existing site. For a fresh installation, connect the repository as a Blueprint, review the proposed resources and update the canonical URL if Render assigns a different hostname.
3. Use the repository root, static runtime, `main`, automatic deploys on commit, build command `npm ci && npm run build` and publish directory `dist`. Use `NODE_VERSION=24.14.0` and `SKIP_INSTALL_DEPS=true` so the build command controls dependency installation. Include development dependencies for TypeScript and Vite. No server start command is needed.
4. Confirm every public event value against [event configuration](EVENT_CONFIGURATION.md). Use literal URLs on Render. The ignored local environment never reaches GitHub. Confirm media permissions before making files public. Keep guest responses and credentials out of builds.
5. Before merging to main, run the [local checks](../README.md#verify-changes) from a clean checkout with matching settings. Review changes to the lockfile and public assets. Push only an approved revision. Watch the Render Events page and build logs for the expected SHA, Node version, successful install, build and publish. If needed, deploy the approved latest commit manually after confirming the branch.

See Render’s [Static Sites guide](https://render.com/docs/static-sites), [Blueprint reference](https://render.com/docs/blueprint-spec) and [resource management guide](https://render.com/docs/infrastructure-as-code).

## Verify the release

Use the released checkout with the same public settings as Render. Install Chromium with `npx playwright install chromium` and run these read-only checks. Build first so the comparison uses the current release.

```sh
npm run build
npm run check:release
git rev-parse HEAD
git ls-remote origin refs/heads/main
curl -fsSI https://aria-web-invitation.onrender.com/
curl -fsS https://aria-web-invitation.onrender.com/
curl -fsSI https://aria-web-invitation.onrender.com/images/aria-candyland.webp
npm run check:rsvp
```

The release check compares the served JavaScript filename with the local build in desktop Chrome and Pixel 7 emulation. A mismatch stops further checks for that profile and exits unsuccessfully. On a match it checks noindex, social metadata, the preview image, entry, audio, gallery and RSVP presence, the shared venue address, map and directions URLs, the calendar link, keyboard focus and page width. It does not submit data, verify the actual map pins or establish the deployed Git SHA. To rehearse locally, start `npm run preview` on port 4173 and run `npm run check:release -- --preview` in another terminal. Both modes expect the approved full event configuration.

- Compare the deployed commit to GitHub and compare script and stylesheet names with `dist/index.html`. Verify HTTPS, the correct title, noindex, absolute Open Graph URL and image, event date and a successful image response. Check the actual preview in a private draft without sending it. Noindex does not restrict public access.
- On desktop and phone, test open and skip, keyboard focus, narrow layouts, reduced motion, gallery, music controls and the closing actions. Verify the shared resort pin and directions. Import the calendar file and verify one combined celebration on January 23, 2027 at 10 AM Manila.
- Verify both attendance paths and private replies. Check the January 10 Manila deadline against Google Forms. Only submit a clearly labeled test record with separate authorization. Verify the private Sheet and exclude test records from totals. See [RSVP operations](RSVP.md).
- Record date, URL, SHA, deploy ID, settings checked, devices, failures and unresolved checks in progress. Keep logs free of guest data.

## Recovery

| Symptom | Action |
| --- | --- |
| No deploy or stale build | Check repository access, branch, automatic deploys and the deployed SHA. Compare the HTML asset names after a fresh request. Inspect failed events before retrying. |
| Install fails | Check the Node version, registry access and the first npm error. Reproduce with npm ci. If manifests disagree, regenerate the lockfile locally with npm install and review it with package.json. |
| Type checking or build fails | Install dev dependencies, run npm run typecheck and npm run build locally, and check the HTTPS site URL and registered preview image. |
| Missing assets or sections | Check case-sensitive tracked filenames under public, the dist publish path, lazy chunk responses and environment settings. Reload stale tabs after a deploy. Rebuild after correcting settings. |
| Stale preview or missing RSVP | Inspect the raw HTML and public image first. Check crawler caching, form access, field IDs and both cutoffs. Avoid sharing the link until corrected. |

For a bad release, select the last verified successful deploy in Render Events and use [Rollback](https://render.com/docs/rollbacks) if available. Recheck the public site and any independently changed settings or Google Form. A dashboard rollback disables automatic deploys. Correct or revert the faulty commit through review on main, verify the fixed build and re-enable automatic deploys. If rollback is unavailable, deploy a reviewed revert of the failing revision. Never rewrite shared history to recover a release.
