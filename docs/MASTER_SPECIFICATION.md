# MASTER SPECIFICATION
## Aria Issabelle's Animated Candyland Birthday and Dedication Invitation

Act as a senior frontend developer, UI/UX designer, animation specialist, and software architect.

Build a beautiful, immersive, fully responsive animated invitation website for my daughter's first birthday and dedication.

## 1. Project information

- Celebrant: Aria Issabelle
- Event: 1st Birthday and Dedication
- Date: January 23, 2027
- Timezone: Asia/Manila
- Theme: Magical Candyland
- Target audience: Family, friends, relatives, and invited guests
- Hosting platform: Render Static Site
- Primary devices: Android and iOS mobile phones, tablets, and desktop computers

The website should feel like an interactive magical Candyland storybook.

Do not make it look like a corporate website, dashboard, or ordinary landing page.

## 2. Technology requirements

Use:

- React
- Vite
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- Google Maps embed
- Google Forms and Google Sheets for RSVP
- HTML5 Audio for background music
- Vitest for unit testing
- Playwright for end-to-end testing
- Git and GitHub
- Render for deployment

Avoid paid dependencies and services whenever possible.

Do not introduce a dedicated backend unless explicitly approved.

## 3. Visual design

Create a premium Candyland-inspired visual experience.

Color palette:

- Cotton candy pink: #FFB6D9
- Bubblegum pink: #FF69B4
- Lavender: #CDB4FF
- Baby blue: #BDE0FE
- Pastel yellow: #FFF1A8
- Mint green: #B8F2D0
- Cream white: #FFF9F5

Design elements:

- Candy castles
- Giant lollipops
- Candy canes
- Cupcakes
- Marshmallows
- Gumdrops
- Cotton candy clouds
- Rainbows
- Balloons
- Sparkles
- Confetti
- Decorative ribbons
- Pastel gradients
- Rounded decorative borders

Use playful but readable typography.

Create layered backgrounds with subtle depth and parallax effects.

Maintain a consistent Candyland visual identity throughout the website.

## 4. Celebrant photos

Use the provided real photos of Aria Issabelle wearing Candyland-themed outfits.

Available photo variations include:

- Aria sitting in a pastel Candyland dress with curly hair and a candy bow.
- Aria wearing a cupcake headband and a pastel Candyland dress.
- Aria wearing a pink knitted hat with braided decorations and a Candyland dress.
- Aria with a magical Candyland background.
- Aria sitting in a decorated baby walker.

Use the supplied photos instead of stock baby photos.

Preserve her facial identity and natural appearance.

For white-background images, create transparent-background versions when possible.

Do not distort, stretch, or unnecessarily crop her face.

Use optimized WebP images and responsive image sizing.

## 5. Website experience

### Section 1: Animated envelope entrance

When guests first visit the website, display a full-screen animated invitation envelope.

The envelope should include:

- Pastel pink and lavender colors
- Decorative candy elements
- A candy-shaped seal
- Celebrant's name
- Text: "A Sweet Invitation Just for You!"
- Button: "Open Invitation"

When the guest taps the button:

1. Animate the candy seal opening.
2. Animate the envelope flap opening.
3. Reveal an invitation card rising from the envelope.
4. Trigger a short confetti and sparkle animation.
5. Transition smoothly into the main website.
6. Start background music if supported by the browser.

Provide a skip-animation option.

Do not autoplay audio before user interaction.

### Section 2: Magical Candyland welcome

Create a full-screen hero section with:

- The Candyland landscape with a layered candy castle
- Floating lollipops
- Animated clouds
- Floating balloons
- A pastel rainbow
- Sparkles
- Aria's transparent-background photo as the main character

Display the following text:

"Welcome to Aria's Sweet Wonderland!"

"Aria Issabelle"

"1st Birthday & Dedication"

"January 23, 2027"

Animate the text and photo using smooth entrance effects.

Add a gentle floating or bouncing effect to decorative elements.

Include an animated scroll-down indicator.

### Section 3: Personalized invitation message

