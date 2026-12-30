# Implementation plan

[Master specification](MASTER_SPECIFICATION.md) governs scope, copy, design and workflow. [Progress](PROGRESS.md) records evidence and approvals. Everything below is planned.

## Objectives

Build a mobile-first Magical Candyland storybook for Aria Issabelle’s first birthday and dedication on January 23, 2027 in Asia/Manila. Guests should be able to open the invitation, read the family’s message, find both events, browse real photos, RSVP privately and share the invitation. Keep essential information usable when motion, media or external services fail. Prefer free services and keep event edits independent of component code.

## Architecture and dependencies

- Use Node.js and npm with a lockfile. Vite builds React, React DOM and TypeScript into a static page. Tailwind CSS with its Vite integration handles responsive styles. Framer Motion and CSS handle motion. Lucide React supplies control icons.
- Follow master §8. Compose ordered sections in App, share controls and decorations in components, and isolate timer, audio and browser lifecycles in hooks. Keep date, validation, URL and calendar logic in testable utilities. Keep external integrations in services. Mount audio above sections so playback survives navigation.
- Type all master §7 fields in `src/config/event.ts`. Include both schedules, locations and map URLs, messages, feature flags, media, deadline and form URL. Keep unknowns explicitly unset. Derive available actions from valid inputs. Treat all bundled values as public.
- Use HTML5 Audio, Google Maps embeds, official Google Forms with private Google Sheets responses, Web Share and clipboard APIs. No dedicated backend without explicit approval. Avoid tracking, credentials in client variables and guest data in logs or static assets.
- Use TypeScript checks, ESLint with TypeScript and React support (proposed lint tooling), Vitest, Playwright with browser binaries, and Lighthouse. Use Git and GitHub for version control and Render Static Site for hosting. Select compatible versions during initialization.

## Workflow for every phase

Work in order. Each phase requires approval and the preceding phase’s verified deliverables. Review all three documents first. Implement only the requested phase. Run lint, type checks, relevant Vitest and Playwright suites, the phase checks below and a production build. Recheck affected earlier behavior. Fix regressions and rerun failed checks.

Record commands, outcomes, skipped checks, changed paths, remaining work, blockers and a suggested commit in Progress. Mark a phase complete only after its criteria and tests are verified. An unavailable integration stays pending even if a fixture passes. Stop for approval before continuing. Never commit or push without an explicit request.

## Phase 1 — Project initialization and architecture

**Requires** explicit approval to begin.

1. Scaffold Vite, React and strict TypeScript. Install the planned packages, lock versions and configure Tailwind, lint, type checks, Vitest and Playwright.
2. Establish the §8 directories, minimal app shell, typed event configuration and placeholders. Set only confirmed values. Add ignore rules, local setup instructions and a public settings example if needed.
3. Add configuration tests and a browser smoke test. Document scripts and the selected runtime.

**Deliverables and acceptance** A clean install starts the shell and produces `dist`. Configuration has one source, missing fields are safe and scripts run reproducibly.

**Tests** Run npm ci, start the development server, check confirmed and absent values, load the built shell in Playwright and check for runtime errors.

## Phase 2 — Candyland design system and image asset preparation

**Requires** Phase 1 and supplied originals for final photo work.

1. Define all seven §3 colors, readable type, spacing, gradients, rounded frames, ribbons, focus styles and touch controls. Prepare reusable candy scenery and reduced-motion defaults.
2. Inventory the five described photo variations against supplied files. Strip unnecessary metadata, prepare transparent versions where feasible and export responsive WebP sizes. Preserve facial features and aspect ratios. Use no stock substitutes.
3. Register image paths, dimensions and alternative text. Reserve layout space and identify priority versus lazy images.

**Deliverables and acceptance** Shared styles, decoration components and optimized assets preserve Aria’s appearance and remain legible across screen sizes.

**Tests** Inspect exports against originals, check metadata, transparency, contrast, focus, responsive source selection, missing files and cropping at phone and desktop widths.

## Phase 3 — Animated envelope and website entrance

**Requires** Phase 2.

1. Build the full-screen pink and lavender envelope with Aria’s name, candy seal, exact §5.1 greeting, Open Invitation and skip controls.
2. Sequence seal, flap, rising card, brief confetti and sparkles, then transfer focus to the main content. Guard against repeated activation.
3. Provide immediate entry for reduced motion or failed animation. Expose the opening gesture for Phase 6 audio.

**Deliverables and acceptance** The envelope opens or skips once, never traps guests and stays silent before interaction.

