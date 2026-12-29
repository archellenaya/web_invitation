# Aria’s invitation

See the [plan](docs/IMPLEMENTATION_PLAN.md) and [progress](docs/PROGRESS.md) for scope.

## Local development

Use Node.js 24.x and npm (verified with 24.14.0 and 11.9.0). From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Edit public event settings in `src/config/event.ts`. Unknown values use null or empty lists and optional integrations start disabled. No environment file is required. Keep private credentials, guest records and original photos out of the client and public directory. The noindex tag does not restrict access.

## Schedule and venues

Vite reads the optional local `.env` through `src/config/event.ts`. For a fresh checkout copy `.env.example` to `.env` if needed. Leave unconfirmed fields blank. Enter local Manila times as HH:mm. The event end must be later than the event start and no earlier than either gathering, or the thank-you message stays hidden. Restart Vite after edits and rebuild before testing or deploying. The ignored file stays local, so set public values separately on the build host.

The unprefixed `SAVED_MAPS_URL` and `SAVED_EMBED_URL` hold the shared resort pin. Once a destination is confirmed, use its direct URLs or reference the saved values with `${SAVED_MAPS_URL}` and `${SAVED_EMBED_URL}` in that card’s respective URL fields. Keep `VITE_CEREMONY_LOCATION_ENABLED=false` or `VITE_RECEPTION_LOCATION_ENABLED=false` until the corresponding destination is verified. Set the respective flag to true to allow directions. Set `VITE_MAPS_ENABLED=true` to display configured embeds. Directions use each card’s Maps link or address independently. Use only public information in `VITE_` settings.

## Verification

Install Chromium once per Playwright version. On Linux with missing browser libraries, use `npx playwright install --with-deps chromium`.

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

ESLint checks code and React hooks. TypeScript checks source, tests and TS configuration files. Vitest runs the configuration tests. The build repeats type checking and emits the static site in `dist/`. Playwright starts a preview on port 4173 against that build. Rebuild after changes and leave ports 4173 and 5174 (isolated schedule fixture) free for the suite. Use `npm run preview` for manual inspection.