Display the following invitation message:

"A little sprinkle of sweetness, a whole lot of love, and a year full of blessings!

Join us as we celebrate our little sweetheart, Aria Issabelle, on her first birthday and dedication.

Your presence will make this special day even sweeter!"

Use an animated storybook-style layout with decorative candy elements and Aria's photos.

### Section 4: Live countdown

Create a real-time countdown to the event.

Display:

- Days
- Hours
- Minutes
- Seconds

Use candy-shaped or cupcake-inspired countdown containers.

Requirements:

- Use Asia/Manila timezone.
- Calculate using the configured event start date and time.
- Update every second.
- Prevent negative countdown values.
- Display "Today is Aria's Special Day!" when the event day begins.
- Display an appropriate thank-you message after the configured event end time.

### Section 5: Dedication ceremony

Create a dedicated ceremony card.

Display:

- Event: Dedication Ceremony
- Date: January 23, 2027
- Time: To be configured
- Church name: To be configured
- Address: To be configured

Include:

- Supplied Fundamental Baptist church illustration (chapel.webp)
- Google Maps embed when configured
- Get Directions button
- Add to Calendar button

Do not invent ceremony details.

### Section 6: Birthday reception

Create a separate reception card.

Display:

- Event: First Birthday Celebration
- Date: January 23, 2027
- Time: To be configured
- Venue: To be configured
- Address: To be configured
- Dress code: To be configured

Include:

- Birthday cake decoration (birthday-cake.webp)
- Google Maps embed when configured
- Get Directions button
- Add to Calendar button

### Section 7: Aria's photo gallery

Create an interactive animated photo gallery.

Requirements:

- Use the supplied Candyland photos.
- Support swipe gestures on mobile.
- Provide previous and next controls.
- Include a lightbox for viewing enlarged photos.
- Support keyboard navigation.
- Add gentle transitions.
- Use candy-inspired decorative photo frames.
- Lazy-load gallery images.
- Avoid automatic transitions that interfere with guest interaction.

Section title:

"Our Little Sweetheart"

### Section 8: RSVP functionality

Create a beautiful Candyland-themed RSVP section.

Heading:

"Will You Join Our Sweet Celebration?"

Collect the following information:

- Guest or family name
- Attendance status: Yes or No
- Number of adults attending
- Number of children attending
- Optional message for Aria

Requirements:

- Validate required fields.
- Prevent negative guest counts.
- Require at least one attending guest when attendance is Yes.
- Set guest counts to zero when attendance is No.
- Display the total number of attending guests.
- Prevent accidental duplicate submissions.
- Provide loading, success, and error states where supported.
- Support a configurable RSVP deadline.
- Disable submissions after the deadline.
- Ensure mobile-friendly inputs.
- Never expose private RSVP records publicly.

Use Google Forms and Google Sheets as the default RSVP solution.

Use an official Google Forms embed or link for reliable submission.

If a fully custom RSVP form is required, propose a Google Apps Script endpoint as an optional alternative and explain its security, validation, CORS, deployment, and quota considerations before implementing it.

Do not claim that an RSVP has been saved unless submission success can be verified.

After successful submission, display an appropriate thank-you message.

### Section 9: Background music

Add a floating music control button.

Requirements:

- Play music after the guest opens the invitation.
- Allow guests to pause and resume music.
- Use a gentle, cheerful, royalty-free instrumental track or a supplied audio file with appropriate usage rights.
- Loop the music.
- Use a comfortable default volume.
- Handle browser autoplay restrictions.
- Do not interrupt other website functionality when audio is unavailable.

#### Interactive narration

