# Project progress

Updated December 30, 2026. See the [master specification](MASTER_SPECIFICATION.md) and [implementation plan](IMPLEMENTATION_PLAN.md).

**Overall status** Phase 5 code and fixture checks passed. Live schedule and destination verification pending.

**Current phase** Phase 5 remains open until confirmed event details can be verified.

**Implementation progress** 40% (4 of 10 verified phases). Each completed and tested phase counts equally. Planning is excluded.

## Phase completion checklist

- [x] 1. Project initialization and architecture
- [x] 2. Candyland design system and image asset preparation
- [x] 3. Animated envelope and website entrance
- [x] 4. Hero section and personalized invitation message
- [ ] 5. Countdown, ceremony, reception and Google Maps
- [ ] 6. Animated photo gallery and background music
- [ ] 7. RSVP integration and validation
- [ ] 8. Closing section, calendar integration and social sharing
- [ ] 9. Responsive design, accessibility, performance optimization and testing
- [ ] 10. Render deployment and final documentation

## Completed planning work

- Reviewed all 15 sections of the master specification and inspected the visible workspace.
- Identified the master as the only existing project file. No manifest, lockfile, source, tests, media or deployment configuration was visible.
- Documented architecture, dependencies, sequential tasks, acceptance criteria, tests, missing inputs and approval points.

## Phase 1 completed work

- Confirmed Git access and a clean starting tree containing only the three tracked documents.
- Initialized React, Vite, strict TypeScript and Tailwind with npm lockfile, Framer Motion and Lucide React. Updated lint tooling to ESLint 10 with compatible React Hooks support.
- Added the minimal shell, typed public event settings, disabled optional features and explicit placeholders. No environment variables are required.
- Added local setup instructions, configuration tests and a Chromium smoke test. No later-phase sections or integrations were built.

## Phase 1 file record

Created files grouped by purpose. Braces list sibling directories.

