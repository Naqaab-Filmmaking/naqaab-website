## What and why

<!-- One or two sentences. Link the issue: "Closes #12". -->

## How to check it

<!-- Steps a reviewer can follow, e.g. "Open /events, register for Recruitments, see the ticket". -->

## Screenshots

<!-- Required for any visual change: phone (375px) and desktop (1440px). Before/after if it changes something existing. -->

## Checklist

- [ ] `npm run check` passes locally (lint + types) and `npm run build` succeeds
- [ ] `npm run test:e2e` passes if a page, form or sign-in changed
- [ ] **Built into the Studio too**, or listed under "What needs the dev team" in STUDIO.md
- [ ] Works at 375, 768, 1024 and 1440px wide with no sideways scroll
- [ ] Text contrast follows the rules in BUILDSHEET.md (no gold/red text on cream, no `ink-500` text on dark)
- [ ] Motion respects `prefers-reduced-motion`
- [ ] No runtime data (`cookies()`, `new Date()`, `Date.now()`) outside a `<Suspense>` boundary
- [ ] Content changes go through `src/lib/cms.ts` (never import data arrays from `@/content/*` in pages)
- [ ] Added a line to `BUILDSHEET.md` → Change log (and Notion Changelog for user-visible changes)
- [ ] No secrets, `.env*` files or personal data committed
