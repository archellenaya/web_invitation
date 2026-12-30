# Aria’s invitation

A mobile-first React and TypeScript invitation for Aria Issabelle’s birthday and dedication. Vite builds a static site with a countdown, maps, calendar downloads, gallery, music, Google Forms RSVP and sharing.

## Run locally

Use Node.js 24.x and npm. The release build uses Node 24.14.0. From the repository root run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. For the full event, copy `.env.example` to `.env` if you have no local file, then restart Vite. Without settings the app uses fallback dates and hides unavailable actions. Keep `.env`, `node_modules/` and `dist/` out of Git.

## Edit the gallery

Change the ordered list in [gallery.ts](src/config/gallery.ts). It starts with Aria’s eleven monthly photos. The hero, invitation, closing and sharing preview use separate assets. See [gallery configuration](docs/EVENT_CONFIGURATION.md#photo-gallery) for source files, export dimensions and responsive sizes.

## Verify changes

Install all three Playwright browsers once per Playwright version. On Linux, add `--with-deps` to the install command if system libraries are missing.

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Run these checks with the event settings from the example. The browser suite starts the production preview on port 4173 and a separate Vite fixture on 5174. Leave both ports free. The suite intercepts map loads and form handoffs. For a read-only check of the actual hosted form, run `npm run check:rsvp` with network access. Use `npm run preview` for manual testing after a build.

## Maintain and publish

- [Event configuration](docs/EVENT_CONFIGURATION.md) covers schedules, assets, messages, sharing and integrations.
- [RSVP operations](docs/RSVP.md) covers private response handling, count limits and deadlines.
- [Render deployment](docs/DEPLOYMENT.md) covers the approved GitHub branch, build, verification and rollback.
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) and [progress](docs/PROGRESS.md) record scope and release evidence.

The invitation is publicly accessible. Anyone with a link can fetch its assets and bundled settings. The noindex tag discourages search indexing but provides no access control. Keep guest records, original photos, credentials and private Sheets links out of the repository and build.
