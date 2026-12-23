# Contributing to the Naqaab website

Thanks for helping build this. This guide is the contract for how we work so the codebase stays consistent as people come and go. Read the [README](README.md) first.

## 1. The loop

```
Backlog item / issue → branch → small commits → npm run check + build → PR (template) → CI → review → squash-merge → log it
```

- **Pick work** from the Notion [Backlog](https://app.notion.com/p/4230b0b9891f81f4b5d4e946f1a6eaae) or a GitHub issue. Assign yourself so nobody duplicates it.
- **Unsure about product behaviour?** Check the [PRD](https://app.notion.com/p/4230b0b9891f8124a8fdec3cb9b143ff) and [Decision Log](https://app.notion.com/p/4230b0b9891f81818a7afb7a5b7807c6). Still unsure → add an [Open Question](https://app.notion.com/p/4230b0b9891f8188a82dfd508a412ca5) instead of guessing.

## 2. Branches

- `main` is always deployable. Never push to it directly. GitHub does not enforce this yet (README Part 4), so it depends on all of us.
- One branch per task, from the latest `main`:

| Prefix | For |
| --- | --- |
| `feat/` | New user-facing behaviour (`feat/event-capacity`) |
| `fix/` | Bug fixes (`fix/rail-bubble-picks`) |
| `content/` | Content-model or seed changes (`content/add-workshop-fields`) |
| `chore/` | Tooling, deps, CI (`chore/bump-next`) |
| `docs/` | README, BUILDSHEET, guides |
| `refactor/` | Internal changes with no behaviour change |

Keep branches short-lived (days, not weeks). Rebase on `main` if it moves: `git fetch && git rebase origin/main`.

## 3. Commits

[Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary in the imperative`.

```
feat(events): show remaining seats on the booking card
fix(toggle): stop guests reaching /picks via keyboard arrows
content(film): add runtime and language to the schema
chore(deps): bump motion to 14.15
```

Scopes we use: `home`, `hero`, `rail`, `toggle`, `events`, `films`, `explore`, `join`, `auth`, `studio`, `cms`, `api`, `design`, `a11y`, `ci`, `deps`. Small, focused commits; the PR is squash-merged so its title becomes the final commit — write it in the same format.

## 4. Pull requests

- Fill in the template: **what and why**, **how to check**, **screenshots (375px and 1440px)** for any visual change, and the checklist.
- Keep PRs reviewable (< ~400 changed lines where possible). Split big work behind small PRs.
- CI must be green.
- Get one approval from a code owner. Reviewers: run the branch and try the change, not just read the diff.
- Resolve every review thread before merging. Squash-merge; delete the branch.

### Definition of done

- [ ] Works on phone, tablet and desktop (375 / 768 / 1024 / 1440) with no sideways scroll
- [ ] Keyboard and screen-reader friendly: real buttons/links, labels, visible focus, `aria-*` where needed
- [ ] Contrast passes (`scripts/audit-ui.js`), motion respects reduced-motion
- [ ] `npm run check` and `npm run build` pass, and `npm run test:e2e` if you changed a page, form or sign-in
- [ ] Copy is factual (no invented numbers, loglines or promises)
- [ ] `BUILDSHEET.md` change log updated; Notion Changelog row for user-visible changes; Decision Log row if you decided something

## 5. Code conventions

### Next.js and React

- **Server Components by default.** Add `"use client"` only for state, effects, event handlers or browser APIs, and keep client components as leaves.
- **Cache Components rules** (README Part 8): runtime data only inside `<Suspense>`; no `export const dynamic`.
- **Content goes through `src/lib/cms.ts`.** Never import data arrays from `@/content/*` in components or pages; import types and pure helpers only. Client components get content as props.
- Data mutations: Route Handlers (`app/api/*`) or Server Actions (`app/actions.ts`). Validate on the server; return `{ ok, errors? , message? }` with field-level errors the UI can show.
- `server-only` at the top of modules that use secrets or Node APIs.
- No secrets in `NEXT_PUBLIC_*` variables.

### TypeScript

- `strict` is on. No `any`; prefer discriminated unions (see `Registration` in `content/events.ts`).
- Types for content live next to their local data in `src/content/*`. The Studio's fields in `src/lib/studio/fields.ts` must match them.

### Styling

- Tailwind CSS 4 with the tokens in `globals.css` (`@theme`). **No hard-coded colours** in components; add a token if you need one.
- Follow the contrast rules and layout lines in the BUILDSHEET.md design system. Use `.gutter` for page padding, `<Section>` + `<SectionHeading>` for Home sections.
- Micro-interactions: `.press` on primary buttons/chips, `.nudge` on forward arrows, `.sheen` on gold CTAs. Don't invent one-off hover effects.
- Use `cn()` from `lib/cn.ts` to merge class names.

### Motion

- Use `motion/react`. Every animation must have a reduced-motion path (`useReduceMotion()` from `src/lib/useReduceMotion.ts`, which hydrates safely; not motion's `useReducedMotion`).
- Animate `transform` and `opacity`. Not `filter` on large blocks: it lags. Keep `transform` off a wrapper of fixed-position children (see `PageFlow`).
- Respect the existing rhythm: entrances ~0.6–0.9s with `[0.22, 1, 0.36, 1]`; presses ~0.08–0.2s; springs for physical things (rail, toggle).

### Files and naming

- Components: `PascalCase.tsx`, one main component per file, grouped by area (`components/events/…`).
- Helpers and modules: `camelCase.ts`. Route folders: `kebab-case`.
- Keep comments for **why**, not what. Note the PRD/version when behaviour comes from a decision (e.g. `(PRD Changes v1.6)`).

### Accessibility

- Interactive things are `<button>` or `<a>`, never clickable `<div>`s.
- Images: meaningful `alt`, or `alt=""` for decoration. Icons in buttons need `aria-label`.
- Dialogs: `role="dialog"`, `aria-modal`, Esc closes, focus stays inside.
- Tap targets ≥ 24px (44px for primary phone actions).

## 6. Every feature includes its Studio part

Anything added or changed on the site must be editable in the Studio **in the same pull request**. [STUDIO.md](STUDIO.md#for-developers-building-the-studio-part) says what to add for each case. If something truly can't be edited there, list it under [What needs the dev team](STUDIO.md#what-needs-the-dev-team). Reviewers don't approve a pull request without one or the other.

## 7. Dependencies

- Add a dependency only when it clearly beats a few lines of code; mention why in the PR.
- Dependabot opens weekly grouped minor/patch PRs; majors for Next and React are upgraded deliberately with the migration guide.
- Never commit `.env*` files (except `.env.example`), `.data/`, or credentials.

## 8. Security

See [SECURITY.md](SECURITY.md). Report vulnerabilities privately to the project lead, not in public issues.