- Setup — `README.md`, `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `playwright.config.ts`
- Shell — `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles/index.css`, `src/config/event.ts`
- Tests — `tests/event.test.ts`, `tests/shell.spec.ts`
- Directory placeholders — `public/{audio,images/decorations}/.gitkeep`, `src/components/{animations,decorations,gallery,invitation,rsvp,ui}/.gitkeep`, `src/{hooks,sections,services,types,utils}/.gitkeep`

Modified only `docs/PROGRESS.md` among existing files. Master and plan unchanged. No commit or push.

## Phase 1 testing results

Node.js 24.14.0 and npm 11.9.0.

| Command | Result |
| --- | --- |
| `npm ci --offline --no-audit --no-fund` | Passed clean install from populated cache, 196 packages |
| `npm run dev -- --host 127.0.0.1 --strictPort` | Passed startup and HTTP request on port 5173 |
| `npm run lint` | Passed with zero warnings |
| `npm run typecheck` | Passed |
| `npm test` | Vitest passed 2 of 2 configuration tests |
| `npm run build` | Passed, generated HTML, CSS and JS in dist |
| `npm run test:e2e` | Chromium passed 1 of 1 production smoke tests covering content, Tailwind layout, absent actions and runtime errors |

Initial sandbox restrictions blocked registry DNS and localhost servers. Downloads and local checks succeeded with authorized access. No outstanding Phase 1 failures. Device coverage, Lighthouse, live integrations and deployment remain untested and scheduled for later phases.

## Phase 2 — Design system and media

- Inspected all five 1097 × 1200 portraits and five 512 × 512 transparent decorations. Source WebPs contained no EXIF or XMP. Preserved originals and white backgrounds to avoid clipping hair or pale clothing. No synthetic imagery.
- Added seven palette colors, readable plum text, gradient, ribbon, rounded frame, reduced motion and keyboard/touch styles. The static card previews the Candyland portrait with all five decorations. Other portraits are registered for later sections.
- Registered MP3, opening trigger, loop, 25% volume and control preferences. These settings do not yet start playback.
- Created `src/config/assets.ts`, `src/components/decorations/Candy.tsx`, `src/components/ui/Portrait.tsx` and ten `public/images/responsive/{384,768}-aria-*.webp` exports.
- Updated `src/App.tsx`, `src/config/event.ts`, `src/styles/index.css`, `tests/event.test.ts`, `tests/shell.spec.ts` and `docs/PROGRESS.md`.
- Supplied files unchanged in `public/images/aria-*.webp`, `public/images/decorations/*.webp` and `public/audio/background-music.mp3`.

### Verification

Lint, typecheck and production build passed via npm scripts. `npm test` passed 3/3. `npm run test:e2e` passed 6/6 in Chromium including all portrait sizes, decoration loading, silent MP3 decoding, focus and target size on a test button. Reviewed 320px and 1280px screenshots for legibility and face framing. Ribbon contrast measured 6.34 to 1. Playback, gallery interaction and physical devices remain untested.

## Phase 3 — Animated envelope and website entrance

- Added the full-screen greeting, supplied candy decorations, heart candy seal, opening flap, rising invitation, confetti and sparkles. Both entry paths lead to the existing portrait card.
- Guarded repeated activation, supported skip during opening and added immediate entry for reduced motion, cancelled or unavailable animations. A timeout handles stalled animations. Entry transfers focus and restores the top of the page.
- Exposed a synchronous opening callback for Phase 6. No audio playback was added.
- Created `src/sections/Envelope.tsx`, `src/styles/envelope.css` and `tests/envelope.spec.ts`.
- Modified `src/App.tsx`, `tests/shell.spec.ts` and `docs/PROGRESS.md`. Existing media, event configuration, master and plan unchanged.

### Verification

- `npm run lint`, `npm run typecheck` and `npm run build` passed.
- `npm test` passed 3/3 Vitest tests. `npm run test:e2e` passed 11/11 Chromium tests against the production build.
- Checked keyboard opening, silent entry, simulated touch and repeat taps, initial and mid-animation skip, reduced motion, missing and cancelled animations, focus, scrolling and existing card and media checks. Reviewed the 390px preview and adjusted confetti placement.
- No known Phase 3 blockers. Physical devices and other browser engines remain unverified.

## Phase 4 — Hero and personalized invitation

- Both envelope paths lead to a full-screen welcome with configured text, date, responsive seated portrait and layered Candyland scenery. A browser SVG clip makes the area outside Aria’s silhouette transparent. Original files remain unchanged.
- Added animated clouds, balloons, sparkles and candy, entrance effects, scroll-linked parallax where supported and a keyboard-accessible scroll cue. The framed Candyland portrait now accompanies the three configured invitation paragraphs. Reduced motion preserves the complete static layout.
- Created `src/sections/Hero.tsx`, `src/sections/InvitationMessage.tsx`, `src/styles/wonderland.css` and `tests/wonderland.spec.ts`.
- Modified `src/App.tsx`, `src/styles/index.css`, `tests/envelope.spec.ts`, `tests/shell.spec.ts` and `docs/PROGRESS.md`.

### Verification

- `npm run lint`, `npm run typecheck`, `npm test` (3/3 Vitest) and `npm run build` passed.
- Initial Chromium run exposed delayed scroll restoration and a viewport assertion that counted the clipped white border. Removed global smooth scrolling and checked the full portrait rectangle directly. Final `npm run test:e2e` passed 14/14.
- Reviewed portrait and landscape previews. Tested copy, photo bounds, scroll link and focus at 360 × 740, 844 × 390 and 1280 × 900, including reduced motion in landscape. Envelope, card and media regressions passed.
- No known Phase 4 blockers. Physical devices and non-Chromium browsers remain unverified. The silhouette clip is specific to the supplied seated photo.

## Phase 5 — Countdown, ceremony, reception and maps

- Added Manila-based countdown with four animated units, midnight greeting, end-time thanks, clock resynchronization on resume and timer cleanup. With no start time the site displays a pending message.
- Added separate dedication and reception cards with a pastel chapel, supplied castle and pending labels. No times or destinations were inferred. Calendar actions remain in Phase 8.
- In `src/config/event.ts`, use local HH:mm times, `mapsUrl` for a Google Maps link and `embedUrl` for the HTTPS Google Maps embed source. Enable `features.maps` for lazy frames. Directions remain independent and can use a confirmed address.
- Created `src/sections/Countdown.tsx`, `src/sections/EventCards.tsx`, `src/styles/schedule.css`, `src/utils/maps.ts`, `src/utils/schedule.ts`, `tests/schedule.spec.ts` and `tests/schedule.test.ts`.
- Modified `src/App.tsx`, `src/config/event.ts`, `playwright.config.ts`, `vite.config.ts` and `docs/PROGRESS.md`.

### Verification

- Final `npm run lint`, `npm run typecheck`, `npm run build` and `git diff --check` passed. `npm test` passed 6/6. `npm run test:e2e` passed 16/16 in Chromium.
- Tested production placeholders, inspected 320px layout and refined the chapel illustration. An initial test-server reload interrupted the simulated clock. Disabled hot reload only for fixture mode on port 5174. Production preview still uses port 4173.
- Tested sample midnight, start, end, clamping, tab resume, invalid settings, lazy frames, two blocked map requests and independent links. The browser fixture used Los Angeles time. No sample event data was added to production.
- Confirmed live event times and real destinations are unavailable. The checklist stays at four fully verified phases under the plan’s integration rule.

### Phase 5 follow-up — Environment settings and pending pin

- Added public date, timezone, start/end, ceremony and reception details, dress code, map links, embed URLs and map toggle in a local Git-ignored `.env`. Added `.env.example` with blank venue settings. The typed event configuration still supplies safe defaults.
- Saved the supplied Maps link and matching embed URL as unprefixed local variables. Both returned HTTP 200. Per user direction, neither card is assigned the pin. Confirmed Git ignores the file and the built site excludes the saved pin ID and coordinates.
- Rejected empty Maps destinations and kept address fallback. Adapted tests to support confirmed settings and exercised populated environment variables on an isolated Vite server instead of replacing the configuration module.
- Modified `README.md`, `playwright.config.ts`, `src/config/event.ts`, `src/utils/maps.ts`, `tests/event.test.ts`, `tests/schedule.spec.ts`, `tests/schedule.test.ts`, `tests/shell.spec.ts`, `tests/wonderland.spec.ts` and `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (9/9), `npm run build`, `npm run test:e2e` (16/16 Chromium) and `git diff --check`. Live venue assignment and schedule verification remain pending. Phase 6 has not started.

### Phase 5 recheck — Calendar configuration

- The repository still has no confirmed times, venues, addresses or dress code. The saved pin remains unassigned as requested. No local settings changed.
- Reproduced an invalid timezone throwing during schedule initialization. Updated `src/config/event.ts` and `src/utils/schedule.ts` to validate calendar overrides before the hero and countdown consume them. Malformed values fall back to the confirmed January 23, 2027 date or Asia/Manila timezone.
- Added regression coverage in `tests/schedule.test.ts` and updated `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (10/10), `npm run build`, `npm run test:e2e` (16/16 Chromium) and `git diff --check`. Real countdown and destination checks remain pending. Phase 6 has not started.

## Pending tasks, missing inputs and blockers

Playback is disabled until Phase 6 connects the opening callback to the audio player. Confirm track usage rights before publication.

| Needed for | Outstanding work or decision |
| --- | --- |
| Phases 6 and 8 | Reuse registered portraits in the gallery and select the sharing image. |
| Phases 5 and 8 | Confirm event start and end, ceremony and reception times, church and reception names, addresses, Maps links, dress code and any additional calendar timing needed. January 23, 2027 and Asia/Manila are confirmed. |
| Phase 6 | Connect supplied MP3 to opening gesture, floating pause/resume and browser failure handling. |
| Phase 7 | Obtain the official form URL, confirm private Sheet access and deadline settings, and verify hosted validation, totals, duplicate protection and confirmation behavior. |
| Phases 9 and 10 | Arrange device checks, confirm GitHub repository and production branch, configure Render and verify the production URL. |

## Suggested Git commit message

`fix: guard invitation startup against invalid event dates and timezones`

## Next recommended action

Confirm the schedule, venues, dress code and links, verify the live countdown and both destinations, then await approval before Phase 6.
