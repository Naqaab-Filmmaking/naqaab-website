# UX and visual-design audit

> Historical baseline. For the current post-fix status, see [the verification recheck](RECHECK-2026-12-05.md). Screenshots were refreshed by that recheck.

This is a **heuristic review of rendered Chromium pages and simulated tasks**, not interviews, observation of real users, or evidence of conversion rates. Screenshots: [375px](screenshots/mobile-375) and [1440px](screenshots/desktop). The site uses a distinctive cinema language: mask artwork, film rails, ticket cards, restrained gold/blue accents, and purposeful motion. Keep that identity when fixing the specific issues below.

## Page-by-page assessment

| Page | What worked in the rendered UI | Friction / follow-up |
| --- | --- | --- |
| Home `/` | Strong headline and primary Watch action; events and team appear as distinct sections; side rail and mobile tabs provide alternate navigation. | Many animation-rich sections extend the page; test whether first-time users notice the team/gallery below the fold. Hero dots have small targets; some text fails contrast. |
| Movies `/movies` | Search is prominent; collections group a large archive without presenting every film at once. | Verify search relevance and empty-result language with users; remote thumbnail failure can leave blank art. |
| Film detail `/movies/[slug]` | Film, credits, and player have a predictable detail-page model. All 58 source slugs were route-tested. | Seven documented films have no video IDs; distinguish unavailable playback from broken navigation. Keyboard/player behavior needs dedicated manual check. |
| Events `/events` | Ticket metaphor makes registration state and cost recognizable; filters reduce choice load. | At 375px, two-column ticket titles truncate enough to slow recognition; heading order is flagged in Lighthouse; some event link accessible names differ from visible text. |
| Event detail `/events/[slug]` | Registration sits beside event facts on wide screens and in a fixed action bar on phones. | Registration modal was opened and closed with Escape; verify focus containment, capacity and identity handling before paid events. |
| Join `/join` | Four-step explanation sets expectations; form has visible labels and consent. | Long form and eight craft chips need real-user testing for completion burden; server validation is incomplete. |
| Login/Account/Welcome/Profile | Login labels and member flows are discoverable; demo member can reach protected pages. | Password recovery remains admin-mediated. A demo visit to Account redirected to Profile, so the real temporary-password flow was not exercised. |
| Members `/members` | Directory is access-controlled and presents the existing animated portrait concept. The local fixture contains 175 active members. | The tiny resting tiles show initials rather than full names; finding a particular person among 175 is a likely recognition burden. Validate with members before adding search or changing the animation. |
| Watchlist `/watchlist` | Familiar save-and-return model; empty state points to films. | Browser-only storage is a cross-device expectation gap; state this near the first save if user testing shows confusion. |
| Picks `/picks` | Clear coming-soon status prevents a dead-end promise. | Light paper panel contains contrast failures; check whether Join is the intended next action for signed-in members. |
| Studio gate `/studio/sign-in` | Separate password/code gate clearly indicates elevated access. | Editor pages could not be tested without a valid Studio authenticator; no usability claim is made for them. |
| Custom pages/404 | Unknown paths return a not-found view. | Custom-page 404 lacks a descriptive document title. No published custom page was available locally. |

## Simulated task walkthroughs

| Task | Observed route / approximate steps | Heuristic outcome | Requires real-user validation |
| --- | --- | --- | --- |
| Find board members | Home → Team section; signed-in users can follow View all members to `/members` | Grouping is logical, but Team sits far down Home and the side-rail icon needs recognition. | Yes: discoverability and time to find. |
| Discover an event | Home Events → `/events` → event detail, about 2–3 choices | Ticket metaphor and prominent event card aid recognition. | Yes: whether date/status copy is understood. |
| Browse films | Home Watch action → Movies → search/collection → detail, about 2–3 choices | Search-first layout follows familiar media patterns. | Yes: search terms, filter comprehension. |
| Find contact | Scroll to footer on any page, then read email | Contact is present and consistent but low in page hierarchy. | Yes: whether users try menu/About first. |
| Move between sections | Side rail on desktop, bottom tabs on mobile, header menu | Multiple routes support different habits; inspect tab labels at 200% zoom. | Yes: navigation mental model. |
| Register / enquire | Event detail opens registration dialog; Join form exposes fields and consent | Validation UI can be viewed without storing data; valid submission was intentionally not run. | Yes: form completion and ticket comprehension. |

## Principle-based review

- **Jakob's Law:** Film search/detail, tickets, and bottom navigation use recognizable patterns. The custom experience toggle needs a clear label; its accessible name is among recurring mismatch findings.
- **Hick's Law and cognitive load:** Collections and event filters progressively narrow many choices. The Join craft list is a dense decision point; test whether grouping helps.
- **Fitts's Law:** Primary CTAs are large. Hero slide controls fail the 24px axe target check.
- **Gestalt:** Cards, ticket panels, and section backgrounds group related content well. Long Home scroll can weaken the relationship between the Team heading and its carousel for a first-time visitor.
- **Nielsen 1, system status:** Coming-soon and registration states are visible. Remote image failure and slow first interaction need better feedback.
- **Nielsen 2, real-world match:** Film, ticket, and contact-sheet metaphors suit the club. Keep wording factual.
- **Nielsen 3, control/freedom:** Escape closes the registration dialog; verify all other dialogs and focus return.
- **Nielsen 4, consistency:** Reused navigation and card language are coherent, though accessible labels vary from visible labels.
- **Nielsen 5, error prevention:** Server waitlist validation and registration ownership are the clearest gaps.
- **Nielsen 6, recognition:** Visual groups and labels reduce memory demands; icon-only navigation should keep accessible names aligned.
- **Nielsen 7, efficiency:** Search and multiple navigation modes help experienced users; performance delays reduce the benefit.
- **Nielsen 8, minimalism:** Cinematic atmosphere is intentional, but motion and long pages should be tested against task speed.
- **Nielsen 9, error recovery:** Form field feedback exists in the UI; valid/invalid server outcomes need safe end-to-end tests.
- **Nielsen 10, help:** README is strong for maintainers; public password recovery and ticket help remain limited.

## Visual judgment

Typography hierarchy, large imagery, bold section contrast, and ticket cards create a memorable filmmaking identity at 375 and 1440. No broad redesign is recommended. Preserve the existing animation and member portrait interaction. Targeted changes should improve text contrast, hit areas, image fallback, and performance without flattening the visual system.
