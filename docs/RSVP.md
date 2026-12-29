# RSVP setup and verification

## Current published form

The published form requires a full name and a Yes or No answer. Yes leads to Guest Details with required adult and child dropdowns from 0 to 3 and an optional message. No skips Guest Details, including the message. Read-only prefill checks returned Yes with 2 adults and 0 children, and No with both counts zero. One authorized live decline labeled “TEST RSVP — PLEASE IGNORE — 0 guests” reached the recorded-response confirmation. Exclude it from RSVP reporting. Treat skipped counts for declines as zero.

The invitation uses `VITE_RSVP_COUNT_OPTIONS=0,1,2,3`. Yes still requires a positive combined total. Parties exceeding three adults or three children can copy a private reply and send it to the family themselves. Organizers must reconcile private replies separately. If the hosted options change, update the setting and recheck the entry IDs.

The configured `2027-01-10` deadline includes the full Manila day. The site closes at midnight on January 11. The organizer confirmed the direct-form cutoff, private Sheet permissions, guest totals and duplicate handling. Google offered another response after submission. Do not assume one response per person.

## Repeatable read-only check

Run `npm run check:rsvp` with Node 24, network access, Chromium installed for Playwright and the production RSVP environment settings. It reads the public form without submitting. Before the deadline it checks question order, required fields, routing, dropdown choices and four synthetic prefills. After the deadline it looks for the English closed-form notice. Changes in Google’s page format or language may require manual inspection. The script cannot inspect the private Sheet or verify a save.

## Organizer setup and optional changes

1. Require a guest or family name with at least one non-whitespace character. Add a required multiple-choice attendance question with exact answers Yes and No.
2. To support larger parties directly, replace the Guest Details dropdowns with required short-answer adult and child counts. Use regular expression validation matching `^[0-9]+$` on each. Require at least one guest in the instructions. Verify the combined total separately. For No, skip the count section and treat skipped counts as zero in organizer reporting. Verify actual recorded values before accepting this setup.
3. To let declining guests leave a message, move that question to a shared section before Submit and route both paths there. Set the hosted confirmation to “Thank you for responding to Aria’s invitation!” Keep response summaries hidden. Link a private Google Sheet, restrict editor access to organizers and test denial of anonymous access. Treat free text as untrusted plain text when exporting or processing responses.
4. Put the published responder URL in `VITE_RSVP_FORM_URL` in the ignored local `.env` and the deployment environment. Never include a spreadsheet link, editor link, credentials or actual responses. With a short forms.gle link guests enter their choices again on Google Forms.
5. For prefill, use the full docs.google.com/forms/d/e/.../viewform URL. Generate a prefilled link using synthetic attendance and distinct counts. Copy only the corresponding `entry.NUMBER` keys into `VITE_RSVP_ATTENDANCE_ENTRY`, `VITE_RSVP_ADULTS_ENTRY` and `VITE_RSVP_CHILDREN_ENTRY`. Use all three or leave all blank. Only attendance and counts travel in the prefill query, which may appear in browser history. Name and message stay on Google Forms.
6. Set `VITE_RSVP_DEADLINE` to a confirmed ISO timestamp with offset, for example `2027-01-15T18:00:00+08:00` for a **test** cutoff. Blank means no site cutoff. Arrange to stop accepting responses on the hosted form at the same instant. Restart Vite and rebuild after edits.

## Verification before release

Use synthetic responses only. Test a blank name, missing attendance, negative and fractional counts, zero combined attendance, adults only, children only, mixed counts and a decline after changing Yes to No. Check the hosted confirmation and compare stored answers and totals in the private Sheet. Verify that a second guest cannot see previous responses.

Check reloading, double activation, a blocked new tab, connection failure and repeated submissions. Test the direct form URL and an already-open form just before and after cutoff. Record which controls the host enforces. The invitation prevents accidental repeat opening until Review answers is chosen. It cannot confirm a save, enforce uniqueness across tabs, control edited answers or close the hosted form. Browser-side validation and the displayed total apply before handoff only.

If those gaps require a custom workflow, obtain approval before adding Apps Script. A proposal should cover restricted Sheet access, server-side field and deadline validation, duplicate request keys, abuse controls, deployment identity and permissions, cross-origin requests and readable confirmation responses, quotas, error handling and monitoring. No endpoint is included in this phase.
