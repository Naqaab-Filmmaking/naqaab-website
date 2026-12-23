# Naqaab website QA audit — 5 December 2026

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md). Generated Playwright and axe artifacts in this folder were refreshed by that recheck.

## Scope and method

The audited checkout is **Next.js 16.4**, React 19.3, and App Router, rather than the React/Vite setup described in the request. Playwright launched an isolated `dev:test` server with local storage and a demo member login. Chromium browser checks covered public routes, protected-route boundaries, 58 source film detail routes, six viewport sizes, representative interactions, screenshots, and axe scans. Lighthouse ran against a separate production build without Supabase credentials. No production forms were submitted.

See [functional results](FUNCTIONAL-TEST-REPORT.md), [axe findings](ACCESSIBILITY-REPORT.md), [responsive evidence](RESPONSIVE-TEST-REPORT.md), [Lighthouse results](PERFORMANCE-REPORT.md), [UX review](UX-AUDIT.md), and [fix order](FIX-PRIORITY.md).

## Outcome

The final Playwright run passed **20/20 cases**, with zero failures, skips, or flaky cases; see [JSON results](playwright-results.json) and the [HTML report](playwright-report/index.html). An earlier, superseded run had one harness interruption while Next.js restarted after a config edit; the isolated rerun and complete final run passed. This was not an application defect. The 20 cases include 58 film URL checks, 13 public route requests, protected-route gates, focused interactions, six viewport sizes, and axe scans. The capture suite produced 34 screenshots.

The site has a coherent filmmaking identity and no document-level horizontal overflow at any tested viewport. The local fixture contains 175 active members, and a separate browser case measured the populated directory. Major risks are public-form data integrity, severe measured main-thread blocking in mobile lab runs, and repeated accessible-name and contrast defects. A reduced-motion browser run also emitted a React hydration mismatch. The Studio editor itself could not be audited beyond its sign-in boundary because it requires a separate password and authenticator code.

## Scores

These are **triage estimates**, not scientific measurements of user satisfaction or WCAG compliance. Each starts at 100; critical/high/medium/low findings reduce the relevant category by roughly 20/12/6/2 points, with scope and untested coverage considered. Performance is anchored to the four Lighthouse mobile lab scores (41, 55, 62, 52). The overall score is the rounded unweighted mean.

| Dimension | /100 | Basis |
| --- | ---: | --- |
| Functional reliability | 76 | Tested routes work; form integrity and Studio editor remain concerns |
| UX quality | 78 | Good task paths; form feedback and dense navigation need validation |
| Accessibility | 68 | Axe findings plus reduced-motion hydration warning; manual AT testing outstanding |
| Responsive design | 88 | No document overflow in six sizes; small targets remain |
| Performance | 53 | Median Lighthouse mobile performance 53.5, large blocking times |
| Visual consistency | 86 | Strong visual system; a few contrast and image-loading gaps |
| **Overall** | **75** | Rounded mean of the six estimates |

## First actions

1. Define and enforce server-side waitlist validity, including consent; add a safe validation test.
2. Verify registration ownership before showing or replacing a ticket code, and decide capacity rules before paid admission.
3. Profile the continuous animation/render work under mobile throttling; measure again after a targeted fix.
4. Repair the repeated accessible-name mismatches, contrast failures, and small hero slide controls.
5. Reproduce and fix the reduced-motion hydration mismatch in Home and Join.

## Limits

This was a simulated heuristic walkthrough, **not user research**. Axe and Lighthouse cannot establish WCAG 2.2 AA compliance. No screen reader, real phone, payment, email delivery, production Supabase, Studio editor, or valid form submission was exercised. External YouTube thumbnail requests timed out in this environment; the browser suite substituted a transparent pixel for those requests while preserving local images. Screenshot captures scroll each page to reveal scroll-triggered sections and hide the Next.js development badge.