**Tests** Exercise touch, keyboard, double taps, skip mid-animation, reduced motion and animation failure. Verify focus and scroll restoration.

## Phase 4 — Hero section and personalized invitation message

**Requires** Phase 3 and prepared portraits.

1. Compose the full-screen castle, rainbow, clouds, balloons, lollipops, sparkles and transparent portrait. Add entrance motion, subtle parallax and scroll cue.
2. Render the exact §5.2 hero lines and §5.3 invitation paragraphs from configuration in illustrated storybook sections.

**Deliverables and acceptance** Guests reach a readable hero and complete message after either entry path. Motion never obscures text or Aria’s face.

**Tests** Compare rendered copy with the master, follow the scroll cue, inspect portrait framing in both orientations and confirm all content remains visible without motion.

## Phase 5 — Countdown, ceremony, reception and Google Maps

**Requires** Phase 4. Live checks need confirmed times, venues and map URLs.

1. Derive remaining time from the configured Manila start instant every second. Clamp at zero, animate four labeled units and clean up timers. Show “Today is Aria's Special Day!” from Manila midnight and give the thank-you state precedence after the configured end.
2. Render separate illustrated church and birthday cards with configured details, reception dress code and clear placeholders. Never infer missing times.
3. Lazy-load valid embeds, provide directions independently and reserve calendar actions for Phase 8.

**Deliverables and acceptance** Countdown and event cards follow Manila time regardless of device timezone. Missing values produce no false countdown, broken embed or invalid link.

**Tests** Use fake clocks around midnight, start and end, test a non-Manila browser, tab resume and absent settings. Verify both destinations, lazy loading and blocked embeds.

## Phase 6 — Animated photo gallery and background music

**Requires** Phase 5, gallery assets and a supplied or royalty-free instrumental track with confirmed rights.

1. Build “Our Little Sweetheart” with lazy framed photos, swipe, previous/next controls and gentle manual transitions. Add a keyboard-accessible lightbox with Escape and focus return.
2. Connect looping low-volume audio directly to the open gesture. Add floating pause/resume and handle rejected playback and unavailable tracks without blocking entry.

**Deliverables and acceptance** Guests control navigation and playback. Photos never advance automatically. Audio starts only after interaction and controls reflect actual playback.

**Tests** Exercise swipe, keyboard, lightbox focus, empty gallery, image loading, denied audio, missing file, pause, resume and loop on mobile and desktop.

## Phase 7 — RSVP integration and validation

**Requires** Phase 6, a configured Google Form, private response Sheet and deadline decision.

1. Use the §5.8 heading and an official embed or link. Map family name, Yes/No, adult and child counts and optional message. Configure required fields and validation. Validate and sanitize inputs where processed.
2. Require nonnegative whole counts, at least one guest for Yes and zero counts for No. Show the total. Guard repeated submissions and close access after the configured deadline, including direct form access.
3. Verify which rules the hosted form can enforce, including cross-field checks, totals, duplicate prevention and cutoff. Use supported loading and error states. Rely on verified confirmation for thanks. Opening or loading a form proves no submission.
4. Document gaps before acceptance. If custom handling is necessary, propose Apps Script separately covering security, server validation, CORS, deployment and quotas. Obtain approval before implementing it.

**Deliverables and acceptance** A mobile RSVP flow and documented form settings meet the rules above. Only authorized organizers can read responses. Unresolved provider limitations keep this phase open.

**Tests** Use synthetic responses for blank, negative, zero, mixed, declining, repeated and expired cases. Check deadline boundaries, direct links, network failure, confirmation, recorded values and anonymous denial of response access.

## Phase 8 — Closing section, calendar integration and social sharing

**Requires** Phase 7, confirmed calendar details and approved preview image.

1. Add the exact §5.10 closing lines, photo, candy hearts, sparkles and Back to Top control.
2. Offer separate calendar downloads for complete events using Manila times. Suppress invalid entries. Implement Share Invitation with native sharing and copy-link fallback.
3. Add static Open Graph tags using §12 title, description, image and date, a candy favicon and noindex. Document that anyone with the URL may still access the site.

**Deliverables and acceptance** Both calendar actions identify the correct event. Closing navigation and sharing work across supported browsers. Preview metadata is present before JavaScript runs.

**Tests** Import both calendar files and check dates, times and locations. Test incomplete data, share cancellation, clipboard denial, keyboard navigation and raw HTML metadata.

## Phase 9 — Responsive design, accessibility, performance optimization and testing

**Requires** Phase 8 and the integrated guest journey.

