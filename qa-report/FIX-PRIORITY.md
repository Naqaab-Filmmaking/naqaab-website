# Prioritised remediation roadmap

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md).

This is a triage plan, not authorization to change the site. Severity refers to user impact and likelihood; confidence states whether the issue was observed in a browser, found by automated scanning, or confirmed from source/docs. Each issue links to detailed evidence in the other reports.

## Before launch / before paid events

1. **F-01 — Validate the waitlist on the server (HIGH).** Route `/join` and `/api/waitlist`; `src/lib/waitlist.ts`. Source confirms an always-empty error map; see [functional report](FUNCTIONAL-TEST-REPORT.md#f-01--waitlist-server-accepts-invalid-values-high-source-confirmed). Violates Nielsen error prevention; bad contact and consent data can be saved. Define rules, return field errors, and add a disposable-store API test.
2. **F-02 — Verify registration ownership (HIGH).** Route `/events/[slug]`, `/api/register`; `src/lib/registrations.ts`. Source and README confirm re-registration by email preserves and reveals the existing ticket code; see [functional report](FUNCTIONAL-TEST-REPORT.md#f-02--registration-ownership-is-unverified-high-sourcedocumented). Privacy and error-prevention risk. Add an email verification or private claim flow before showing/updating a ticket, especially for paid events.
3. **P-01 — Profile and reduce mobile blocking (HIGH).** Routes `/`, `/movies`, `/events`, `/join`; client rendering/animation. Lighthouse TBT 17.98–45.59 s; see [performance report](PERFORMANCE-REPORT.md#p-01--long-main-thread-blocking-high). Affects input responsiveness. Capture traces, identify exact stacks, and retest on stable hardware before choosing a minimal fix.
4. **A-01 — Align visible and accessible names (HIGH).** Shared logo, event/film links and member pages; axe selectors in [raw scans](evidence/axe-public.json). WCAG 2.5.3; voice-control users may be unable to invoke visible labels. Correct `aria-label` or remove redundant labels and rerun axe.
5. **A-02 — Fix text contrast where flagged (HIGH).** Home, Events and Picks; axe reports 7/1/2 nodes respectively. WCAG 1.4.3; see [accessibility report](ACCESSIBILITY-REPORT.md). Adjust only affected token/background combinations.

## Next focused release

6. **F-03 — Stabilize reduced-motion hydration (MEDIUM).** Home hero and Join reveal; observed React mismatch in the reduced-motion run. Consistency and robustness. Make initial markup/styles deterministic across server and client.
7. **A-03 / R-01 — Enlarge hero dot hit areas (MEDIUM).** Home hero, four axe `target-size` nodes; WCAG 2.5.8 and Fitts's Law. Keep dots visually small but increase clickable area.
8. **P-02 — Reduce first-view media weight (MEDIUM).** Home hero; 614 KiB JPEG and 613 KiB WebM in Lighthouse transfer list. Optimize formats and sizes while preserving artwork.
9. **P-03 — Check image loading and fallback (MEDIUM).** Film/event artwork; Next LCP warnings and audit-network YouTube timeouts. Give true LCP images priority and handle failed remote art.
10. **A-05 — Repair Events heading order (MEDIUM).** `/events`; Lighthouse `heading-order`, WCAG 1.3.1. Correct semantic levels without restyling.
11. **A-06 — Confirm provisional icon-link naming (MEDIUM).** Home/Movies/Events/Join; Lighthouse `link-name` differs from settled axe results. Inspect production DOM before modifying.
12. **R-03 — Show complete event titles on narrow cards (MEDIUM).** `/events` at 375px; [mobile screenshot](screenshots/mobile-375/events.png) shows substantial truncation in the two-column ticket grid. Nielsen recognition; allow a second title line while retaining the ticket proportions.

## Polish and validation

13. **A-04 — Title the custom 404 (LOW).** `/p/not-a-page`; axe `document-title`, WCAG 2.4.2. Set a descriptive not-found title.
14. **R-02 — Review generic small-control scan (LOW).** All routes; up to 11 visible elements under 24px by geometry. Confirm which are actionable before changes.
15. **Complete manual coverage.** Studio editor with authorized test credentials; real member data volume; actual browser zoom; keyboard tab order and focus traps; NVDA/VoiceOver; real phone; valid form submission in a disposable database; outbound destination checks. These are coverage gaps, not scored defects.

## Verification gates

After fixes, run `npm run check`, `npm run build`, `npx playwright test`, axe scans, and Lighthouse on the same four routes. Compare the raw JSON, inspect 375/1440 captures, and test on a real phone. Do not treat a higher Lighthouse score alone as proof that the interaction improved.