- Keep prerecorded MP3s under `public/audio/narration/`. Configure the case-sensitive URLs, speech volume, music volume, ducking factor and fade duration in `src/config/event.ts`.
- Start the opening clip from Open Invitation or Skip animation. After entry, use Intersection Observer to follow the welcome, invitation, countdown and event details, gallery, RSVP and closing. Countdown and event cards share one recording.
- Use a single HTML5 speech player. Automatically play each recording once per page visit. Finish the playing clip before starting the most recently visible section. Skip sections passed during playback. Reloading resets the visit.
- Offer independent music pause/resume, narration mute/unmute and current-section replay. Manual replay and unmute may repeat a clip. Fade music to 20% of its configured volume during speech and restore it afterward without restarting paused music.
- Keep navigation, animation, gallery and RSVP usable if playback is blocked or a file fails. Provide a manual retry and support touch, keyboard, Android, iOS and desktop browsers.

### Section 10: Closing message

Display:

"Thank You for Being Part of My Sweetest Adventure!"

"With love, Aria Issabelle and Family"

Include:

- Animated heart-shaped candies
- Sparkles
- Aria's photo
- Share Invitation button
- Back to Top button

Use the Web Share API where supported and provide a copy-link fallback.

## 6. Animation requirements

Implement animations using Framer Motion and CSS where appropriate.

Include:

- Envelope opening
- Floating candies
- Floating balloons
- Moving clouds
- Gentle photo entrance animations
- Scroll-triggered animations
- Parallax background layers
- Sparkle effects
- Confetti bursts
- Smooth section transitions
- Animated countdown numbers
- Button hover and tap animations

Animations should be smooth, lightweight, and visually consistent.

Avoid excessive animation that causes poor performance or distracts from event details.

Respect prefers-reduced-motion accessibility settings.

## 7. Configuration management

Create a centralized configuration file:

src/config/event.ts

Store:

- Celebrant name
- Event title
- Event date
- Event start time
- Event end time
- Timezone
- Ceremony time
- Church name
- Church address
- Church Google Maps URL
- Reception time
- Reception venue
- Reception address
- Reception Google Maps URL
- Dress code
- RSVP deadline
- Google Forms URL
- Music file path
- Gallery image paths
- Invitation messages
- Feature toggles

All event information must be editable without modifying individual components.

Use clear placeholders for information that has not yet been provided.

Do not display broken maps or invalid calendar links when details are missing.

## 8. Suggested project structure