1. Check 320–1920 px layouts, orientations, overflow, text, touch targets, semantics, labels, alt text, contrast, focus and reduced motion.
2. Profile the production build. Reduce bundle cost, defer noncritical sections and maps, stabilize image layout and tune motion. Audit public files for secrets, photo metadata and guest records.
3. Run the full regression suite and record browser, device and performance evidence. Fix defects and repeat checks.

**Deliverables and acceptance** A tested release candidate supports the complete guest journey without horizontal overflow or dependence on audio or animation. Target Lighthouse mobile performance of 90+ where practical and document shortfalls.

**Tests** Run Vitest and Playwright across Chromium, WebKit and Firefox. Check Android Chrome, iOS Safari, tablet and desktop browsers, plus Messenger and Facebook in-app browsers where possible. Record real-device coverage separately from emulation. Test slow networks and service failures.

## Phase 10 — Render deployment and final documentation

**Requires** Phase 9, release approval, confirmed production settings, GitHub access and an approved production branch.

1. Prepare Render Static Site configuration in `render.yaml`. Use `npm ci && npm run build`, publish `dist`, connect GitHub and enable automatic deployment on approved production branch updates. Verify HTTPS.
2. Complete README, `docs/EVENT_CONFIGURATION.md` and `docs/DEPLOYMENT.md`. Cover runtime, configuration, asset replacement, form privacy, deadlines, branch settings, release verification, rollback and troubleshooting failed installs, builds and missing assets.
3. Check the live URL, sharing preview, media, both maps, calendars and RSVP with authorized test data. Verify noindex and explain its privacy limits.

**Deliverables and acceptance** A reproducible HTTPS deployment serves the approved build. Maintainers can update settings and recover a failed deployment using the documentation.

**Tests** Repeat a clean build, inspect Render logs and branch settings, verify an authorized deployment and run production smoke tests on phone and desktop. Record the URL, revision, results and outstanding limitations.

## Interactive narration extension

1. Map the supplied recordings in `event.narration.paths` and mark each section with its key. Preserve the supplied spelling of `envelop_opening.mp3` and capitalization of `Invitation.mp3`.
2. Start music and a reusable HTML5 narration player on the opening gesture. Observe the middle of the viewport after entry, including lazy sections and orientation changes. Track automatic playback per visit and retain only the latest section during speech.
3. Fade music during narration, using Web Audio gain where direct music volume changes are ignored. Keep separate playback controls and offer direct replay after browser restrictions or a missing file.
4. Exercise playback, scrolling, repeat prevention, replay, independent mute, volume restoration and failure recovery in Playwright. Check existing invitation flows, run lint, type checking, Vitest and a production build. Verify audio routing and gesture requirements on physical iOS and Android devices before release.

## Candyland storybook enhancement plan

