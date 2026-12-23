# Responsive test report

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md). Screenshots and responsive measurements were refreshed by that recheck.

Playwright checked route status, document width, and visible target bounds at all six requested viewports. Raw measurements are in `evidence/responsive-*.json`. **No tested viewport or route produced document-level horizontal overflow** (threshold: 2 CSS px). A horizontal film rail may scroll internally by design.

| Viewport | Routes checked | Overflow | Maximum visible controls under 24px in one route |
| --- | ---: | --- | ---: |
| 375×812 | 13 public routes | None | 11 |
| 390×844 | 5 representative routes | None | 11 |
| 768×1024 | 5 representative routes | None | 8 |
| 1024×768 | 5 representative routes | None | 11 |
| 1440×900 | 13 public routes | None | 11 |
| 1920×1080 | 5 representative routes | None | 11 |

The tiny-target count is a broad geometry heuristic, not an automatic WCAG failure count; some controls have adequate spacing or are decorative. Axe specifically identifies four undersized hero slide controls on Home. See [accessibility report](ACCESSIBILITY-REPORT.md).

## Visual inspection

The corrected full-page captures in [screenshots/mobile-375](screenshots/mobile-375) and [screenshots/desktop](screenshots/desktop) were inspected for Home and Join. Their major sections render at both sizes, headings scale, the join form fits the mobile width, and the fixed mobile tab bar stays visible. The large blank areas in the initial screenshots were a **capture artifact** from scroll-triggered reveal animations; the capture helper now scrolls through each page before taking the final shot. The Next.js development badge is hidden only in audit captures.

Protected screenshots include Members, Profile, Welcome, and the Studio sign-in gate at 375 and 1440. The Studio editor screens are gated and therefore not captured. No physical phone or touch hardware was used. Image crops and motion smoothness require a real-device check; thumbnails from YouTube were substituted during automated screenshots because the upstream requests timed out in this environment.

## Issues

- **R-01, MEDIUM, `/`, hero slide dots:** four controls fail the axe 24px target check. This affects touch usability (Fitts's Law); enlarge the hit area around the dot without changing its visual size.
- **R-02, LOW, all routes:** some visible control bounds are below 24px in the geometry scan. Review the raw JSON to distinguish tightly packed actionable controls from harmless inline links before changing layout.
- **R-03, MEDIUM, `/events`, event cards at 375px:** the two-column tickets truncate titles such as “Naqaab Recruitm…” and “10 Day Filmm…”, visible in [the mobile Events capture](screenshots/mobile-375/events.png). Recognition suffers when the title is the main cue for choosing an event (Nielsen recognition rather than recall). Allow two title lines or reveal the full title in the card while retaining the ticket layout.
