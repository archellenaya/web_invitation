# Project progress

Updated December 30, 2026. See the [master specification](MASTER_SPECIFICATION.md) and [implementation plan](IMPLEMENTATION_PLAN.md).

**Overall status** Phase 10 pushed to GitHub. Do not distribute the live link until the placeholder venues and reception time are replaced and verified.

**Current phase** Phase 10 in progress. Release approved for main. Render verification pending.

**Implementation progress** 90% (9 of 10 verified phases). Each completed and tested phase counts equally. Planning is excluded.

## Interactive invitation enhancements · December 30, 2026

**Phase 3 complete.** Waiting for Phase 4 approval. This sequence is separate from the original release checklist and the pending E10 audio menu.

Reviewed the project documents, React entry and lazy sections, greeting and sharing paths, motion observers, gallery, media players, event settings, artwork, fonts, audio and test coverage. Before Phase 1, the sharing URL dropped query parameters. Phase 2 moved candy controls out of hidden accessibility subtrees. Countdown and event details share a narration key. Music and narration already persist outside the envelope and story switch. These findings inform the [six-phase plan](IMPLEMENTATION_PLAN.md#interactive-invitation-enhancements).

| Phase | Deliverable | Status |
| --- | --- | --- |
| 1 | Personalized envelope and welcome greetings, safe sharing and initial settings | Complete |
| 2 | Accessible interactive candies, bounded particles and optional sound | Complete |
| 3 | Essential asset preload and timed loading screen | Complete |
| 4 | Scroll progress and optional section navigation | Awaiting approval |
| 5 | Replay with preserved preferences and reset narration | Pending |
| 6 | Integration, accessibility and performance verification | Pending |

**Planning files** — [MASTER_SPECIFICATION.md](MASTER_SPECIFICATION.md#17-interactive-invitation-enhancements), [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md#interactive-invitation-enhancements) and this progress record. The working tree already contained gallery changes. Planning leaves those changes intact.

**Verification** — Checked document links, phase coverage, configuration names and whitespace. Application tests, lint, type checking and production build are reserved for approved implementation work. No deployment or live RSVP submission.

### Phase 1 — Personalized guest greetings

- Added `src/config/interaction.ts`, `src/hooks/useGuestName.ts`, `src/components/ui/GuestGreeting.tsx` and `src/styles/greeting.css`. The first guest value is normalized, bounded to 48 visible characters by default and rendered as text. Two short staggered lines respect reduced motion. Blank names retain the original copy.
- Updated `src/App.tsx`, `src/sections/{Envelope,Hero,GuestExtras,Closing}.tsx` and `src/styles/wonderland.css`. The same guest value reaches native sharing, clipboard and manual copy. Tracking parameters are dropped. The name never supplies RSVP data or authentication.
- Added `tests/guest.test.ts` and `tests/guest.spec.ts`. Extended `tests/closing.spec.ts` and `tests/rsvp.spec.ts` to exercise personalized sharing and fixture handoffs. Updated this tracker and [guest link instructions](EVENT_CONFIGURATION.md#personalized-greetings).
- Passed lint, TypeScript, production build, diff checks, 33 unit tests and all 198 browser tests across Chromium, Firefox and WebKit. The production entry script measured 87.26 kB gzip and lazy GuestExtras measured 7.43 kB gzip.
- Reviewed 320 × 568 Chromium screenshots for a family name and a long unbroken name. Both greetings wrapped within the envelope and hero. Physical device and in-app browser checks remain pending. Browser sharing was simulated. No deployment or live RSVP submission.

### Phase 2 — Interactive candies and particle effects

- Added `src/components/decorations/{InteractiveCandy,CandyEffects}.tsx`, `src/hooks/useCandySound.ts` and `src/styles/candy-effects.css`. One shared burst uses eight sparkles and hearts by default. A separate image bounce leaves idle and scroll motion intact. Reduced motion gives brief static feedback.
- Integrated the supplied `public/audio/candy-pop.mp3` with independent Web Audio gain at 30%. The first audible peak starts around 150 ms, so playback skips 145 ms of silence. One active source and a 180 ms cooldown prevent overlapping playback. Muting stops the pop and persists locally when available. Music and narration keep their existing players.
- Updated `src/App.tsx`, `src/config/interaction.ts`, `src/components/decorations/{Candy,CandyTrail}.tsx`, `observeStory.ts`, `src/hooks/useDecorationMotion.ts`, `src/sections/{Envelope,Hero,InvitationMessage,RSVP}.tsx` and `src/styles/{closing,envelope,journey,motion,rsvp}.css`. Open Invitation remains the first tab stop. The envelope and invitation message each provide a Candy sounds toggle.
- Added `tests/candy.spec.ts` and adjusted control and image selectors in `tests/{closing,rsvp,wonderland}.spec.ts`. Updated this tracker, the master specification, implementation plan and [settings guide](EVENT_CONFIGURATION.md#candy-interactions).
- Passed lint, TypeScript, production build, diff checks, 33 unit tests and 207 Playwright cases (69 each in Chromium, Firefox and WebKit). Verified in Chromium that both music and narration playback advanced during a balloon tap. Main JavaScript measured 88.53 kB gzip and lazy GuestExtras 7.40 kB gzip.
- Checked touch targets at 320, 390, 1024 and 1280 px in Chromium. Adjusted edge hit areas and the desktop candy near the countdown. Physical device and in-app browser audio checks remain pending. No deployment or live RSVP submission.

### Phase 3 — Animated loading screen and essential assets

- Added `src/components/ui/LoadingScreen.tsx`, `src/hooks/useEssentialAssets.ts` and `src/styles/loading.css`. The opening scene uses the supplied lollipop, floating sparkles and a striped progress bar with an accessible task count. The loader handles failed resources and exits after at most four seconds by default. Cached loads have no minimum wait.
- Updated `src/App.tsx`, `src/config/{assets,interaction}.ts`, `src/sections/Hero.tsx` and `src/hooks/useDecorationMotion.ts`. The loader shares the hero’s responsive sources and the existing visibility observer. Envelope controls mount only after readiness. Reduced motion disables all movement.
- Updated `src/components/ui/{Narration,Music}.tsx`. Reuse the opening clip on the existing narration player. WebKit fetched music with preload set to none, so the music player now receives its URL on guest activation. The gallery, maps, candy sound and later clips never gate entry.
- Added `tests/loading.spec.ts` for delayed requests, real progress, hidden tabs, timeout recovery, failed downloads, reduced motion, disabled loading and keyboard focus. Updated `tests/{candy,shell}.spec.ts` to wait for envelope readiness. Updated this record and the [opening settings guide](EVENT_CONFIGURATION.md#opening-screen).
- Passed lint, TypeScript, production build, diff checks and 33 unit tests. The full Playwright run passed 218 of 219 checks. The Chromium candy test counted controls before the envelope mounted. After adding the readiness check, all three Chromium candy tests passed on rerun. All 219 browser cases passed across runs, including 12 loader checks. Main JavaScript measured 89.39 kB gzip and lazy GuestExtras 7.40 kB gzip.
- Inspected Chromium previews at 320 × 568, 568 × 320 and 800 × 600. Warm-cache checks reached the personalized envelope in all three engines without the optional font loading or image decode APIs. Physical phones and in-app browsers remain unverified. No deployment or live RSVP submission.

## Independent monthly gallery · December 30, 2026

- Configured months one through eleven in chronological order in [gallery.ts](../src/config/gallery.ts). The album now owns its photo order, alt text, dimensions, thumbnails and responsive sources. The hero, invitation, closing and preview keep their original portrait sources.
- Moved the eleven supplied WebPs to `assets/gallery/`. Replaced the two full-size month-one duplicates with real responsive exports. Sharp generates 33 public WebPs in `public/images/gallery/` using the existing 384 and 768 px sizes plus a full-size export up to 1600 px wide.
- Preserved the slide animation, keyboard controls, swipes, thumbnail selection, lightbox and focus restoration. The frame contains mixed photo orientations and the lightbox sizes to the selected image. See [gallery maintenance](EVENT_CONFIGURATION.md#photo-gallery).
- Verified the build, lint, type checking, 30 unit tests, all 59 Chromium tests and 18 Firefox and WebKit gallery and media tests.

## Continuous Candyland motion · December 30, 2026

- Added `useDecorationMotion` to track individual decorations across the envelope, invitation and lazy sections. CSS loops pause offscreen and in hidden tabs, retain their timing on return and respect reduced motion.
- Added rocking gifts, a candle flicker aligned to the cake artwork, a pulsing seal, randomized sparkle timing and gentle movement throughout the scenery. Banner artwork moves independently of section headings. The candy path retains its scroll parallax.
- Kept portraits and event details out of continuous loops. Corrected the existing month-one photo path and used its native landscape dimensions. The three supplied copies are identical, so the thumbnail and gallery share the original URL.
- Added browser coverage for decorations entering and leaving the viewport independently. Gallery checks now follow the configured photos and image sizes.
- Verified the production build, lint, type checking, 27 unit tests, all 59 Chromium tests and 18 focused Firefox and WebKit tests.

## Phase completion checklist

- [x] 1. Project initialization and architecture
- [x] 2. Candyland design system and image asset preparation
- [x] 3. Animated envelope and website entrance
- [x] 4. Hero section and personalized invitation message
- [x] 5. Countdown, ceremony, reception and Google Maps
- [x] 6. Animated photo gallery and background music
- [x] 7. RSVP integration and validation
- [x] 8. Closing section, calendar integration and social sharing
- [x] 9. Responsive design, accessibility, performance optimization and testing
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

### Phase 5 — Current configuration review

- Found a 10 AM start and ceremony, 1 PM end and 2 PM reception in Manila. The end precedes the reception. Preserved the entries and prevented an end at or before either gathering from triggering early thanks.
- Followed both configured links. The ceremony link redirected to “Infront of Jericho’s Grandalay Resort” instead of the listed parish. The reception URL returned HTTP 404 and its embed specified latitude 123.456789. The site now rejects out-of-range coordinate pins.
- Added separate location switches, set to false in local `.env` and `.env.example`. Both cards retain the supplied text. Directions, address fallback links and embeds stay hidden for disabled locations. Verify the visible addresses before sharing. The switches control display only. Public Vite values are bundled.
- Modified `.env` (ignored), `.env.example`, `README.md`, `playwright.config.ts`, `src/config/event.ts`, `src/utils/maps.ts`, `src/utils/schedule.ts`, `tests/event.test.ts`, `tests/schedule.spec.ts`, `tests/schedule.test.ts` and `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (13/13), `npm run build`, `npm run test:e2e` (17/17 Chromium) and `git diff --check`. Browser coverage includes the production greeting at reception time in a non-Manila browser. Live verification of the intended venues is still blocked.

### Phase 5 — Shared resort confirmation

- The family confirmed Jericho’s Grandalay Resort for both gatherings and a provisional 2 PM end. Both cards use the supplied pin and matching embed. Removed obsolete Cebu addresses and used the pending address label. The pin is labeled “Infront of Jericho’s Grandalay Resort”.
- The 10 AM ceremony and 2 PM reception remain unchanged. The thank-you begins at 2 PM Manila time, coinciding with reception start. Earlier end times remain guarded.
- Updated `.env` (ignored), `.env.example`, `README.md`, `src/sections/EventCards.tsx`, `src/utils/schedule.ts`, `tests/schedule.test.ts`, `tests/schedule.spec.ts` and `docs/PROGRESS.md`.
- Passed lint, type checking, Vitest (14/14), production build, Playwright Chromium (17/17), both production URL expansion checks and Git whitespace checks. The shared link and embed previously returned HTTP 200. No physical device check performed.

## Phase 6 — Animated gallery and music

- Added “Our Little Sweetheart” after the event cards using all five supplied responsive portraits. The framed gallery uses lazy loading, manual previous/next navigation, swipes, arrow keys and reduced-motion-aware transitions. The native lightbox supports Escape, close and focus return. Empty collections render no controls.
- Connected the existing envelope gesture (Open or Skip) directly to the supplied MP3. Audio loops at a requested 25% volume. Playback events drive the floating button. Guests can retry blocked playback and continue using the page if the track is unavailable.
- Created `src/sections/Gallery.tsx`, `src/components/ui/Music.tsx`, `src/styles/media.css`, `tests/gallery.test.ts` and `tests/media.spec.ts`.
- Modified `src/App.tsx`, `src/config/event.ts`, `src/sections/Envelope.tsx`, `tests/envelope.spec.ts`, `tests/event.test.ts`, `tests/shell.spec.ts` and `docs/PROGRESS.md`. Supplied media unchanged.
- Fixed React touch typing and duplicate navigation in the closed dialog. Final `npm run lint`, `npm run typecheck`, `npm test` (15/15), `npm run build`, `npm run test:e2e` (23/23 Chromium) and `git diff --check` passed.
- Checked desktop and emulated phone playback, loop rollover, pause/resume, rejection, missing audio, touch navigation, keyboard controls, all five enlarged images and focus restoration. Inspected 320px gallery and dialog screenshots. Physical mobile and non-Chromium checks remain pending.

## Phase 7 — RSVP integration and validation

- Added the themed RSVP section, guest count validation and totals, decline reset, deadline handling, offline feedback and a repeat-opening guard. Unconfigured or invalid settings show a pending notice. The local form URL and deadline remain blank.
- Official responder links support optional prefill of attendance and counts. Guests enter names and optional messages on Google Forms. Only the hosted confirmation can establish success. No backend, Sheet credentials or submission records were added.
- Created `src/sections/RSVP.tsx`, `src/utils/rsvp.ts`, `src/styles/rsvp.css`, `tests/rsvp.test.ts`, `tests/rsvp.spec.ts` and [RSVP setup instructions](RSVP.md).
- Modified `.env` (ignored), `.env.example`, `playwright.config.ts`, `src/App.tsx`, `src/config/event.ts`, `tests/event.test.ts` and `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (19/19), `npm run build`, `npm run test:e2e` (26/26 Chromium) and `git diff --check`. Corrected the test button type. Synthetic mobile tests intercepted the handoff and checked blank, negative, fractional, zero, mixed and declining responses, double clicks, offline behavior and exact cutoff.
- No responses sent. Hosted requirements, edits, combined counts, duplicate prevention, direct-link cutoff, confirmation, recorded values and anonymous denial of Sheet access remain unverified. Phase 8 has not started.

### Phase 7 — Published form and deadline

- Cleaned iframe attributes from the configured responder URL and mapped attendance, adults and children. A read-only Google Forms request returned the three expected synthetic values. No response submitted or hosted settings modified.
- Interpreted January 10, 2027 as inclusive through the Manila day. Tested the cutoff at 12 AM January 11. Added a configurable guard for the two required 1–3 dropdowns. Unsupported parties and declines are directed to contact the family instead of sending inaccurate counts.
- Modified `.env` (ignored), `.env.example`, `playwright.config.ts`, `src/config/event.ts`, `src/sections/RSVP.tsx`, `src/utils/rsvp.ts`, `tests/rsvp.spec.ts`, `tests/rsvp.test.ts`, `docs/RSVP.md` and `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (21/21), `npm run build`, `npm run test:e2e` (26/26 Chromium) and `git diff --check`. The production browser test intercepted navigation. Hosted confirmation, duplicate protection, direct cutoff and private Sheet contents and permissions remain unverified.

### Phase 7 — Private replies for unsupported counts

- Rechecked the public form without submitting. It still offers Maybe and requires 1–3 adults and 1–3 children. Supported counts continue through Google Forms.
- Added a local reply preview and copy action for declines and unsupported counts. Guests enter a required name and optional note, then send the reply themselves. Clipboard denial selects the preview for manual copying. No delivery or Sheet entry is claimed.
- Created `src/components/rsvp/DirectReply.tsx`. Modified `src/sections/RSVP.tsx`, `src/styles/rsvp.css`, `tests/rsvp.spec.ts`, `docs/RSVP.md` and `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (21/21), `npm run build`, `npm run test:e2e` (27/27 Chromium) and `git diff --check`. Tested blank names, declines, an adults-only party of four, simulated clipboard success and denial, 320px layout and deadline enforcement.
- Phase 7 stays open. Only public responder access was available. Hosted edits, actual submission confirmation, direct cutoff, duplicate prevention and private Sheet access remain unverified. Organizers must account for private replies separately.

### Phase 7 — Draft retention and retry

- Rechecked the published form without submitting. Required counts still exclude zero and values above three. Maybe remains available. No hosted settings changed.
- Preserved private reply names and notes in memory during count and attendance edits. Copy feedback follows the current draft. A browser exception when opening Google Forms now releases the duplicate-opening lock and shows a retry message.
- Modified `src/components/rsvp/DirectReply.tsx`, `src/sections/RSVP.tsx`, `tests/rsvp.spec.ts` and `docs/PROGRESS.md`.
- Final `npm run lint`, `npm run typecheck`, `npm test` (21/21), `npm run build`, `npm run test:e2e` (28/28 Chromium) and `git diff --check` passed. Corrected a test selector that also matched the draft preview. Live response storage, privacy, duplicates and cutoff remain unverified.

### Phase 7 — Updated hosted form

- Rechecked the published responder page. Attendance is now Yes/No, both Guest Details dropdowns allow 0–3, and No bypasses that section. Read-only Google Forms requests returned the correct prefill values for Yes (2 adults, 0 children) and No (0, 0). No responses were sent.
- Aligned the local and example count options. Declines and parties with one zero count now use Google Forms. Yes with no attendees stays invalid. More than three in either category still uses the private draft.
- Modified `.env` (ignored), `.env.example`, `src/sections/RSVP.tsx`, `tests/rsvp.spec.ts`, `tests/rsvp.test.ts`, `docs/RSVP.md` and `docs/PROGRESS.md`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (21/21), `npm run build`, `npm run test:e2e` (28/28 Chromium) and `git diff --check`. Production browser tests intercepted navigation and checked both zero-count cases, mixed and maximum counts, declines, larger parties and the deadline.
- Only responder access was available. Skipped field storage, hosted totals and validation, confirmation, duplicate handling, direct cutoff and response Sheet permissions remain unverified. No changes to hosted settings or Phase 8.

### Phase 7 — Final RSVP verification

- Added `scripts/check-rsvp.ts` and the read-only `npm run check:rsvp` command. Verified hosted field IDs, required flags, attendance routing, count choices and four synthetic prefills. Updated decline guidance for Next and Submit and clarified confirmation and repeat submission advice.
- Submitted exactly one authorized live decline labeled “TEST RSVP — PLEASE IGNORE — 0 guests”. Google displayed “Naitala ang iyong tugon.” Exclude this record from reporting. No live Yes or duplicate submission was made.
- The organizer reported verifying private Sheet permissions, duplicate handling, stored guest totals and the direct-form cutoff. No private records were accessed. Google offers another response. The invitation prevents accidental repeat openings and rejects Yes with zero guests, but cannot enforce these checks on edited or direct hosted responses. Continue reconciling private replies and checking totals.
- Modified `package.json`, `tsconfig.json`, `src/sections/RSVP.tsx`, `tests/rsvp.spec.ts`, `docs/RSVP.md` and `docs/PROGRESS.md`. Passed `npm run check:rsvp`, `npm run lint`, `npm run typecheck`, `npm test` (21/21), `npm run build`, `npm run test:e2e` (28/28 Chromium) and `git diff --check`.

## Phase 8 — Closing, calendars and sharing

- Added the exact closing text, supplied pink-hat portrait, animated candy hearts and sparkles, reduced-motion support and keyboard-accessible Back to Top. Sharing uses the native share sheet, clipboard or a selectable link. Cancellation leaves the clipboard untouched.
- Both events start January 23, 2027 at 10 AM Manila time at Jericho’s Grandalay Resort. Removed the provisional 2 PM cutoff and reception time per organizer clarification. Separate downloads use distinct IDs and omit unknown durations. Missing names or starts and invalid end times suppress downloads.
- Added static Open Graph metadata for https://aria-web-invitation.onrender.com/ with the approved Candyland photo, event date and candy favicon. Retained noindex and documented public access.
- Created `public/candy.svg`, `src/sections/Closing.tsx`, `src/styles/closing.css`, `src/utils/calendar.ts`, `tests/calendar.test.ts` and `tests/closing.spec.ts`.
- Modified `.env` (ignored), `.env.example`, `README.md`, `docs/PROGRESS.md`, `index.html`, `package.json`, `package-lock.json`, `vite.config.ts`, `src/App.tsx`, `src/config/event.ts`, `src/sections/EventCards.tsx`, `src/styles/schedule.css`, `src/utils/schedule.ts`, `tests/schedule.spec.ts` and `tests/shell.spec.ts`.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (24/24), `npm run build`, `npm run test:e2e` (34/34 Chromium) and `git diff --check`. Imported both downloads with test-only ical.js. Verified 02:00 UTC, venue, start-only reminders, static tags without JavaScript, mocked sharing outcomes and keyboard return. Inspected the 320px layout.
- Physical calendar apps, native device share sheets and live preview crawlers remain untested. No deployment performed.

## Phase 9 — Responsive design, accessibility and performance

- Deferred the gallery, RSVP and closing code until entry. Kept audio initiation on the opening gesture, the schedule in the initial bundle and the existing lazy map embeds and dimensioned portraits. A failed section download leaves both event cards available with a reload link.
- Restored native countdown list semantics inside a labelled timer after axe flagged the original role. Limited decorative loops to five seconds or less and retained reduced motion. Added layout, text, touch target and delayed or failed download checks. The browser matrix now exercises Chromium, Firefox and WebKit. Only Chromium uses CDP for a gallery swipe. The other engines use keyboard navigation for that step.
- Adjusted image tests to scroll lazy images into view and await decoding. Moved the RSVP fixture clock pause after the deferred panel loads so it does not freeze React's render timer.
- Created `src/sections/GuestExtras.tsx`, `tests/browser.ts` and `tests/responsive.spec.ts`. Modified `docs/PROGRESS.md`, `playwright.config.ts`, `src/App.tsx`, `src/sections/Countdown.tsx`, `src/styles/closing.css`, `src/styles/wonderland.css`, `tests/closing.spec.ts`, `tests/envelope.spec.ts`, `tests/media.spec.ts`, `tests/rsvp.spec.ts`, `tests/schedule.spec.ts`, `tests/shell.spec.ts` and `tests/wonderland.spec.ts`.
- Local production preview, Lighthouse 13.9.1 mobile entrance, one simulated run. Performance 99, accessibility 100, LCP 2.0 s, CLS 0 and total blocking time 30 ms. Initial JS fell from 79.57 to 76.97 kB gzip with 4.41 kB deferred. The split reduces initial transfer and adds some total overhead. Axe reported zero violations on both the entrance and opened page at 320 px after the timer fix.
- Audited public and built files for common credential patterns, emails, guest records and WebP EXIF/XMP chunks. No matches or guest data files found. This scan does not establish music rights.
- Emulated Pixel 7 with Chromium (150 ms latency, 180 kB/s download), iPhone 13 and iPad (7th generation) with WebKit. Opened the invitation, followed the message link, enlarged and closed a photo and returned to the top. Both cards and RSVP rendered without page overflow. Physical Android Chrome, iOS Safari, tablet, Facebook and Messenger checks remain outstanding. No live sharing or RSVP submissions.
- Isolated external map traffic with a local response in normal browser tests, retaining explicit failure coverage. Allowed for WebKit audio rounding and kept deadline setup separate from form interaction time. Passed `npm run check:rsvp` (read-only fields, routing and four prefills), `npm run lint`, `npm run typecheck`, `npm test` (24/24), `npm run build` and `git diff --check`.
- Final `npm run test:e2e` passed 108/108 in 1.3 minutes, 36 each on Chromium, Firefox and WebKit. Checked 320–1920 px, portrait and landscape, text and control bounds, 44 px minimum touch targets, keyboard focus, reduced motion, gallery, audio, calendars, sharing and RSVP. Earlier runs encountered missing browser libraries, timing failures and Firefox crashes. Installed Playwright runtime dependencies, isolated maps and verified the corrected suite in one run without retries. Lighthouse and axe ran from temporary tooling outside the project.

## Phase 10 — Render deployment and final documentation

- Confirmed GitHub main at `2943f79` before release. The organizer approved this repository, branch, public MP3 use, commit, push and publication. No hosted response submission was requested or performed.
- Created `render.yaml`, `docs/EVENT_CONFIGURATION.md` and `docs/DEPLOYMENT.md`. Updated `README.md` and `docs/PROGRESS.md`. Configured a static build from main on commit, pinned Node 24.14.0, expanded shared map values and documented event changes, private RSVP handling, verification, troubleshooting and rollback.
- Validated YAML against Render's published JSON schema. In a clean Git archive without .env, ran `npm ci && npm run build` with Blueprint values. The resulting dist matched the local production build byte for byte. Passed lint, typecheck, 24/24 Vitest tests, production build, 108/108 Playwright checks across Chromium, Firefox and WebKit, and read-only `npm run check:rsvp` including four prefills.
- Before release, https://aria-web-invitation.onrender.com/ returned HTTPS 200 with noindex but a different script (`index-CF4DWk9u.js`). Desktop Chrome and Pixel 7 emulation opened the invitation. The live page lacked the expected audio, map frames, calendar links, RSVP, closing and Open Graph image. Render service ownership, build logs and deployed SHA require dashboard access.

- Pushed `f431473aaa260361e454bc4e874ce5d53d70d39a` to `archellenaya/web_invitation` on main and confirmed the remote SHA with `git ls-remote`. Staged diff checks passed. Four post-push HTTPS checks through December 30, 2026 at 08:09 Manila and a cache miss on /index.html still returned the earlier bundle. The expected `/assets/index-CSKeiw9Q.js` returned 404. The portrait and MP3 URLs returned 200, which does not confirm playback or the new UI. Public GitHub checks showed no deployment record.
- Phase 10 remains incomplete. No authenticated Render workspace was available to inspect or update the existing service, confirm automatic deployments, inspect build logs or trigger a release. Check the connected repo, main, environment and commit in Render, then repeat the [release checks](DEPLOYMENT.md#verify-the-release) including live maps, calendars, media, sharing and RSVP on the new build.

### Phase 10 — Repeatable release verification

- Rechecked GitHub main at `49f9c9e` and the [live site](https://aria-web-invitation.onrender.com/). The HTML still served `index-CF4DWk9u.js` and the earlier noindex page without the expected preview tags.
- Added `scripts/check-release.ts` and the `npm run check:release` command in `package.json`. Documented live and local modes in `docs/DEPLOYMENT.md` and updated `docs/PROGRESS.md`. Limited Tailwind discovery in `src/styles/index.css` to application sources and the HTML entry. Previously, words in Markdown generated unused CSS that changed the release bundle names.
- Validated the Blueprint schema and ran a clean `npm ci && npm run build` with its settings and no local environment file. Output matched the workspace build byte for byte. Lint, type checking, 24/24 unit tests, production build, diff checks and the read-only Google Forms check passed. No submissions were sent.
- The first browser run passed 107/108. Updated `tests/media.spec.ts` to wait for the dialog controls to unmount before checking the remaining photo counter. Repeated the media suite twice (36/36), then passed the complete `npm run test:e2e` suite (108/108 across Chromium, Firefox and WebKit). The clean build still matched after the test and documentation edits.
- `npm run check:release -- --preview` passed on desktop Chromium and emulated Pixel 7. The same check on Render failed on both profiles at the bundle comparison. Expected `index-BAIEVt7c.js`. The check stops before exercising the rest of a mismatched page. Physical device checks and verification of the current release remain outstanding. No Render connection was available to inspect the active service or its logs.

### Phase 10 — Legacy Render settings

- After pushing `8bbb241`, the site served another build, `index-CbS3k7xA.js`, with a relative preview image, no canonical URL, disabled maps, sample venues, a 14:00 reception and missing hosted RSVP settings. The deployed SHA could not be established from its HTML.
- Modified `vite.config.ts`, `docs/DEPLOYMENT.md` and `docs/PROGRESS.md`. Render production builds without a site URL use the complete approved public example instead of mixing it with placeholder host values. Explicitly configured Blueprint builds retain their settings.
- Repeated lint, type checking, 24/24 unit tests and the production build. Clean builds with the Blueprint and a simulated legacy Render environment both matched the verified `index-BAIEVt7c.js` release byte for byte across dist. Public rollout still requires verification.
- Confirmed GitHub main at `0b3005bcb993cc5acea96d30da31ec6307aa064f` after pushing the fix. All 108 Playwright checks passed again. At 08:22 Manila on December 30, both production profiles still reported `index-CbS3k7xA.js`. A cache-miss request for the approved bundle returned HTTP 404. No GitHub commit statuses were available. The Render workspace remains disconnected. Inspect the deploy log, confirm main and automatic deploys, deploy the corrected revision or its successor and rerun `npm run check:release` before sharing.

### Shared venue panel

- Combined both celebrations in one responsive panel with a single date, time, venue, address, dress code, map and directions link. Both uniquely labelled calendar files use the supplied reception address. Different venues still have separate cards.
- Updated `src/config/event.ts`, `src/sections/EventCards.tsx`, `src/styles/schedule.css`, `render.yaml`, `scripts/check-release.ts`, `tests/closing.spec.ts`, `tests/responsive.spec.ts`, `tests/schedule.spec.ts`, `docs/DEPLOYMENT.md`, `docs/EVENT_CONFIGURATION.md` and this file. Preserved the organizer’s existing address edit in `.env.example`.
- Passed lint, type checking, 24 unit tests, production build, 108 browser tests, local desktop and Pixel 7 release checks and diff checks. Inspected the local panel at 320 and 1120 px. No deployment of this change.

### Single calendar button

- Updated the shared panel to offer one Add to Calendar download. The matching 10 AM Manila starts produce one event with both names and the shared address. Different starts remain separate entries in the same file.
- Updated `src/sections/EventCards.tsx`, `src/utils/calendar.ts`, `scripts/check-release.ts`, `tests/calendar.test.ts`, `tests/closing.spec.ts`, `docs/DEPLOYMENT.md`, `docs/EVENT_CONFIGURATION.md` and this log. Passed lint, type checking, 25 unit tests, build, 33 targeted browser tests, local desktop and phone release checks and diff checks. No deployment.

### Interactive narration — December 30, 2026

- Wired the seven supplied MP3s in `public/audio/narration/` through `src/config/event.ts` and `src/App.tsx`. Added `src/components/ui/Narration.tsx` and updated `src/components/ui/Music.tsx` and `src/styles/media.css`. Music fades from 25% to 5% during speech and back over roughly 350 ms. Guests can pause music, mute speech and replay the current clip independently.
- Marked Hero, InvitationMessage, Countdown, EventCards, Gallery, RSVP and Closing in `src/sections/`. The opening gesture starts the envelope recording. Countdown and venue cards share the event details clip. One player finishes the current clip before playing the latest visible section. Replay and unmute can repeat a recording. Reloading resets automatic playback.
- Updated `docs/MASTER_SPECIFICATION.md`, `docs/IMPLEMENTATION_PLAN.md` and this log. Added `tests/narration.spec.ts`, isolated music assertions in `tests/media.spec.ts` and aligned `tests/schedule.spec.ts` with the separate dress-code panel.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (26 tests), `npm run build` and `git diff --check`. Verified all seven built MP3s match the supplied files.
- After correcting the narrow-screen replay position and failed playback recovery, `npm run test:e2e` passed all 114 Playwright checks across Chromium, Firefox and WebKit. The narration tests used touch emulation and real-time MP3 playback.
- Physical iOS Safari and Android Chrome playback, hardware volume behavior and interruptions remain unverified. No deployment.

## Storybook enhancements — planning review, December 30, 2026

**Planning complete.** The planning pass changed documentation only. Original release tracking remains separate.

- Reviewed the existing components, styles, audio lifecycle and browser coverage at `b86972a`. Added §16 to `docs/MASTER_SPECIFICATION.md`, the E1–E10 sequence to `docs/IMPLEMENTATION_PLAN.md` and this entry to `docs/PROGRESS.md`.
- Baseline passed lint, type checking, 26 Vitest tests, production build, diff checks and five Chromium checks in `responsive.spec.ts` and `wonderland.spec.ts`. The main JS and CSS filenames in the public HTML matched the local build. This check does not verify the deployed revision or live guest flows.
- The original styles used Georgia and system fonts. Framer Motion was already installed. Check physical Android and iOS performance during implementation.

### E1 — Responsive typography, December 30, 2026

- Approved and implemented the typography phase only. Updated `index.html` and `src/styles/{index,envelope,wonderland,schedule,media,rsvp,closing}.css`. Berkshire Swash sets Aria’s name and the closing title. Fredoka sets headings, countdown values and playful labels. Nunito covers prose, event details and controls.
- Added three Latin WOFF2 files and their SIL Open Font License 1.1 notices under `public/fonts/` from Fontsource. The two variable fonts cover all requested weights. Preload Berkshire Swash and Nunito for the envelope. Fredoka loads on demand. No new runtime dependencies or external font requests.
- Added `tests/typography.spec.ts` for local and blocked fonts. Checked wrapping and overflow at 320, 390, 568 landscape, 768 and 1280 px. Inspected the 320 px envelope and welcome. Chromium measured zero unexpected layout shift in the local opening flow on cold and repeat loads. Font transfers totaled 88,828 bytes cold and 900 bytes on repeat. Physical devices and slow mobile networks remain unverified.
- Lint, type checking, all 26 Vitest tests, production build and diff checks passed. No deployment.
- All 120 browser cases passed across runs. After an interrupted run, repeated Firefox and WebKit. WebKit reported an available fallback through document.fonts.check, so the final six typography checks use each FontFace status directly. All six passed on Chromium, Firefox and WebKit.

### E2 — Animated envelope, December 30, 2026

- Updated `src/sections/Envelope.tsx` and `src/styles/envelope.css`. The sealed envelope floats, the heart pulses and decorative glints twinkle for less than five seconds. Framer Motion visibility tracking and the page visibility event pause idle effects. Opening lifts the flap in perspective, raises the rainbow card and scatters striped sweets and sparkles before the background fades into the welcome sky.
- Only the final scene fade controls entry. Skip stays visible and works during the 2.44-second sequence. Reduced motion, missing animations and cancellation enter immediately. The three-second fallback remains. No changes to the hero, audio players or event settings.
- Extended `tests/envelope.spec.ts` to cover idle motion, repeated activation with one opening audio request per player, and missing Intersection Observer. Inspected the raised flap, card and confetti in Chromium at 320 × 568. Production JS grew from 78.91 to 79.51 kB gzip compared with E1.
- Lint, type checking, 26 unit tests, production build and diff checks passed. No physical device testing or deployment.
- After timeouts in an initial concurrent run, all 45 targeted Playwright cases passed on the final production preview with one worker across Chromium, Firefox and WebKit (envelope, narration, responsive and welcome suites).

### E3 — Magical Candyland hero, December 30, 2026

- Updated `src/sections/Hero.tsx` and `src/styles/wonderland.css`. Framer Motion tracks scroll depth for the distant clouds and rainbow, middle castle and balloons, and foreground lollipops. Aria’s original portrait, mask and responsive image sources are unchanged. Decorative layers ignore pointer input.
- The name appears word by word as one accessible heading. The ribbon, date and scroll cue follow. Short CSS animations reveal the rainbow, drift the clouds, float the balloons and castle, swing the sweets and twinkle around the portrait. Offscreen and hidden scenes stop tracking scroll and pause the decorative animation. Reduced motion displays the finished scene. Entry remains independent of audio playback.
- Extended `tests/wonderland.spec.ts` for the accessible heading, opposing scroll directions, live reduced-motion changes and offscreen suspension. Inspected Chromium previews at 320, 390, 568 landscape, 768 and 1280 px. Adjusted short-phone spacing to clear the audio controls. Physical devices remain unverified.
- Passed lint, type checking, 26 unit tests, production build, diff checks and 48 Playwright checks covering the envelope, typography, responsive layouts and hero across Chromium, Firefox and WebKit. Main JS increased from 79.51 to 85.56 kB gzip with Framer Motion scroll support. No deployment.
- Six additional narration cases passed across runs. WebKit timed out with the default headless audio environment. Both WebKit tests passed unchanged using an isolated GStreamer registry and no PulseAudio server. Physical Safari audio remains unverified.

### E3a — Supplied Candyland artwork, December 30, 2026

- Integrated the requested art as one phase between E3 and E4. Updated `docs/MASTER_SPECIFICATION.md` §16, `docs/IMPLEMENTATION_PLAN.md` and this log. E4 will build on these paths. E6 and E9 retain their separate interaction and animation work.
- Inspected the 1920 × 1080 landscape in `public/images/backgrounds/` and all 16 WebP decorations in `public/images/decorations/`. Added the landscape as a fixed backdrop and used the supplied cotton-candy clouds, balloon groups, hills and sparkles in the existing three-layer hero. Kept the submitted images unchanged. The gift box has no requested placement and is unused.
- Added `src/components/decorations/CandyTrail.tsx` and `observeSweets.ts`. Updated `Candy.tsx`, `src/config/assets.ts`, `src/App.tsx` and `src/sections/{Hero,Countdown,EventCards,GuestExtras,Gallery,Closing}.tsx`. The 768 × 1536 candy path connects the countdown, album and closing. Wrapped candies, sparkles and heart candies animate briefly in view and respect reduced motion. The regular countdown and gallery headings use the ribbon. Longer day-of and post-event messages retain plain headings.
- Updated `src/styles/{index,envelope,wonderland,schedule,closing}.css`. The Fundamental Baptist church in `chapel.webp` replaces the inline SVG. The birthday card uses `birthday-cake.webp`. The shared panel displays both. Photo sources, event configuration, audio players and RSVP code are unchanged.
- Updated `tests/{wonderland,schedule,closing,envelope}.spec.ts` for artwork, visibility, both venue configurations and portrait selection. The opening test now excludes later narration clips from the music count. Inspected 320, 390, 568 landscape, 768 and 1280 px previews. No physical device or deployment checks.
- Passed `npm run lint`, `npm run typecheck`, `npm test` (26 tests), `npm run build`, `git diff --check` and byte comparisons of built artwork. The fresh Playwright run passed 131 of 135 cases. Firefox manual retry passed on rerun (132 unique passes). Firefox desktop and phone music playback and narration ducking remain unverified. Both MP3 requests returned HTTP 206, then Firefox reported OnMediaSinkAudioError. Virtual audio output did not resolve all three failures. Chromium and WebKit passed all cases. Recheck Firefox with working audio output.

### E4 — Immersive scroll transitions and staggered reveals, December 30, 2026

- Updated `src/App.tsx`, `src/sections/{Hero,Closing}.tsx` and `src/components/decorations/{Candy,CandyTrail}.tsx`. Replaced `observeSweets.ts` with `observeStory.ts`. One visibility observer handles the article and sections added after lazy loading. The existing narration observer and audio players remain independent.
- Added `src/styles/journey.css` and updated `src/styles/{envelope,wonderland}.css`. Translucent sky, peach, cream, mint, lavender and pink colors blend over the Candyland landscape. Dotted curves connect the path and sweets. Framer Motion offsets the path and side artwork at different rates. Browsers with scroll timelines also move the distant landscape.
- Staggered entrances run once per section using the Web Animations API. Focus, leaving the viewport, hiding the tab or enabling reduced motion cancels unfinished reveals. Without observers the content remains visible. Maps, event configuration, RSVP inputs, audio and portrait sources are unchanged.
- Added `tests/journey.spec.ts` for stagger order, rapid and reverse scrolling, lazy content, focus, hidden tabs, reduced motion and missing observers. Updated `tests/closing.spec.ts` to wait for the lazy portrait request before decoding it. Inspected local previews at 320, 390, 568 landscape, 768 and 1280 px with no horizontal overflow. Physical device performance remains unverified. No deployment.
- Lint, type checking, 26 unit tests, production build and diff checks passed. Main bundle grew from 85.35 to 85.92 kB gzip. All 144 Playwright cases passed across runs in Chromium, Firefox and WebKit. The first run passed 136. Targeted reruns verified portrait loading and Firefox MP3 playback using a temporary virtual audio output.

### E5 — Animated countdown, December 30, 2026

- Updated `src/sections/Countdown.tsx` and `src/styles/{schedule,journey}.css`. Four pastel jelly shapes hold fixed-width Fredoka digits. Only changed digits roll for 320 ms. The original labelled timer, list, Manila schedule, missing-time fallback and event-day and after-event messages remain intact.
- A visible countdown crossing zero triggers a single 950 ms sprinkle burst. Opening after the start, returning after the celebration, reduced motion and offscreen updates skip the effect. E4 visibility tracking controls motion independently of the clock.
- Extended `tests/schedule.spec.ts` and `tests/responsive.spec.ts`. Checked 320, 360, 390, 568 landscape, 768 and 1280 px previews with touch emulation and three-digit days. A shorter landscape ribbon and scroll margin keep the centered countdown clear of the audio buttons at 568 × 320. Physical Android and iOS checks remain pending. No deployment.
- Passed lint, type checking, 26 unit tests, the production build, diff checks and all 147 Playwright tests across Chromium, Firefox and WebKit with temporary virtual audio output. Rebuilt after the landscape adjustment and passed all 18 schedule and responsive checks again. Main JavaScript grew from 85.92 to 86.25 kB gzip.

### E6 — Event details and interactive dress code, December 30, 2026

- Updated `src/components/decorations/observeStory.ts` to reveal the chapel and cake individually, stagger the detail rows and animate the directions and calendar links as each group comes into view. The map and its ancestors stay stationary. The E4 observer retains its reduced-motion, focus, hidden-tab and offscreen handling.
- Updated `src/sections/EventCards.tsx` and `src/styles/schedule.css`. The centered dress panel keeps the configured wording. Its five buttons display the selected name, checkmark and pressed state. Selecting the same color again clears the preview. The selection stays local and does not change the RSVP. Missing or custom dress instructions retain their text fallback.
- Extended `tests/journey.spec.ts` and `tests/schedule.spec.ts` to check each reveal, stationary maps, custom instructions and swatch interaction. Inspected touch previews at 320, 360, 382, 390, 568 landscape, 768 and 1280 px. Selection did not change panel height or cause horizontal overflow. Physical device checks remain pending. No deployment.
- Lint, type checking, 26 unit tests, production build and diff checks passed. All 150 browser tests passed with temporary virtual audio output. After the final prompt and narrow-panel layout adjustments, the rebuilt site passed all 30 targeted journey, schedule and responsive checks in Chromium, Firefox and WebKit. Main JavaScript grew from 86.25 to 86.48 kB gzip.

### E7 — Interactive photo album, December 30, 2026

- Updated `src/sections/Gallery.tsx` and `src/styles/media.css`. The stacked album uses the existing five portraits with their original proportions and alternative text. Lazy thumbnails request the existing 384 px WebP variants. The active thumbnail, wrapped-candy indicator, count and native dialog share one photo index.
- Horizontal swipes, arrow keys and navigation buttons wrap in both directions. A Framer Motion spring drives directional slide transitions with an easing fallback. The dialog animates open and closed, returns focus to the photo and honors reduced motion. Regular vertical gestures remain available for page scrolling.
- Extended `tests/gallery.test.ts` and added `tests/gallery.spec.ts` for single and empty albums, rapid changes, gestures, keyboard focus, sizing, lightbox behavior and fixed audio controls. Inspected touch previews at 320, 360, 390, 440, 441, 568 landscape, 640, 768 and 1280 px. Adjusted spacing to prevent the fixed controls from covering the last thumbnail or next arrow. Physical Android and iOS checks remain pending. No deployment.
- Lint, type checking, 27 unit tests, production build and diff checks passed. After the initial run stopped, separate final runs passed all 159 browser cases (53 each in Chromium, Firefox and WebKit) with temporary virtual audio output. Main JavaScript grew from 86.48 to 86.50 kB gzip and lazy GuestExtras from 4.31 to 6.37 kB gzip.

### E8 — Interactive RSVP cards, December 30, 2026

- Updated `src/sections/RSVP.tsx` and `src/styles/rsvp.css`. Large mint and pink cards retain native Yes and No radio controls. A checkmark marks the choice, and an outline identifies keyboard focus even after touch input. The cupcake bobs twice in view. Hover, press, selection and conditional field effects respect reduced motion.
- Guest inputs expand for Yes. Choosing No clears both counts and immediately makes the collapsing fields inert. Kept the form, direct reply draft, Manila deadline, validation, exact prefilled Google Forms handoff, retry behavior and confirmation wording. No live response was sent.
- Extended `tests/rsvp.spec.ts` for touch, keyboard navigation, focus, reduced motion and audio control clearance. Checked touch previews at 320, 360, 390, 568 landscape, 768 and 1280 px. Adjusted the form width and position to keep the controls clear. Physical device testing remains pending. No deployment.
- Passed lint, type checking, 27 unit tests, the production build and diff checks. After correcting WebKit focus feedback, all 165 browser tests passed in separate runs (55 each in WebKit, Firefox and Chromium) with temporary virtual audio output. Main JavaScript grew from 86.50 to 86.51 kB gzip and lazy GuestExtras from 6.37 to 6.80 kB gzip.

### E9 — Magical farewell, December 30, 2026

- Updated `src/sections/Closing.tsx`, `src/components/decorations/observeStory.ts` and `src/styles/{closing,wonderland}.css`. The existing portrait floats between two candy hearts and twinkling sparkles. The portrait, configured thank-you, signature and heart divider enter in sequence. Motion pauses out of view, ends within five seconds and respects reduced motion.
- Added hover, focus and press feedback to Share Invitation and Back to Top. Kept focus during sharing, prevented duplicate share requests and preserved cancellation, clipboard and manual-copy behavior. WebKit placed the caret after click handling in the fallback field. The focused field now selects the entire URL on the next frame.
- Extended `tests/closing.spec.ts` and `tests/journey.spec.ts` for stage order, reduced motion, offscreen pause, repeated activation, rejected sharing, link selection, focus return and touch clearance. Checked local layouts at 320, 360, 390, 568 landscape, 768 and 1280 px. No horizontal overflow. Physical device checks remain pending. Sharing was simulated. No deployment.
- Passed lint, type checking, production build, diff checks and 27 unit tests. All 174 browser cases passed across runs with temporary virtual audio output. Chromium and Firefox passed 58 each. WebKit passed 57 of 58 initially and all 12 targeted closing and journey checks after the link selection fix. Main JavaScript grew from 86.51 to 86.61 kB gzip and lazy GuestExtras from 6.80 to 6.92 kB gzip.

## Pending tasks, missing inputs and blockers

The organizer confirmed public MP3 rights and authorized publishing from main, including committing and pushing Phase 10.

| Needed for | Outstanding work or decision |
| --- | --- |
| Event details | The shared panel uses the supplied FD1, Tibalog address. The combined calendar entry remains start-only. |
| RSVP reporting | Exclude the test decline and reconcile direct replies and repeat records. |
| Phases 9 and 10 | Arrange device checks, verify Render settings and verify the production URL. |

## Suggested Git commit message

`feat: preload essential invitation assets with an accessible Candyland loading screen`

## Next recommended action

Wait for approval of interactive invitation Phase 4, scroll progress and section navigation. Keep E10 and Render verification separate.
