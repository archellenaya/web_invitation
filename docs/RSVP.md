# RSVP setup and verification

## Current published form

The public responder page has a required full name, attendance with Yes, No and Maybe, two required dropdowns limited to 1–3 each, and an optional message. A read-only prefill check returned the expected attendance, adult and child values. No responses were submitted.

The invitation uses `VITE_RSVP_COUNT_OPTIONS=1,2,3` to avoid sending unsupported counts. Declines, parties with zero in either group and groups exceeding three in either category can prepare a private reply with their name, attendance, counts, total and optional message. Guests must paste and send it to the family themselves. If clipboard access fails, the site selects the preview for manual copying. The site does not transmit the draft or record it in Sheets. Organizers must reconcile direct replies separately. Remove Maybe, update the count questions and decline routing as described below, then clear this setting after verifying the new form. Recheck the entry IDs if questions are replaced.

The configured `2027-01-10` deadline includes the full Manila day. The site closes at midnight on January 11. Confirm the same cutoff on Google Forms, including direct links.

## Organizer setup

1. Create a Google Form titled “Will You Join Our Sweet Celebration?” Require a guest or family name with at least one non-whitespace character. Add a required multiple-choice attendance question with exact answers Yes and No.
2. Route Yes to required short-answer adult and child counts. Use regular expression validation matching `^[0-9]+$` on each. Require at least one guest in the instructions. Verify the combined total separately. For No, skip the count section and treat skipped counts as zero in organizer reporting. Verify actual recorded values before accepting this setup.
3. Route both paths to a shared optional message for Aria and Submit. Set the hosted confirmation to “Thank you for responding to Aria’s invitation!” Keep response summaries hidden. Link a private Google Sheet, restrict editor access to organizers and test denial of anonymous access. Treat free text as untrusted plain text when exporting or processing responses.
4. Put the published responder URL in `VITE_RSVP_FORM_URL` in the ignored local `.env` and the deployment environment. Never include a spreadsheet link, editor link, credentials or actual responses. With a short forms.gle link guests enter their choices again on Google Forms.
5. For prefill, use the full docs.google.com/forms/d/e/.../viewform URL. Generate a prefilled link using synthetic attendance and distinct counts. Copy only the corresponding `entry.NUMBER` keys into `VITE_RSVP_ATTENDANCE_ENTRY`, `VITE_RSVP_ADULTS_ENTRY` and `VITE_RSVP_CHILDREN_ENTRY`. Use all three or leave all blank. Only attendance and counts travel in the prefill query, which may appear in browser history. Name and message stay on Google Forms.
6. Set `VITE_RSVP_DEADLINE` to a confirmed ISO timestamp with offset, for example `2027-01-15T18:00:00+08:00` for a **test** cutoff. Blank means no site cutoff. Arrange to stop accepting responses on the hosted form at the same instant. Restart Vite and rebuild after edits.

## Verification before release

Use synthetic responses only. Test a blank name, missing attendance, negative and fractional counts, zero combined attendance, adults only, children only, mixed counts and a decline after changing Yes to No. Check the hosted confirmation and compare stored answers and totals in the private Sheet. Verify that a second guest cannot see previous responses.

Check reloading, double activation, a blocked new tab, connection failure and repeated submissions. Test the direct form URL and an already-open form just before and after cutoff. Record which controls the host enforces. The invitation prevents accidental repeat opening until Review answers is chosen. It cannot confirm a save, enforce uniqueness across tabs, control edited answers or close the hosted form. Browser-side validation and the displayed total apply before handoff only.

If those gaps require a custom workflow, obtain approval before adding Apps Script. A proposal should cover restricted Sheet access, server-side field and deadline validation, duplicate request keys, abuse controls, deployment identity and permissions, cross-origin requests and readable confirmation responses, quotas, error handling and monitoring. No endpoint is included in this phase.