```text
aria-invitation/
├── public/
│   ├── images/
│   │   └── decorations/
│   └── audio/
├── src/
│   ├── components/
│   │   ├── invitation/
│   │   ├── animations/
│   │   ├── decorations/
│   │   ├── gallery/
│   │   ├── rsvp/
│   │   └── ui/
│   ├── sections/
│   │   ├── Envelope.tsx
│   │   ├── Hero.tsx
│   │   ├── InvitationMessage.tsx
│   │   ├── Countdown.tsx
│   │   ├── Dedication.tsx
│   │   ├── Reception.tsx
│   │   ├── Gallery.tsx
│   │   ├── RSVP.tsx
│   │   └── Closing.tsx
│   ├── config/
│   │   └── event.ts
│   ├── hooks/
│   ├── services/
│   ├── utils/
│   ├── types/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
├── tests/
├── docs/
│   ├── MASTER_SPECIFICATION.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── PROGRESS.md
│   ├── EVENT_CONFIGURATION.md
│   └── DEPLOYMENT.md
├── render.yaml
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 9. Responsive design

Prioritize mobile devices because most guests will open the invitation through Messenger, Facebook, or other messaging applications.

Test:

- Android Chrome
- iOS Safari
- Facebook and Messenger in-app browsers where possible
- Tablet browsers
- Desktop browsers
- Screen widths from 320px to 1920px

Prevent horizontal overflow.

Ensure readable text, accessible controls, and comfortable touch targets.

## 10. Performance and accessibility

- Optimize images.
- Lazy-load noncritical sections and Google Maps.
- Minimize JavaScript bundle size.
- Avoid unnecessary dependencies.
- Use semantic HTML.
- Provide image alternative text.
- Ensure accessible form labels.
- Respect reduced-motion preferences.
- Maintain sufficient color contrast.
- Prevent layout shifts.
- Ensure the invitation remains usable when animations or audio fail.

Target a Lighthouse mobile performance score of 90 or higher where practical.

## 11. Privacy and security

- Do not expose guest information publicly.
- Do not commit API secrets or credentials.
- Do not place private credentials in frontend environment variables.
- Validate and sanitize submitted data.
- Avoid unnecessary tracking.
- Add noindex metadata to discourage search engine indexing.
- Document that noindex does not make the website private.
- Do not expose original photo metadata unnecessarily.
- Use a private Google Sheet for RSVP responses.

## 12. Social sharing

Configure Open Graph metadata for sharing through Facebook, Messenger, and other platforms.

Include:

- Title: Aria Issabelle's 1st Birthday & Dedication
- Description: Join us for a magical Candyland celebration!
- Preview image: Aria's Candyland invitation photo
- Event date: January 23, 2027

Create a custom favicon inspired by a candy or cupcake.

## 13. Deployment

Configure deployment as a Render Static Site.

Requirements:

- Build command: npm ci && npm run build
- Publish directory: dist
- Production configuration documentation
- GitHub repository integration
- Automatic deployment on approved production branch updates
- HTTPS
- Deployment troubleshooting documentation

Avoid unnecessary paid hosting services.

## 14. Implementation phases

Phase 1: Project initialization and architecture.

Phase 2: Candyland design system and image asset preparation.

Phase 3: Animated envelope and website entrance.

Phase 4: Hero section and personalized invitation message.

Phase 5: Countdown, ceremony, reception, and Google Maps.

Phase 6: Animated photo gallery and background music.

Phase 7: RSVP integration and validation.

Phase 8: Closing section, calendar integration, and social sharing.

Phase 9: Responsive design, accessibility, performance optimization, and testing.

Phase 10: Render deployment and final documentation.

## 15. Development workflow rules

IMPORTANT:

Do not implement all phases in one execution.

Before implementation:

1. Inspect the existing repository.
2. Identify existing files and dependencies.
3. Create the master specification document.
4. Create a detailed implementation plan.
5. Create a progress tracking document.
6. Identify missing assets and event information.
7. Explain architectural decisions.

For each implementation phase:

1. Review the master specification.
2. Review the implementation plan.
3. Review the current progress.
4. Implement only the requested phase.
5. Test all implemented functionality.
6. Run linting and type checking.
7. Run relevant automated tests.
8. Run the production build.
9. Fix errors introduced by the phase.
10. Update PROGRESS.md.
11. Document completed and pending tasks.
12. List created and modified files.
13. Report test results accurately.
14. Suggest an appropriate Git commit message.
15. Stop and wait for approval before starting the next phase.

Do not automatically commit or push changes unless explicitly requested.

Do not mark incomplete or untested functionality as completed.

Preserve previously working functionality.

Use clean, reusable, maintainable components.

Begin by preparing the documentation and implementation plan only.

Wait for my approval before implementing Phase 1.

## 16. Candyland storybook enhancements

This extension defines the next design pass. Existing event data, family copy, photographs, navigation, narration and integrations remain authoritative. Each enhancement requires separate approval under the [implementation plan](IMPLEMENTATION_PLAN.md#candyland-storybook-enhancement-plan).

### Visual direction

Frame the invitation as a journey from a sealed letter through a candy kingdom to a keepsake album and farewell. Keep Aria and the invitation text in the foreground. Leave quiet space behind names, dates, directions and forms. Use the existing palette and artwork. Preserve Aria’s facial appearance, photo proportions and complete face in every frame.

Use **Berkshire Swash** for Aria’s name and decorative titles, **Fredoka** for section headings, countdown numerals and playful labels, and **Nunito** for prose, details, buttons and form controls. Use responsive `clamp()` sizes, actual available weights and legible fallbacks. Load only the necessary font files and reserve enough room for the final type.

### Guest experience

| Scene | Required behavior |
| --- | --- |
| Envelope | Float the sealed envelope gently and pulse the candy heart. On activation, unfold the flap in perspective, lift the invitation, scatter candies and sparkles, then transition into the hero. Skip must work before and during opening. |
| Welcome | Separate the drifting clouds and revealing rainbow, bobbing castle and independently timed balloons, and swinging lollipops into depth layers. Frame Aria with sparkles. Reveal her name by word or letter followed by the ribbon, date and animated scroll cue. Keep one accessible name. |
| Journey | Connect sections with a decorative candy trail, floating edge candies, subtle background parallax and staggered reveals. Move from sky blue to peach and cream for the details, mint for the album, then lavender and pink for the farewell. Keep deep links and keyboard focus immediate. |
| Countdown | Roll or flip changing digits inside jelly-shaped containers. Celebrate once on the transition to zero. Keep the configured Manila schedule, event-day and past-event states. |
| Details | Bring in the Baptist chapel and birthday cake, then stagger detail rows. Make the centered dress-code swatches reveal a named color by touch, pointer or keyboard. Keep all names readable without color perception. Animate directions and calendar actions while keeping the map iframe and its container stationary. |
| Gallery | Use stacked photo cards with spring swipes, animated thumbnails, candy pagination and smooth lightbox entry and exit. Retain vertical scrolling, touch, keyboard arrows, Escape, captions or alternative text, and focus return. |
| RSVP | Present attendance choices as large themed buttons with radio semantics and a visible checked state. Animate the cupcake, selection, conditional fields and button feedback. Preserve deadline, validation, counts, prefilled Google Forms handoff and fallback behavior. Never claim an unverified submission. |
| Closing | Float hearts and sparkles around the gently moving portrait. Reveal the thank-you and signature in sequence. Keep Share Invitation and Back to Top accessible with clear hover, focus and press feedback. |
| Sound | Group music, narration mute and replay in one compact expandable control. Preserve the opening gesture, one automatic play per clip, non-overlap, ducking, recovery and independent controls. Align major entrances with narration where practical. Reading and navigation never wait for audio. |

### Supplied Candyland artwork

Use `public/images/backgrounds/candyland-background.webp` as the main landscape, with the pastel base available if the image fails. Use the supplied WebP decorations for the parallax hills, cotton-candy clouds, balloons and sparkles. Connect story sections with candy paths, floating wrapped sweets and magical sparkles. Place readable HTML headings over the ribbon banner. Use the Fundamental Baptist chapel and birthday cake for their respective events, including both on a shared card. Frame the farewell portrait with floating heart candies. Keep all scenery decorative and preserve Aria’s photo sources and existing guest flows.

### Motion and performance

Use the existing Framer Motion dependency for coordinated entrances, gestures and springs. Prefer lightweight CSS transforms and opacity for decoration. Pause offscreen and hidden-tab loops. Limit automatic decorative movement to short sequences or provide a pause mechanism for sustained motion. With reduced motion, show the finished composition immediately and disable parallax, looping effects and digit travel.

Reserve media dimensions, keep scenery outside normal layout and pointer interaction, and avoid horizontal overflow from 320 px upward. Provide visible keyboard focus and touch targets of at least 44 CSS pixels. Essential content must remain visible if a reveal, font, observer or audio request fails. Verify the mobile performance target in §10 and record device coverage separately from emulation.

## 17. Interactive invitation enhancements

This extension has six separately approved phases in the [implementation plan](IMPLEMENTATION_PLAN.md#interactive-invitation-enhancements). Preserve the Candyland design, event information, section portraits, monthly gallery, maps, calendars, RSVP, music, narration, existing motion and skip behavior. Keep the site compatible with Render static hosting. Earlier release and storybook milestones retain their own status.

### Personalized greetings

Read `guest` with a reusable `useGuestName` hook and `URLSearchParams`. For example, `/?guest=Enaya%20Family` can display “Dear Enaya Family, a sweet invitation awaits you!” on the envelope. Greet the same guest in the welcome section. Support spaces, family names, Unicode and punctuation. Use the existing generic messages for missing, blank or disabled input. Trim and bound the name without splitting a visible character where possible. Render plain React text, allow long words to wrap and keep the complete greeting accessible during a staggered entrance.

Anyone with a personalized link can read the name. Treat it solely as display text. Never infer identity, grant access or prefill RSVP from it. Keep it out of static metadata, analytics, application logs and third-party links. Preserve only the validated guest value on the invitation URL across native sharing, clipboard and manual copy. Keep generic sharing unchanged.

### Interactive decorations

Enable taps, clicks, Enter and Space for lollipops, candy canes, cupcakes, wrapped candies, heart candies, gift boxes and balloons. Use existing transparent WebPs. Give each control an accessible name, visible focus and a safe hit area. Only the interactive controls are exceptions to the passive scenery rule in §16. Keep them outside hidden accessibility subtrees and other controls. Preserve vertical scrolling and access to nearby content.

A short bounce, turn or scale accompanies sparkles and floating hearts or candy particles. Keep the underlying movement in phase. Cap concurrent bursts and particle counts, ignore pointer events on particles and remove them promptly. Preload `public/audio/candy-pop.mp3` at 30% default gain. Play the pop only on activation, synchronized with the burst. Limit overlapping sounds and respect a separate effects mute preference without interrupting music or narration. Missing or blocked sound must leave the interaction usable.

### Opening loader

While essential assets load, show a pastel Candyland scene with a spinning `lollipop.webp`, floating sparkles, a candy progress indicator and “Preparing a little sweetness for you...”. Derive accessible progress from settled essential tasks divided by the known task count. Count failed requests as settled and allow early exit on timeout without claiming success. Handle cached assets and an empty task list immediately.

Limit requests to essential envelope and hero images, opening decorations, critical fonts and any strictly necessary opening audio. Never start playback before a guest gesture. Exclude the album, maps and later narration. Transition smoothly to a usable envelope even on failure. Prevent focus behind the loader and avoid a second wait on replay.

### Progress and section navigation

Show a slim vertical pastel gradient track with a lollipop and sparkles only after entry. Represent actual document scroll from 0% to 100%. Recalculate after resizing, rotation, deferred content and layout changes. Optional labeled markers lead to Welcome, Invitation, Countdown, Event details, Gallery, RSVP and Closing. Include only mounted destinations and mark the current section. Support keyboard navigation and maintain focus at the destination. Keep controls clear of audio, safe areas, forms and the gallery dialog. Avoid announcing every scroll tick.

### Replay Invitation

Add an accessible candy-themed or animated envelope button labeled “Replay Invitation” alongside the closing actions. Fade out once, return to the top and restore the initial envelope, focus and opening sequence without a page reload. Stop narration, clear the per-run playback history and restore normal music gain. Retain guest information, audio preferences, loaded resources and RSVP submissions. Reopening or skipping must respect existing audio choices and allow narration to run again with a single music player. Replay must never submit, erase or repeat an RSVP.

### Configuration and quality

Keep the following settings together in a typed configuration module. Introduce each setting with the phase that uses it.

| Phase | Settings |
| --- | --- |
| 1 | `enablePersonalizedGreeting`, `maximumGuestNameLength`, `animationIntensity` |
| 2 | `enableInteractiveCandies`, `enableCandySoundEffects`, `candySoundVolume`, `particleCount` |
| 3 | `enableLoadingScreen`, `loadingTimeout` in milliseconds |
| 4 | `enableScrollProgress`, `enableSectionNavigation` |
| 5 | `enableReplayInvitation` |

Allow each feature to be switched independently. Navigation can show markers without the track, and the track can show progress without markers. The sound switch never changes music or narration. Clamp numeric limits and make reduced motion override animation intensity.

Reuse React, TypeScript, CSS and Framer Motion. Prefer transform and opacity, reserve layout space, pause continuous effects offscreen and in hidden tabs, and remove nonessential motion for reduced-motion users. Clear listeners, observers, timers, animation frames, particles and audio resources on cancellation and unmount. Preserve the accessibility and performance targets in §§9–11. Cover low-end Android, iOS Safari, Android Chrome and common in-app browsers.
