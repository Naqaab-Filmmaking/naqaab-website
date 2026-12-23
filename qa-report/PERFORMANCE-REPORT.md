# Performance report

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md). The original Lighthouse JSON files below are retained for comparison.

Lighthouse 13.7 ran on a **production Next.js build** at local port 3218, with its default mobile lab profile and no live Supabase connection. Raw JSON: [Home](lighthouse-home.json), [Movies](lighthouse-movies.json), [Events](lighthouse-events.json), [Join](lighthouse-join.json). Scores are lab results on this machine, not real-user Core Web Vitals.

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 41 | 90 | 100 | 100 | 1.5s | 7.0s | 21.62s | 0 |
| Movies | 55 | 96 | 100 | 100 | 1.3s | 4.0s | 19.43s | 0 |
| Events | 62 | 95 | 100 | 100 | 1.1s | 3.2s | 17.98s | 0 |
| Join | 52 | 97 | 100 | 100 | 1.1s | 4.7s | 45.59s | 0 |

Home was run twice after the screenshot work stopped; scores were 40 and 41, confirming the low range in this local setup. The unusually large TBT and main-thread work require a trace/profile before attributing cost to any one animation. Lighthouse recorded 20 long tasks on Home, 33.4s main-thread work, and about 2.3 MiB transferred. Its Home image-delivery estimate was about 590 KiB and unused JS estimate about 48 KiB. Next.js also logged above-fold poster/image warnings while browsing; inspect image priority after profiling.

## Prioritised performance findings

### P-01 — Long main-thread blocking (HIGH)

- **Routes/component:** Home, Movies, Events, Join; shared client rendering and animation work.
- **Evidence:** TBT 17.98–45.59s and time to interactive 28.3–66.8s in raw Lighthouse JSON. Local CPU contention may inflate absolute numbers, but all four runs show the same pattern.
- **Why:** Input response can be delayed on midrange phones.
- **Fix:** Record Chrome Performance traces for cold and warm loads; find long-task stacks, then pause off-screen animation loops and reduce unnecessary hydration. Re-run Lighthouse and compare TBT/LCP.

### P-02 — Heavy first-view media (MEDIUM)

- **Routes/component:** Home hero and film artwork.
- **Evidence:** Home transfers a 614 KiB hero JPEG and 613 KiB WebM; Lighthouse image-delivery insight estimates about 590 KiB savings.
- **Why:** Slows mobile first paint and competes with interactive JS.
- **Fix:** Measure the actual displayed sizes and encode responsive images/video poster; retain the visual treatment.

### P-03 — Image priority and external thumbnails (MEDIUM)

- **Routes/component:** film and event art.
- **Evidence:** Next.js logged LCP image warnings for posters/photos during browser runs; external `i.ytimg.com` requests timed out on the audit network.
- **Why:** Delays or blanks artwork when upstream requests fail.
- **Fix:** Set eager loading only for true above-fold LCP candidates and provide a graceful local fallback for remote poster failures.

The performance scores should be repeated in CI or a stable lab environment before using them as a release gate. The production audit intentionally had no member data; member-directory load time was not measured by Lighthouse. Playwright separately recorded time until tiles appeared for the local 175-member fixture at mobile and desktop widths ([member-load.json](evidence/member-load.json)). These development-server timings include compilation and are not production benchmarks.