The original ten phases retain their release history. E1–E10 are a separate sequence governed by [master §16](MASTER_SPECIFICATION.md#16-candyland-storybook-enhancements). Planning ends before E1. Implement only one approved phase per execution.

### Starting point

- Typography is split between the rounded system stack in `src/styles/index.css` and Georgia shorthands in section styles. Establish font metrics before positioning artwork.
- `Envelope.tsx` waits on subtree animations and has a timeout. Separate idle loops from the finite opening sequence so a looping animation cannot hold entry open.
- The hero already has a seated portrait mask, CSS scenery and scroll-linked effects. Keep the mask and responsive sources. Give each transform one owner so CSS and Framer Motion do not overwrite each other.
- `GuestExtras.tsx` loads the gallery, RSVP and closing lazily. Use local visibility tracking for motion. Preserve the separate audio observer and its shared countdown and event-details key.
- Reuse the current dialog, attendance inputs, schedule utilities, map links, calendar downloads and media players. Keep their state independent of animated wrappers.

### Approval sequence

| Phase | Implementation scope | Acceptance checks |
| --- | --- | --- |
| E1 · Typography | Define responsive type roles in shared CSS. Replace section font shorthands. Check font licenses, use optimized WOFF2 files and preload only critical faces. | Compare cold, cached and blocked font loads. Check name wrapping, headings, numerals, form inheritance and layout shifts at 320 px and landscape. |
| E2 · Envelope | Refine `Envelope.tsx` and `envelope.css` with idle float, pulsing seal, perspective flap, rising paper, candy burst and hero handoff. | Test repeated activation, keyboard, skip before and during animation, cancellation, reduced motion, focus and a single audio start. |
| E3 · Hero | Layer existing artwork in `Hero.tsx` and `wonderland.css`. Sequence the name, ribbon, date and scroll cue. Add independent scenery motion and depth per §16. | Inspect facial framing and readable copy in both orientations. Verify one accessible heading and immediate scroll-link focus. |
| E3a · Supplied artwork | Use the landscape throughout. Layer candy hills, cotton-candy clouds and balloons in E3. Introduce candy paths, floating wrapped candy, magic sparkles and ribbon headings. Replace the event SVG and castle with chapel and cake. Add closing heart candies. | Check WebP decoding, photo framing, mobile and landscape spacing, reduced motion, venue combinations, existing audio and RSVP flows. |
| E4 · Scroll journey | Introduce reusable visibility and reduced-motion handling in App and section wrappers. Build pastel transitions, staggered reveals and additional depth around the E3a candy paths and side candies. Apply offscreen suspension to earlier scenes. | Test rapid scrolling, reverse navigation, lazy mounts, hidden tabs, absent observers and reduced motion. Confirm no duplicate narration or hidden content. |
| E5 · Countdown | Animate only changed values in `Countdown.tsx` with fixed digit space, jelly containers and a finite zero-time burst. | Use controlled clocks before, across and after zero. Verify Manila time, tab restoration, missing times, stable timer semantics and no repeated celebration. |
| E6 · Event details | Animate the E3a chapel and cake, rows and actions in `EventCards.tsx` individually. Add named interactive swatches and keep the iframe outside motion wrappers. | Check shared and separate venues, custom dress text, touch and keyboard color selection, disabled maps, directions and calendar contents. |
| E7 · Photo album | Extend `Gallery.tsx` with a shallow card stack, directional springs, thumbnails, candy indicators and dialog transitions. Load small thumbnail sources and retain one active photo index. | Check swipe versus vertical scroll, wraparound, rapid navigation, empty and single-photo cases, image bounds, Escape and focus restoration. |
| E8 · RSVP | Style native attendance labels as selectable cards. Add cupcake motion, selection feedback and conditional transitions without remounting the form. | Exercise keyboard selection, validation, changing attendance, counts, exact prefills, deadline and blocked handoff in fixtures. Send no live responses. |
| E9 · Farewell | Refine `Closing.tsx` with the E3a heart candies and sparkles, portrait float, staged thank-you and signature, and tactile share and return actions. | Test share, cancellation, clipboard fallback, focus, top navigation and reduced motion. |
| E10 · Audio menu and final review | Add an accessible disclosure around existing controls without remounting players. Coordinate optional entrance cues with playback and check all scenes together. | Verify expanded state, Escape, focus return, safe areas, replay, mute, volume restoration, blocked and missing media. Run the full browser and performance matrix. |

### Checks and handoff for every phase

1. Review the three project documents and working tree. Record the initial behavior and compare the affected screens after changes.
2. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, relevant Playwright suites against the built site and `git diff --check`. Extend tests for new behavior. Run all of `npm run test:e2e` for shared changes and final review.
3. Inspect 320, 360, 390, 768 and 1280 px layouts, landscape, keyboard, touch and reduced motion. Check overflow, focus, contrast, missing assets and motion suspension. Compare bundle size and layout shifts. Profile low-end Android scrolling and iOS Safari where available. Record emulation and outstanding hardware checks explicitly.
4. Update `PROGRESS.md` with files, results, known issues and a suggested commit. Stop for approval before the next phase. Deployment remains separate.

## Interactive invitation enhancements

[Master §17](MASTER_SPECIFICATION.md#17-interactive-invitation-enhancements) defines this six-phase extension. The numbers below are local to this extension. Existing E10 and Render verification remain separate. Planning changes documentation only. Wait for explicit approval before Phase 1 and after each phase. Implement one approved phase per execution.

### Phase 1 — Personalized guest greetings

- Introduce `src/config/interaction.ts` with the Phase 1 settings. Extend this file only as later phases are approved. Read `useGuestName` once in `App.tsx`, passing the bounded value to `Envelope`, `Hero` and through `GuestExtras` to `Closing`.
- Parse once with `URLSearchParams`. Use the first guest value, normalize whitespace and truncate by grapheme with a Unicode code-point fallback. Keep React escaping. Use a single accessible sentence with staggered visual spans. Keep generic copy and heading semantics intact.
- `Closing.share` currently selects the canonical URL or origin and path, dropping the query. Build one URL for all three share paths using `URL.searchParams.set`. Retain cancellation behavior and keep static social tags generic.
- Test missing, blank, repeated, oversized and markup-like values, accents, emoji, encoded ampersands, `?guest=John%20and%20Mary`, disabled personalization, wrapping at 320 px, reduced motion and all sharing fallbacks. Check that RSVP and external destinations receive no guest parameter.

### Phase 2 — Interactive candies and particle effects

- Add `InteractiveCandy.tsx` under `src/components/decorations/`. Inventory `Candy`, `CandyTrail`, the envelope, hero, invitation, RSVP cupcake and farewell. Include desktop-only wrapped candies. Retain passive artwork when disabled.
- Several decorations live under `aria-hidden` ancestors or behind portraits. Move actionable hit targets into an accessible sibling layer with native buttons. Keep visual layers passive. Check z-order, tab order, 44 px targets and control clearance before enabling interaction.
- Animate a separate layer so the CSS loops in `motion.css` and scroll transforms in `observeStory` retain ownership. Reuse `useDecorationMotion` for visibility. Bound a shared pool of bursts, clean up on interruption and offer static feedback with reduced motion. Preload the supplied `public/audio/candy-pop.mp3` at 30% gain. Start it with the burst, limit overlapping playback and honor an independent mute preference.
- Test every candy type, touch scrolling, keyboard activation, rapid repeat taps, particle limits, sound disabled or blocked, hidden tabs, viewport re-entry, envelope opening and adjacent RSVP controls.

### Phase 3 — Animated loading screen and essential assets

- Add `LoadingScreen.tsx` and `useEssentialAssets` before the envelope in `App`. Audit existing preload tags, local WOFF2 faces and responsive portrait candidates to avoid duplicate downloads. Preserve lazy `GuestExtras`, deferred maps and the gesture-based audio start.
- Use a finite, deduplicated task list, count each settled task once and race completion against `loadingTimeout`. Handle image decode rejection, unavailable font APIs, empty lists and cached responses. Clear timers, detach handlers and ignore late results after exit. Keep completed readiness above the replay state.
- Test delayed, failed, hung and cached requests, accurate progress, disabled loader, hidden tabs, reduced motion, keyboard focus and zero playback before activation. Confirm later assets never gate entry.

### Phase 4 — Candyland scroll progress and navigation

- Mount `CandyScrollProgress.tsx` after entry. Use Framer Motion scroll values or a frame-coalesced equivalent to map the clamped scroll offset over document height minus viewport height. Guard zero range. Update transforms directly and change React state only when the current section changes.
- Assign stable destinations independent of narration. Countdown and event details both use `data-narration="details"`. Retain the existing invitation anchor and discover lazy or optional sections as they mount. Observe layout changes and clean up subscriptions on exit.
- Use labeled links, current-location semantics and instant navigation under reduced motion. Test both controls independently, top and bottom, reverse scrolling, late gallery load, expanded RSVP, rotation, short screens, audio clearance and modal focus. Verify navigation does not duplicate narration.

### Phase 5 — Replay invitation and audio state

- Pass a replay callback from `App` through `GuestExtras` to `Closing`. Add a guarded exit state, a finite fade with cancellation fallback, immediate reduced-motion exit and a fresh envelope mount. Restore scroll and focus without rerunning the loader.
- Keep `Music` and `Narration` mounted outside the switching content. Extend their handles to stop current speech, invalidate pending playback, clear timers and played keys, reset the opening cue and release ducking. Track user pause separately from programmatic pause. Preserve narration mute and reuse the existing track on the next opening gesture.
- Do not change RSVP submission or handoff logic. Test repeated replay and skip, rapid taps, replay during speech, muted and paused combinations, missing audio, focus, retained guest links, cached images, one track, fresh narration and no duplicate RSVP requests.

### Phase 6 — Integration, accessibility and performance

- Exercise personalized and generic journeys from cold load through replay, including feature switches, keyboard-only use, touch, reduced motion, blocked resources, tab changes, sharing, the monthly lightbox, maps, calendars and fixture-only RSVP. Check for stale callbacks and duplicate audio after several cycles.
- Run the full browser suite. Compare transfer sizes, layout shifts, startup and scrolling against the pre-change baseline. Inspect animation work and retained resources after repeated bursts and replay. Check 320–1280 px, portrait and landscape, safe areas and actual mobile and in-app browsers where available. Distinguish device observations from emulation.
- Record regressions, fixes, remaining device checks and release risks. Preserve Render static-build compatibility. No deployment is included.

### Required handoff after each approved phase

Review the three documents and current changes first. Capture a baseline, extend relevant tests and run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, affected Playwright suites and `git diff --check`. Run the complete `npm run test:e2e` for shared changes and Phase 6. Fix introduced errors and repeat affected checks. Update [PROGRESS.md](PROGRESS.md), report completed work, modified files, results and gaps, suggest a Git commit message and stop for the next approval.
