# Updating the invitation

## Where to edit

Use [the example environment file](../.env.example) as the template for an ignored local `.env`. Update the corresponding public values in [render.yaml](../render.yaml) for Blueprint deployments. For a manually managed service, change its Render environment too. Restart Vite locally and rebuild after every change. Verify the preview before sharing. All `VITE_` values are public.

[The event configuration](../src/config/event.ts) contains the celebrant, title, messages, signature, media paths, volume and feature flags. Keep the page title and description in [index.html](../index.html) and the Open Graph text in [vite.config.ts](../vite.config.ts) consistent with any copy edits. Review tests that assert approved text or specific dates when those details change.

## Personalized greetings

Append `?guest=Enaya%20Family` to the invitation URL to greet the Enaya Family. For two guests, use `?guest=John%20and%20Mary`. Encode a literal ampersand as `%26` and a plus sign as `%2B`. The envelope and welcome section read the first `guest` value on page load. A missing or blank name keeps the original messages.

[Interaction settings](../src/config/interaction.ts) control personalization. Set `enablePersonalizedGreeting` to `false` to use generic greetings and sharing. The default `maximumGuestNameLength` is 48, capped at 100. Modern browsers count grapheme clusters. Older browsers fall back to Unicode code points. Set `animationIntensity` from 0 to 1 to adjust the greeting entrance. Zero or the browser’s reduced-motion setting disables the effect.

Share Invitation includes the displayed name in the link and drops unrelated query parameters. Anyone with the URL can see or change the name, including people receiving a forwarded link. Use the base URL for a generic invitation. Avoid sensitive details in URLs. The name has no effect on RSVP, access or identity.

## Opening screen

[Interaction settings](../src/config/interaction.ts) enable the Candyland loading screen by default. Set `enableLoadingScreen` to `false` to show the envelope immediately and bypass the opening preload tasks. Set `loadingTimeout` in milliseconds to change the maximum wait. The default is 4000 ms. Cached assets can finish sooner.

The progress bar counts settled tasks, including failed requests. It tracks the background, eight decorations, the browser-selected hero portrait, the opening narration clip and two font faces where the Font Loading API is available. A timeout opens the envelope with the assets available so far. The loader does not wait for gallery images, maps, later narration or the candy sound. Music and narration playback require a guest gesture.

If you change the opening artwork, update `openingArt` in [useEssentialAssets.ts](../src/hooks/useEssentialAssets.ts). Keep `heroPhoto` and `heroSizes` in [assets.ts](../src/config/assets.ts) aligned with the hero layout. The loader and hero share the same responsive image settings.

## Candy interactions

Guests can tap, click or use Enter or Space on a candy. The **Candy sounds** toggle appears under Skip animation and below the invitation message. Its pressed state means sound is enabled. The preference is saved locally when storage is available and remains independent of music and narration.

Adjust [interaction.ts](../src/config/interaction.ts) to change the defaults.

| Setting | Default | Behavior |
| --- | --- | --- |
| `enableInteractiveCandies` | `true` | Disable to keep the original passive decorations and hide the sound toggle. |
| `enableCandySoundEffects` | `true` | Disable for silent interactions with no sound request or toggle. |
| `candySoundVolume` | `0.3` | Effect gain ranges from 0 to 1. |
| `particleCount` | `8` | One burst at a time with up to 16 particles. |
| `animationIntensity` | `1` | Controls greeting and candy movement. Zero or reduced motion gives still sparkle feedback. |

The shared Web Audio player preloads `public/audio/candy-pop.mp3` and skips its first 145 ms of silence. Recheck this offset in [useCandySound.ts](../src/hooks/useCandySound.ts) if replacing the recording. Activations within 180 ms update the visual effect without another sound. If the pop is unavailable or still decoding, the visuals work immediately and no delayed pop is queued.

## Schedule and directions

| Setting | Meaning |
| --- | --- |
| `VITE_EVENT_DATE`, `VITE_EVENT_TIMEZONE` | Use YYYY-MM-DD and Asia/Manila. Current date is January 23, 2027. Calendar and deadline handling assume Manila. |
| `VITE_EVENT_START_TIME`, `VITE_EVENT_END_TIME` | Use 24-hour HH:mm. Start drives the countdown. Leave an unknown end blank. A valid end must follow the start and be at or after both gathering starts to enable the thank-you state. |
| `VITE_CEREMONY_TIME`, `VITE_RECEPTION_TIME` | Each card has its own calendar start. Both currently start at 10:00. A name and valid start are needed for a download. |
| `VITE_CEREMONY_END_TIME`, `VITE_RECEPTION_END_TIME` | Both are blank for start-only reminders. Enter only a later time on the same date. Invalid ends suppress downloads. |
| `VITE_CHURCH_NAME`, `VITE_CHURCH_ADDRESS` | Ceremony venue and optional street address, including when held at a resort. |
| `VITE_RECEPTION_VENUE`, `VITE_RECEPTION_ADDRESS`, `VITE_DRESS_CODE` | Reception venue, optional street address and suggested colors. |

