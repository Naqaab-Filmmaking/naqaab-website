# Accessibility report — WCAG 2.2 AA target

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md). Raw axe artifacts were refreshed by that recheck.

Automated axe scans used `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa`. Raw node selectors and failure summaries: [public scans](evidence/axe-public.json) and [authenticated scans](evidence/axe-members.json). Lighthouse accessibility scores for four production pages are in [performance report](PERFORMANCE-REPORT.md). **Neither tool proves WCAG compliance.**

Coverage was 13 public route requests and 10 member/Studio route requests. Studio editor URLs resolved to the sign-in gate, and only one film detail URL was scanned by axe; the other 57 film detail URLs were checked for rendering but not individually scanned for content-specific accessibility issues.

| ID | Route/component | Severity | Criterion | Evidence and impact | Recommendation |
| --- | --- | --- | --- | --- | --- |
| A-01 | Many public pages and Members/Profile/Welcome; logo and event/film links | HIGH | 2.5.3 Label in Name | Axe `label-content-name-mismatch`; Home has 14 affected nodes, Events 6, most other pages 2–4. Speech-input users may not activate controls by their visible words. | Include visible label text in accessible name; remove conflicting `aria-label` where redundant. Verify final name in browser accessibility tree. |
| A-02 | `/`, `/events`, `/picks`; small text and tinted surfaces | HIGH | 1.4.3 Contrast (Minimum) | Axe `color-contrast`: 7 Home nodes, 1 Events node, 2 Picks nodes. Text can be unreadable for low-vision users. | Adjust existing design tokens for those exact combinations; preserve palette and verify AA ratios. |
| A-03 | `/`; hero carousel slide dots | MEDIUM | 2.5.8 Target Size (Minimum) | Axe `target-size`, 4 controls. Small dots are difficult for touch and motor users. | Enlarge hit boxes to at least 24×24 CSS px while keeping visual dots small. |
| A-04 | `/p/not-a-page` | LOW | 2.4.2 Page Titled | Axe `document-title` on this 404 route; users cannot identify the tab. | Provide a descriptive title for custom-page not-found state. |
| A-05 | `/events` | MEDIUM | 1.3.1 Info and Relationships | Production Lighthouse flags `heading-order`. A skipped level may weaken navigation by headings. | Inspect the rendered heading tree and use sequential levels without changing typography. |
| A-06 | `/`, `/movies`, `/events`, `/join` | MEDIUM | 4.1.2 Name, Role, Value | Lighthouse flags `link-name` in some animated states, while axe's route sweep did not. | Reproduce in a settled production DOM; check icon-only links and carousel transitions. Treat as provisional until selector is confirmed. |

## Keyboard and motion checks

Tab reached the Home announcement link; Shift+Tab was exercised. The recruitment registration dialog opened and Escape closed it. Reduced motion was recognized by `matchMedia`, but the browser logged hydration mismatches in Home/Join (F-03). The 720px-wide reflow proxy for 200% zoom found no document overflow on Join. The test did **not** complete a full tab-order traversal, focus-trap proof for every dialog, or screen reader session.

## Manual assistive-technology follow-up

Use NVDA/Firefox and VoiceOver/Safari to review heading order, film cards, carousel state announcements, form errors, radio groups, and member modal focus return. Check 200% actual browser zoom and 400% reflow on a real browser, not only a narrowed viewport. Verify that meaning remains when images fail and that colour is never the sole cue. Audit all dialogs for focus containment and return; source documentation already notes this as a known gap.
