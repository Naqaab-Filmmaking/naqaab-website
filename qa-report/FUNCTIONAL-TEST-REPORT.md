# Functional test report

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md). Generated Playwright artifacts were refreshed by that recheck.

## Environment and cases

Playwright Chromium used `http://127.0.0.1:3217`, launched automatically by [playwright.config.ts](../playwright.config.ts) via `npm run dev:test`. This clears Supabase credentials. Tests are in [audit.spec.ts](../tests/e2e/audit.spec.ts). The JSON and HTML results are [playwright-results.json](playwright-results.json) and [playwright-report/index.html](playwright-report/index.html).

**Final run: 20 passed, 0 failed, 0 skipped, 0 flaky.** The suite completed in 16.1 minutes on this machine. Assertions cover route availability and selected interactions; a passing case does not mean every control on that page was exercised.

| Case | Coverage | Result |
| --- | --- | --- |
| Public route sweep | Home, Movies, film detail, Events, three event details, Join, Login, Watchlist, Picks, missing custom page, generic 404 | Passed; expected 404s observed |
| Film catalogue | All 58 source film slugs in one route sweep | See final JSON report |
| Member access | Guest redirect, demo login, Members, Profile, Welcome, Account, Studio gate | Passed; Account redirects to Profile for a demo member |
| Populated directory | 175-member local fixture at mobile and desktop; time until tiles appear | Passed; 1.74s mobile and 1.17s desktop in the final development run ([raw timings](evidence/member-load.json)) |
| Navigation/discovery | Home links to films, events, join, login | Passed |
| Film search | Query URL, matching result, empty state, and reset | Passed |
| Carousel and gallery | Slide selection, photo dialog, ArrowRight, Escape | Passed |
| Event filters | Desktop category selection/reset; mobile filter sheet open/close | Passed |
| Member portrait | Open modal, Escape, focus return to tile | Passed |
| Safe form controls | Join controls; recruitment dialog opens and Escape closes it | Passed; field validation and submission were not exercised |
| Responsive | 375×812, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080 | Passed route/status/overflow assertions |
| Accessibility | Axe on 13 public and 10 protected route requests | Scans completed; violations listed separately |
| Keyboard/reduced motion | Tab, Shift+Tab, reduced motion, 720px reflow proxy for 200% zoom | Passed basic assertions; hydration warning observed |
| Screenshot capture | Public routes at 375 and 1440; protected samples at both | Captured; scroll reveals sections |

The Studio pages `/studio/list`, `/studio/edit`, `/studio/history`, and `/studio/people` redirected to `/studio/sign-in`. Their editing controls were **not tested**. No valid public form submission, email delivery, photo upload, member password change, or external-site click was performed.

The film sweep verifies that every source slug returns a rendered 200 detail page. Axe scanned one representative film detail page, not all 58 content variants; that coverage gap matters for content-specific image descriptions and contrast.

## Reproducible findings

### F-01 — Waitlist server accepts invalid values (HIGH; source confirmed)

- **Route/component:** `/join`, `/api/waitlist`; `src/lib/waitlist.ts:36-51`.
- **Evidence:** `validateWaitlist` constructs an empty `errors` object and returns success without adding any validation errors. This was inspected in source; a live invalid submission was intentionally avoided.
- **Principle/impact:** Nielsen error prevention; invalid contact and consent data can be stored.
- **Fix:** Decide field rules, validate email/name/consent and allowed values server-side, then test 422 responses in a disposable local store.

### F-02 — Registration ownership is unverified (HIGH; source/documented)

- **Route/component:** `/events/[slug]`, `/api/register`; `src/lib/registrations.ts:75-94`.
- **Evidence:** A lookup by event and email returns the previous code, then an upsert overwrites details. [README Part 6](../README.md) documents the risk. We did not exploit another person's registration.
- **Principle/impact:** Error prevention and privacy; knowledge of an email is enough to retrieve a ticket code or replace details.
- **Fix:** Verify email ownership or use a separate private claim token before exposing/updating an existing ticket.

### F-03 — Reduced-motion hydration mismatch (MEDIUM; browser observed)

- **Route/component:** Home hero and Join reveal blocks.
- **Evidence:** During the reduced-motion Playwright case, the Next.js server logged React hydration mismatches involving `HeroCarousel` and `Reveal` initial styles/video. Reproduce with browser reduced-motion enabled and reload `/` or `/join`.
- **Principle/impact:** Consistency and predictable rendering; may cause visual flashes and extra work during hydration.
- **Fix:** Make first server and client render agree; apply motion preference after hydration or use matching initial markup.

### F-04 — External poster reliability in audit environment (ENVIRONMENT; not classified as site defect)

- **Route/component:** Film thumbnails sourced from `i.ytimg.com`.
- **Evidence:** The first browser run logged upstream image timeouts. Later browser tests mocked those requests. Local artwork remained real.
- **Next step:** Recheck image fallbacks on a normal network and provide local fallback art for failed remote thumbnails if the problem reproduces.

## No-failure observations

The public route sweep recorded zero browser `pageerror` events and zero `requestfailed` events with the remote-thumbnail substitution in place; see [public-routes.json](evidence/public-routes.json). The test also found no empty or `#` href among rendered links on those pages. This does not prove every external destination is reachable. A source film can still be missing a YouTube link without its route being broken.
