# Updating the invitation

## Where to edit

Use [the example environment file](../.env.example) as the template for an ignored local `.env`. Update the corresponding public values in [render.yaml](../render.yaml) for Blueprint deployments. For a manually managed service, change its Render environment too. Restart Vite locally and rebuild after every change. Verify the preview before sharing. All `VITE_` values are public.

[The event configuration](../src/config/event.ts) contains the celebrant, title, messages, signature, media paths, volume and feature flags. Keep the page title and description in [index.html](../index.html) and the Open Graph text in [vite.config.ts](../vite.config.ts) consistent with any copy edits. Review tests that assert approved text or specific dates when those details change.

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
- Set `galleryPaths` to registered portrait paths. Test full-size viewing and fallback navigation. Disabling a feature does not remove files from the public build.
- Use authorized audio at `public/audio/background-music.mp3` or change `musicPath` to the new root-relative path. Keep the open gesture and playback controls. Test on a phone with playback blocked. Remove any superseded public assets.
- Set `VITE_SITE_URL` to the final HTTPS root without credentials, query or fragment. Set `VITE_PREVIEW_IMAGE` to a registered full-size path such as `/images/aria-candyland.webp`. Without the site URL, sharing falls back to the current page and the preview image path is relative. Inspect the built HTML and verify the image is accessible without signing in.