For each of `VITE_CEREMONY_` and `VITE_RECEPTION_`, set `LOCATION_ENABLED=false` until the destination is verified. Set `MAPS_URL` to a Google Maps share link and `EMBED_URL` to the HTTPS iframe source only. The example reuses `SAVED_MAPS_URL` and `SAVED_EMBED_URL` for the same resort. Enter fully expanded links on Render. Enable the location and set `VITE_MAPS_ENABLED=true` for embeds. Turning embeds off leaves directions available via the share link or address. When the names match and the addresses do not conflict, the invitation shows a single panel using the ceremony map and directions. Keep both map settings aligned. The reception address supplies the shared address for the combined calendar download when the ceremony address is blank. Matching times create one combined calendar entry. Different times at the same venue create two entries in one download. Different venues or conflicting addresses produce separate cards.

## RSVP

Use only the public responder URL in `VITE_RSVP_FORM_URL`. Match `VITE_RSVP_ATTENDANCE_ENTRY`, `VITE_RSVP_ADULTS_ENTRY`, `VITE_RSVP_CHILDREN_ENTRY` and `VITE_RSVP_COUNT_OPTIONS` to the hosted form. The current choices are 0–3 per category. Larger parties can prepare a private reply.

`VITE_RSVP_DEADLINE=2027-01-10` accepts replies through January 10 in Manila. A timestamp needs an explicit offset. Blank removes the local cutoff. Configure Google Forms separately because direct links bypass local checks. Keep the linked Sheet restricted to organizers. Follow [RSVP verification](RSVP.md) after edits and exclude the documented test decline.

## Media and sharing

- Replace portraits in `public/images/` with approved, metadata-stripped 1097 × 1200 WebP files. Provide matching 384 × 420 and 768 × 840 variants under `responsive/` with `384-` and `768-` filename prefixes. Update filenames and descriptive alt text in [assets.ts](../src/config/assets.ts). Preserve the portrait order used by the invitation, seated hero and closing. Check the hero silhouette against its clip path after replacement.
- Use authorized audio at `public/audio/background-music.mp3` or change `musicPath` to the new root-relative path. Keep the open gesture and playback controls. Test on a phone with playback blocked. Remove any superseded public assets.
- Set `VITE_SITE_URL` to the final HTTPS root without credentials, query or fragment. Set `VITE_PREVIEW_IMAGE` to a registered full-size path such as `/images/aria-candyland.webp`. Without the site URL, sharing falls back to the current page and the preview image path is relative. Inspect the built HTML and verify the image is accessible without signing in.

## Photo gallery

[gallery.ts](../src/config/gallery.ts) controls the album independently of the section portraits and sharing preview. The order of `galleryImages` determines the order of the cards, thumbnails, keyboard and swipe navigation, and lightbox.

- Move a `photo(...)` entry to rearrange the album. Remove its line to hide a photo. One entry keeps enlargement and hides navigation. An empty list hides the gallery and its leading candy trail.
- Add or replace an entry using an existing source in `assets/gallery/`. For a new photo, place the approved WebP original there first. Use a unique filename with letters, numbers, hyphens or underscores.
- Supply descriptive alt text, then the width and height of the largest export in pixels. Use the original width up to 1600 px and round the proportional height to the nearest pixel. The optimizer checks the dimensions after applying orientation.
- The optional fifth argument lists smaller widths in ascending order. The defaults are `[384, 768]`. The first available size supplies the thumbnail. The card and lightbox choose among all sizes.

For example, this entry exports a 1600 × 1200 photo and two smaller variants.

```ts
photo('aria-month-05.webp', 'Aria at five months in a blue and yellow crocheted dress', 1600, 1200)
```

Starting `npm run dev` or `npm run build` runs [the Sharp optimizer](../scripts/optimize-gallery.ts). It writes metadata-stripped WebPs to `public/images/gallery/` and `public/images/gallery/responsive/`. Run `npm run gallery:optimize` when adding files during a running session, or append ` -- --force` to regenerate every configured export. Commit the source, configuration and generated files together.

Removing an entry hides it from the album. Vite still publishes files left in `public/`, so remove superseded exports before deployment if they should no longer be accessible by URL. Keep original photos in a private repository.
