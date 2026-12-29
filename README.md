# Aria’s invitation

Phase 1 provides a static React shell. See the [plan](docs/IMPLEMENTATION_PLAN.md) and [progress](docs/PROGRESS.md) for scope.

## Local development

Use Node.js 24.x and npm (verified with 24.14.0 and 11.9.0). From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Edit public event settings in `src/config/event.ts`. Unknown values use null or empty lists and optional integrations start disabled. No environment file is required. Keep private credentials, guest records and original photos out of the client and public directory. The noindex tag does not restrict access.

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

ESLint checks code and React hooks. TypeScript checks source, tests and TS configuration files. Vitest runs the configuration tests. The build repeats type checking and emits the static site in `dist/`. Playwright starts a preview on port 4173 against that build. Rebuild after changes and leave that port free for the suite. Use `npm run preview` for manual inspection.
