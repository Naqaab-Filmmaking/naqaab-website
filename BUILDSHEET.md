# Buildsheet

How the Naqaab website is built, and the history of every change. Add a line to the [change log](#change-log) with every change, newest first.

Everything else has one home:

| For | Go to |
| --- | --- |
| Running the site, editing content, settings, going live | [README](README.md) |
| What works and what is left | [README Part 6](README.md#part-6--what-works-and-what-is-left) |
| What the Studio can change, and how to build for it | [STUDIO](STUDIO.md) |
| Coding standards and reviews | [CONTRIBUTING](CONTRIBUTING.md) |
| Plans and decisions | [Notion project hub](https://app.notion.com/p/4230b0b9891f81619187c036fed021e0) |

## Architecture

- **Cache Components is on.** Each page ships a ready-made shell. Anything that reads the session or the clock sits inside `<Suspense>` and arrives afterwards.
  - Layout: `SplashProvider` → `<Suspense><Suspense fallback={<GuestChrome/>}><SessionChrome/></Suspense></Suspense>` → page → footer. The outer one is needed for pages of newly added films and events. `src/app/(site)/template.tsx` adds the page-to-page motion.
  - Home: `<Suspense fallback={<HomeView role="guest"/>}><HomeForSession/></Suspense>`
- **Content** is read through `src/lib/cms.ts`: the originals in `src/content` with the newest Studio edits on top.
- **Members, waitlist and registrations** are stored in Supabase, or in `.data` on a computer without keys.
- **The watchlist** is stored in the visitor's browser (`src/lib/watchlist.ts`).
- **Motion:** `motion` for animation and `lenis` for smooth scrolling. **Icons:** `lucide-react`. **Font:** Mona Sans.

## Routes

| Route | What |
| --- | --- |
| `/` | Home, for guests or members |
| `/movies`, `/movies/[slug]` | All films with search; one film with its player |
| `/events`, `/events/[slug]` | All events with filters; one event with registration |
| `/watchlist` | Films saved in this browser |
| `/members` | Everyone's name and role. Members only |
| `/join` | Recruitment waitlist |
| `/login`, `/account` | Sign in; replace a temporary password |
| `/welcome`, `/profile` | First-time setup; a member's own profile and account settings |
| `/picks` | NQ Picks: coming soon |
| `/p/[slug]` | Extra pages built in the Studio |
| `/studio` | Naqaab Studio. Designated developers only |
| `/api/waitlist`, `/api/register` | Save a form |
| `/api/films` | Film search for the setup. Members only |
| `/api/photo` | A member's own profile photo |

The order of the Home sections for guests and members starts in `src/lib/sections.ts` and can be changed in the Studio. The side menu reads the same list.

## Design system

- **Colours** (`globals.css`): `ink-950` to `ink-300`, `paper`, `gold`, `stage`, `ok` and `alert`. Text needs the safe versions: `gold-ink` and `alert-ink` on paper, `alert-soft` on dark. Never use `ink-500` for text on dark.
- **Layout lines:** the logo and side menu centre on x = 48px. Content starts at x = 128px (`.gutter`).
- **Sections:** `Section` and `SectionHeading` set the spacing and headings on Home.
- **Text:** `.display`, `.headline`, `.type-wide`, `.eyebrow`.
- **Touches:** `.press` on buttons, `.nudge` on arrows, `.sheen` on gold buttons, `.ticket-*` for ticket shapes.
- **Movement:** `--ease-soft` is a gentle spring for anything that moves under the cursor. `Reveal` and `Stagger` settle the same way.
- **Films:** `PosterCard` grows out of its place on hover (`FilmHover`). Sideways rows use `ScrollRow`, which adds the edge arrows.
- **Accessibility:** gold focus ring, tap targets of at least 24px, AA contrast, and no motion for people who turn it off.

## Change log

### 2026-12-06 (v1.35 — Codespaces)

- The site runs in a GitHub Codespace: `.devcontainer/devcontainer.json` sets up Node 24, runs `npm ci` and opens port 3000. Inside a Codespace, `next.config.ts` lets the dev server and the sign-in forms answer from `*.app.github.dev`. README Part 2 explains it.

### 2026-12-06 (v1.34 — documentation check)

- README: the tear-to-register ticket, the Best of Naqaab wide-picture rule, one "See all" link per Home section, `useReduceMotion`, and the browser tests (`npm run test:e2e`, `tests/e2e/`, `qa-report/`) with their two common errors. The launch list now starts with the web lead accepting the GitHub invitation and notes that she still needs Studio access.
- CONTRIBUTING and the pull request template ask for `npm run test:e2e` when a page, form or sign-in changes.

### 2026-12-05 (v1.33 — tear the event ticket itself)

- **The tear moved onto the ticket.** On Home and the Events page, the featured event's stub says "Tear to register". Pull it sideways: a short pull springs back, a full one rips it along a ragged edge (the ticket keeps the matching edge) and it falls away, then the event's register window opens (`/events/<slug>#register`). A tap or Enter tears it too. On phones the stub sits under the ticket and tears along its top edge; it still pulls sideways, so scrolling over it never tears it. Events you can't register for keep a plain stub. `TearableTicket` in `events/TearStub.tsx`.
- The register window's last step is a plain **Confirm registration** button again.
- Back to a page whose ticket you tore shows it whole again.

### 2026-12-05 (v1.32 — the tear you can see)

- **The stub really tears now.** It rips along a ragged edge, and the kept half shows the matching edge, like real paper; the two edges are cut from one random tear line each time. It jolts, then flies off and drops; the ticket appears only after it has gone. Before, the ticket replaced the stub as soon as the server answered, so the tear was cut short.
- Pulling the stub past the edge of the register window no longer closes the window. The backdrop now closes it only for a click that starts and ends on the backdrop.

### 2026-12-05 (v1.31 — tear to register, one way to each page)

- **Tear the ticket to register** (moved onto the featured event ticket in v1.33). The last step of registering is a ticket: pull its gold stub off at the perforation (`events/TearStub.tsx`). A short pull springs back; a full pull tears it away and saves. If saving fails, the stub comes back and the form shows what to fix. A tap or Enter tears it too.
- **One link per Home section**, always in the section heading and always "See all …": events, films and members. Removed the extra "More events" label and "Browse every event" card, and the films row's own "See all".
- **Best of Naqaab shows wide thumbnails only:** the board's picks that have a YouTube thumbnail and no portrait poster, then the newest Naqaab Originals. A picked film comes back once its poster is replaced (`bestOfNaqaab` in `content/films.ts`).
- The film hover card grows on one soft curve with no bounce, and shrinks back faster.
- Blocks that zoom into place on Home (the featured event, the Picks card) no longer fade in too. Fading kept their text below readable contrast until it was far up the screen; this clears the last contrast failures on Home from the QA recheck.

### 2026-12-05 (v1.30 — fixes from the QA audit)

- **Waitlist checks on the server:** name, a real email, an Indian mobile number if given, college, year, at least one craft and consent. Wrong answers show under their field.
- **Ticket codes stay private.** Registering again with the same email used to show the first code and replace the details, so anyone who knew your email could take your ticket. Now the second try is refused and shows nothing.
- **Accessibility:** links and buttons are named by the words they show (logo, event tickets, board cards, the account button), the hero dots have 24px tap areas, the announcement link has a name on phones, the 404 has a page title, the featured event title is a level-2 heading, and the collective's source line has more contrast.
- **No hydration warning with reduced motion:** `useReduceMotion` (`src/lib/useReduceMotion.ts`) replaces motion's hook, which read the setting during the first render.
- Phones skip the hero's 600 KB video and its poster, and computers without a graphics card skip the starfield, which froze the page there.
- Event ticket titles get the full card width on phones, up to three lines.

### 2026-12-05 (v1.29 — member contact-sheet stamps)

- Kept the members grid's cursor lens and gave its small resting portraits numbered, perforated film-stamp frames that recede as a portrait grows.

### 2026-12-05 (v1.28 — leaving a page, and smoother movement)

- **Films stop when you leave their page.** Next keeps the last pages alive but hidden, so the player kept playing after Back, and `#play` in the address started it again. Film hover cards, the gallery viewer, the register sheet, event filters, member portraits and the hero's pause now reset too (`lib/usePageState.ts`).
- The page behind a pop-up stays still and doesn't shift sideways (`useScrollLock`). A page opened mid-scroll starts at the top. Back closes the account menu and the Picks message. The Explore Movies button works from a film's page.
- **Less work for the browser:** pages and section headings no longer blur in, and the starfield draws half as often while nothing moves.
- YouTube thumbnails try again when they time out, instead of leaving an empty tile.

### 2026-12-05 (v1.27 — wide film tiles)

- Film tiles are wide (16:9) thumbnails, like Prime Video's rows: in rows, search results, the watchlist, the profile and event pages. The YouTube thumbnail fills the tile.
- A film with a portrait poster shows it whole beside its title, over a blurred copy. A film with neither gets a title tile.
- Hover: the tile grows into one card, the thumbnail melting into the details: title, collection, Play (View film without a video), more info, watchlist, type, year, length, language, genres, director and brief. A detail the film doesn't have is left out.

### 2026-12-05 (v1.26 — the film archive)

- **57 films**, 50 of them playable: the 49 other uploads from the video library workbook join the originals (`src/content/archive.ts`), and Mannpasand got its video, date and length. Stories and credits are as the uploads give them, lightly trimmed. View counts and other performance figures are left out.
- Collections: Naqaab Originals, 10DFC 2026, 10DFC 2021, Naqaab Debuts, 50 Hour Films, Music Videos, Specials & Documentaries. Best of Naqaab and Latest are unchanged.
- Film pages show the type and release date; the Studio's film form has both.

### 2026-12-05 (v1.25 — members grid)

- **Members page:** everyone is a small tile that grows near the cursor and shrinks back when it leaves. On phones the ones mid-screen grow. Click one for the portrait, name and role. The page is titled Naqaab Family; its search and filters are gone.
- Photos come from members' own profiles, else from the board's portraits in the Studio. People without one get their initials. The profile page says that members see the photo.
- **Background, whole public site:** a moving starfield (`Galaxy`, from React Bits) fixed behind every page. Dark Home sections show it, alternate ones faintly; the cream Picks section and the hero stay solid. Not on sign-in, setup or password pages (they have the poster wall) or in the Studio. It is faint and slow with darkened edges; scrolling flies through it (down goes in, up comes back, a fast scroll draws short streaks). Still for visitors who prefer reduced motion. Settings: `src/components/galaxy/StarField.tsx`.

### 2026-12-05 (v1.24 — profile menu size, faster profile)

- The profile menu is smaller, sized to its links.
- The profile page shows its banner and an outline at once. Before, it stayed black until the database answered.
- Phones: labels on the featured event are readable on bright photos, the film search hint fits, and the Register bar sits flush on the menu.

### 2026-12-04 (v1.23 — account menu, profile banner)

- **Profile picture in the top bar** opens a menu for members too: Profile, Watchlist, Members and Log out. The watchlist's bookmark icon is gone from the top bar; the menu has it.
- **Profile** has a banner at the top, a wall of our film posters. Change it in the Studio under **Club details**.

### 2026-12-04 (v1.22 — Naqaab Studio)

- **Our own Studio** replaces Sanity, which was never connected. Designated developers click things on the page to edit them, or use forms. [STUDIO.md](STUDIO.md) lists what it can change and what needs code.
- **Sign-in** takes the website account, a separate password and a code from an authenticator app. `npm run studio` decides who has access.
- **Permanent log:** every edit and sign-in is a row in `studio_log`, which the database refuses to change or delete. The site's content is the newest rows on top of `src/content`.
- **New rule:** every feature gets its Studio part in the same pull request. `npm run check` fails on fixed words outside `<T>`.
- **Also new:** extra pages built from blocks, editable colours and Home order, and members' profile photos.
- **Fixed:** film and event pages failed on the live build after their content changed, because the menus read the address outside `<Suspense>`.
- **Try it safely** with `npm run dev:test`, which never touches the live data.

### 2026-12-04 (v1.21 — size limits)

- **Forms:** 150 characters an answer and 10,000 for a whole form, set in `src/lib/limits.ts`. Use `text()` and `readForm()` for anything new that people can send.
- **Database:** no row over 16 KB, at most 5,000 waitlist entries and 10,000 registrations (`cap_table` in `supabase/schema.sql`). At its fullest this uses under half of the free space.
- **Photos:** nothing can be uploaded yet. The Studio plan sets the limits for when it can.

### 2026-12-04 (v1.20 — profile redesign)

- **First login** ends on Home. Editing a profile returns to it.
- **Profile** (`/profile`): a backdrop made from the member's five films, a tagline, their top five, the club films they are credited on, their watchlist and the cinemas they watch.
- **Account settings** (change password, log out) now live on the profile. `/account` only replaces a temporary password. The avatar opens the profile directly.
- **Filmography** matches full names in the film credits, so a credit must be spelled like the member's record.

### 2026-12-04 (v1.19 — login wall, first-time setup, profiles)

- **Login:** a drifting wall of our posters and photos (`DriftWall`, adapted from React Bits) behind a pane of glass. The password page and setup use it too (`WallStage`).
- **First-time setup** (`/welcome`): members check their details, choose where they belong in cinema and pick five favourite films. It opens after sign-in until it is done, and can be put off.
- **Profile** (`/profile`): staged as the opening of a film, with a clapperboard of their details, their top five and their home cinema.
- **Film search** uses TMDB when `TMDB_TOKEN` is set, otherwise Wikidata. Both run on our server, because some Indian networks block TMDB.
- **New table** `member_profiles`, created in Supabase on 4 December.

### 2026-12-04 (v1.18 — softer movement, film-strip menu)

- **Film hover:** the poster itself grows from its place in the row, shows Play, + and the brief over its lower part, and shrinks back when the cursor leaves.
- **Whole site:** buttons lift to meet the cursor and spring back, arrows and tickets move with the same soft spring, and sections settle as they appear. Saving a film sends out a few gold sparks. People who turn motion off see none of this.
- **Side menu:** a strip of film with one frame per section. Its holes run as the page scrolls, the gold circle stretches as it travels, and the new icon gives a small wiggle.

### 2026-12-04 (v1.17 — film hover card, edge arrows, clean-up)

- **Film hover card:** resting the cursor on a poster pops it into a card with Play, a watchlist button and a short brief. Films without a synopsis state who made them, from the credits. Touch goes straight to the film page.
- **Edge arrows:** the Home banner and every film row show an arrow only when the cursor is at that edge. They replace the banner's two corner buttons. Both glide sideways with the same motion (`GLIDE` in `EdgeArrow.tsx`).
- **Side menu:** the gold circle slides inside the bar instead of sticking out of it.
- **Board cards:** one person glides to the centre and rests before the next follows. The speeds are at the top of `BoardCarousel.tsx`.
- **Watchlist works:** + saves a film in this browser, signed in or not. `/watchlist` shows everything saved. It opens from the bookmark or the profile menu. The banner shows + on film slides only.
- **Clean-up:** removed two unused images and unused event data. Each fact in the docs now has one home.


### 2026-12-04 (v1.16 — new side rail)

- **New look:** a dark rail with the current item on a gold disc, in a bite cut from its edge. The shape is a calculated path, which replaces the blur filter.
- **Motion:** on Home the disc glides with the scroll and settles on an icon when scrolling stops. On Movies, Events and Members it moves to the matching item; on other pages it closes.

### 2026-12-04 (v1.15 — board carousel)

- **Team section on Home:** the board is a looping deck of cards (`BoardCarousel`), styled after ThreeUI's Character Filmstrip (MIT). It turns slowly by itself and the cursor steers it; click, arrow keys or a sideways swipe picks a card. Vertical scrolling always moves the page. The members page stays a list.
- **CSS modules don't work here:** `next.config.ts` sends every `.css` file through Tailwind's loader, which drops the class names. Use a plain stylesheet with prefixed names.

### 2026-12-03 (v1.14 — overlaps fixed, member directory)

- **Member home:** the three cards sit below the banner instead of on top of its buttons.
- **Banner:** text has its own space at every size (beside the picture from 1280px, below it on smaller screens) and words inside photos no longer show through.
- **Other overlaps:** moving craft names behind the side menu, and the footer behind the booking bar on event pages.
- **`/members`:** everyone's name and role (Board position, Mancom or Workcom) with search and filters. Opened from **View all members** in the Team section. Members only; guests are sent to login.
- **Profile menu:** shows the member's name and role.

### 2026-12-03 (v1.13 — member database)

- **Normalised tables** in `supabase/schema.sql`: `members`, `member_terms` (one row per person per academic year), `member_departments`, `member_skills`, `member_accounts`. Phone and registration numbers, gender, college and year of study are left out.
- **`npm run members`** imports the club spreadsheet and issues temporary passwords, into Supabase when configured and `.data/members.json` otherwise.
- **Real member login** replaces the planned Supabase Auth: college email, temporary password, forced change on first sign-in (`/account`), lockout after five wrong tries. Test accounts still work in development only.
- **Team section** shows the full 2026–27 board.
- **Supabase keys:** uses the new `SUPABASE_SECRET_KEY` format. The old way of sending it would have been rejected.
- **Not tested:** removing a skill or department when it disappears from a later spreadsheet.
- **Supabase:** the tables are created and all 175 members are uploaded. No passwords issued yet.

### 2026-12-03 (v1.12 — handover review)

- **README rewritten** in plain language for mixed skill levels: basics, running the site, making a change, working as a team on GitHub, content, going live, developer guide, fixes.
- **Fixed:** form columns now match the database (`supabase/schema.sql` is new); registering again keeps the same ticket code in production; closing dates are enforced; the registration bot trap is actually sent; a Sanity outage is cached for minutes instead of up to 30 days; "Expired" badge contrast on event pages; messages that promised an emailed ticket.
- **Corrections to earlier entries:** the v1.10 audit re-check covered only part of the text, and its limit for bold text was too lenient. `scripts/audit-ui.js` is corrected and passes. Sanity's free plan has only Administrator and Viewer roles and public data, so the Editor and Contributor roles in section 7 need a paid plan. Vercel's free plan cannot deploy a private repo owned by an organisation.
- **Tested:** both forms against a local stand-in for Supabase, a build during a simulated Sanity outage, and the Studio up to its sign-in. Editing inside the Studio is still untested.

### 2026-12-01 (v1.11 — Naqaab Studio built, handover kit)

- **Naqaab Studio (Phase B, steps B1–B6)**:
  - Installed `sanity` 6, `next-sanity` 13, `@sanity/client` 8, `styled-components` 6.
  - Site pages moved into the `app/(site)` route group (chrome, smooth scroll, splash, page flow); the root layout is now only the document shell. `/studio` renders full-screen without the site chrome, and shows a 5-step setup guide until `NEXT_PUBLIC_SANITY_PROJECT_ID` is set.
  - Schemas in `src/sanity/schemaTypes` mirror the content types 1:1: film, event (registration block with conditional fields + extra questions), heroSlide, announcement, person, galleryImage, memberNotice, siteSettings (singleton). Desk opens on "Live now".
  - **Content layer `src/lib/cms.ts`**: `'use cache'` + `cacheLife("max")` + `cacheTag(type)` getters; GROQ projections return the existing TS shapes; nulls stripped; falls back to `src/content/*` when Sanity isn't configured or fails. All pages, `HomeView`, chrome, footer and the registration validator read through it; client sections get props.
  - Content helpers made pure (list argument, local default).
  - `/api/revalidate`: signed Sanity webhook → `revalidateTag(_type, "max")`.
  - `scripts/seed-sanity.ts` (`npm run sanity:seed`): uploads images and creates all documents with stable IDs.
  - `next.config`: `cdn.sanity.io` allowed for images.
  - Fix: Sanity UI's global reset (`@layer sui.global`) beat Tailwind utilities; `globals.css` now declares `@layer sui` first so it has the lowest priority.
- **Handover kit**: new `README.md` (links, setup, env, structure, architecture rules, Studio guide, design rules, workflow, deployment, release checks, troubleshooting, owner setup), `CONTRIBUTING.md`, `SECURITY.md`, `.env.example`, `.nvmrc` (Node 24), `.editorconfig`, `.gitattributes`, scripts `typecheck` / `check` / `sanity:seed`, `scripts/audit-ui.js`.
- **Pipeline**: `.github/workflows/ci.yml` (lint → typecheck → build on every PR and push to main), PR template with definition-of-done checklist, issue forms (bug, feature; content requests routed to the Studio), `CODEOWNERS`, Dependabot (weekly grouped npm, monthly Actions; Next/React/Sanity majors held for deliberate upgrades).
- Verified: lint/types/build clean; every route 200; registration + expired rejection work through the CMS layer; webhook refuses without a secret.


### 2026-12-01 (v1.10 — polish, audit, box-office Events, docs refresh)

- **Audit** (all 9 routes): automated WCAG contrast scan (each text colour composited over its real background through a 1px canvas, because Tailwind 4 emits `oklab()` colours) at 1440, plus overflow / off-screen / tap-target checks at 375, 768 and 1024. Fixed every failure:
  - Gold/red text on cream → new tokens `gold-ink` (Picks eyebrow, ratings, ticket labels) and `alert-ink` ("Expired" on stubs); red on dark → `alert-soft`.
  - Footer labels and copyright, credit labels, stepper labels: `ink-500` → `ink-400`.
  - Disabled "Event over" button (1.3:1) → glass button with `ink-300` text.
  - Ticket micro-labels 9–10px → 10–11px; undated tickets show a calendar + "TBA" instead of "—".
  - Hero dots: the 8px dots now sit in 24px hit areas.
  - Result: 0 contrast failures; no overflow at any width.
- **Events redesign, box office:** Home Events is a wide boarding-pass **FeaturedTicket** for the event you can act on now (art, "Registering now" pulse, facts, Register button, tear-off stub with price/date/barcode) beside a list of notched **TicketRow** strips for everything else (expired ones tagged). `/events` opens with the same featured ticket above the filterable grid. Ticket shapes moved to shared CSS classes.
- **Micro-interactions:** `.press`, `.nudge` and `.sheen` utilities on every primary button, chip and arrow link; mobile tap flash removed; cards and tickets press in on tap.
- **Copy honesty:** the ticket screen no longer promises an email (none is sent yet).
- **Docs:** sections 1–9 rewritten: what is present vs. what to build, updated architecture/routes/design rules, and a step-by-step **Studio implementation plan** (Phase B, about 5 days) using `'use cache'` + `cacheTag` and a Sanity webhook calling `revalidateTag(type, "max")`.


> v1.8 decision: NQ Picks access from the toggle is gated for guests (resistance + join dialog); the /picks teaser page itself stays reachable from Home.

### 2026-11-26 (v1.9 — side rail aligned to the site)

- **One left axis at x = 48px (desktop):** the logo mask (top bar `md:pl-[31px]`), the rail and every rail icon share the same centre line; content stays on the 128px line, and the rail's bubble ends at ~88px so there is clear air before it.
- **Rail restyled to match the dark UI:** ink-800 surface (like the top-bar pills) with a hairline edge and soft shadow drawn by `drop-shadow` on the goo layer (so the outline follows the bulge); gold bubble as the only accent; ink-400 icons; dark glass hover labels. Smaller footprint: 48px wide, 48px pitch, 38px gold disc.
- **Hero arrows moved bottom-right** next to the slide badge as round glass buttons, so the left lane belongs to the rail.
- Sections without a rail item (Picks teaser, Join) now highlight the nearest item above them instead of keeping a stale one.

### 2026-11-26 (v1.8 — liquid rail, haptic toggle, ticket cards, page flow)

- **Liquid side rail** (`shell/SideRail.tsx`): a cream pill; the active section is a gold disc inside a cream bubble that bulges out of the rail's right edge. Rail and bubble share an SVG goo filter (`#nq-goo`: blur 7 + alpha threshold), so the joint is a soft fillet. The bubble rides a spring between sections and squashes/stretches with its velocity, so it flows like liquid; off Home it is absorbed back into the rail. Hover labels spring out as pills.
- **Haptic Naqaab ⇄ NQ Picks toggle** (`shell/ExperienceToggle.tsx`, replaces the segmented control): date-pill shape with a large knob (mask logo on ink; Picks: gold knob) and a two-line label that crossfades as the knob passes. Drag or tap; keyboard Enter/Space/arrows; `role="switch"`.
  - Members: light pull, rubber-band at the ends, snaps to the nearest side and navigates.
  - Guests pushing toward Picks: heavy reverse force (`34·(1−e^(−dx/70))`, so 300px of drag moves the knob ~34px), rising vibration ticks on Android (`navigator.vibrate`), the border strains red; on release it snaps back with a hard bounce, the pill shakes, and the **"Join Naqaab to access the community"** dialog opens (`shell/JoinGateDialog.tsx`: Join Naqaab → /join, member log in → /login).
- **Event cards are cinema tickets** (`events/EventCard.tsx`): poster half + cream stub joined by a perforated line with side notches (CSS radial-gradient masks), a date block (day / month, "Soon" when undated), "Admit one", price and a barcode. Hover lifts and tilts the ticket and the stub tilts as if being torn. Expired: greyscale poster with a red rubber "EXPIRED" stamp.
- **Page flow**: `app/template.tsx` + `motion/PageFlow.tsx`: every route rises out of a soft blur (0.7s). `transitionEnd` clears transform/filter so fixed bars and sticky headers keep working. Lenis glide softened (lerp 0.075).

### 2026-11-26 (v1.7 — Mannpasand in the hero, tighter rhythm, splash into Explore)

- **Mannpasand spotlight card removed** from Our productions. Mannpasand is now **slide 2 of the hero carousel** ("Naqaab Original · Our most-watched film"), with a designed title card (`keyArt` in `slides.ts`) because the film has no poster yet. Productions = heading + Best of Naqaab row (Mannpasand first).
- **Section spacing fixed.** Measured cause: every section had 142px top + 142px bottom (≈285–400px between neighbours), headings ran to three lines, and headings only revealed when 60–80% visible, leaving empty bands while scrolling.
  - `--section-y` now `clamp(4.5rem, 2.6rem + 4.2vw, 6.5rem)` (≈102px at 1440), `--head-gap` `clamp(2rem, 1.4rem + 1.8vw, 3rem)`. Measured gap between sections: 204–228px everywhere.
  - The first section after the hero gets half the top padding (`[data-hero] + .section`), since the hero already fades into the page colour.
  - `SectionHeading`: short headline (`.headline` now `clamp(2.1rem, 1.4rem + 2.6vw, 3.6rem)`) with the explanation as a normal grey line under it; the whole block reveals together at 15% visibility. Collective reveals lowered to 25%.
  - Hero bottom fade softened so photo edges don't read as a line.
- **Splash transition into Explore** (`components/motion/Splash.tsx`): `SplashProvider` in the root layout + `SplashLink`. Clicking any "all movies" entry point (top-bar grid icon, hero "Watch our films", Productions "Explore all films", row "See all", phone Movies tab) grows a gold ring then an ink disc from the click point, pulses the mask with "EXPLORE", navigates once covered, and lifts away when `/movies` arrives (4s safety). Reduced motion, Ctrl/⌘/middle-click and new tabs behave like normal links.
- **Explore Movies redesigned, search-first** (YouTube / Netflix): sticky search pill with search button under the top bar, chips (All, Naqaab Originals, 10DFC 2026, genres), Netflix rows while browsing; typing or a chip switches to a results grid with a count, title, director, collection and year. `?q=` stays in the URL (shareable); `/` focuses search; Esc clears.

### 2026-11-26 (v1.6 — BookMyShow-style Events)

- **Browse → open → register**, modelled on the BookMyShow events tab:
  - `EventCard` (new, shared by Home, /events and "More events"): portrait poster with a **date strip** along the bottom ("Ended 5 Nov", "Sat, 5 Dec", "Dates announced soon"), then title, venue, category and price. Badges: **Registering** (green) for open events, **Expired** (red, poster greyscale) for past ones.
  - `/events`: promoted banner for open events, "Events in Manipal" heading, **filter sidebar** on desktop (Date: Upcoming / Today / This weekend / Expired; Categories; Price: Free / Paid) with Clear, and a chip row + bottom-sheet filters on phones. Card grid sorts expired events last.
  - `/events/[slug]`: title, banner, tag row (category, language, duration, eligibility), About, Highlights, Things to know, films, FAQ, "More events"; right-hand **booking card** (date, time, venue, price, Register). Phone: bottom bar above the tab bar.
  - **Register sheet in steps**: Your details (name, email, mobile) → About you (college, year, event questions such as craft, team fields for team events) → Review → **Admit One ticket** with code. Client checks per step; the server re-validates and sends people back to the step with the error.
  - **Expired**: 10DFC 2026 and its Premiere show "Event over" (disabled button), "This event is over." and a link to the films. The API refuses registrations for past events.
  - Home Events: the bento is replaced by a horizontal row of `EventCard`s.
- Content model (`events.ts`): `status: upcoming | tba | past`, `endDate`, `dateNote`, `duration`, `language`, `thingsToKnow`, `poster`, and `registration.extraFields` (custom questions). Removed `kicker`, `rules`, `contacts`, the `waitlist` registration status and the placeholder "10DFC next edition" event. **Recruitments is now an open (free) registration of interest** with a craft question.
- `src/lib/registrations.ts`: mobile number (Indian 10-digit) and college required, extra-field answers stored in `answers`, one registration per email and event; a repeat is refused without the code (v1.30).
- Fixes: the register sheet is portalled to `<body>` (the sticky aside was trapping its z-index under the top bar); the Today / This weekend filters read the clock only after a click (Cache Components prerender rule) and use local, not UTC, dates.

### 2026-11-26 (v1.5 — Apple-style section system)
- Researched apple.com/iphone at 1440px: one constant section padding (144px; 112px on small screens), 48px / 600-weight headlines with slightly tight tracking, sections separated only by alternating surfaces (#fff / #f5f5f7), and product pages using two-tone headlines (statement + grey continuation) with staggered reveals.
- New `src/components/home/Section.tsx`:
  - `Section`: one shell for every Home section; `.section` padding = `--section-y` (≈142px at 1440, 88px on phones), `.gutter` / `.gutter-left` for horizontal padding.
  - `SectionHeading`: small gold eyebrow + **two-tone headline** ("Made by Naqaab." + grey "Short films from our crews…"), lines rise and un-blur into place; `--head-gap` between heading and content everywhere.
  - `ScrollZoom`: media grows from 92% to full size and fades up as it scrolls toward the middle (spotlight, events bento, Picks visual, gallery, Join card).
- **Removed** the numbered labels and horizontal divider rules (`SectionHeader.tsx` deleted).
- Surfaces alternate automatically in `HomeView` (`base` #080706 → `alt` #131110 → …), with NQ Picks always on `paper`; the section after Picks restarts on `base`.
- New headlines: Events "Be in the room.", Gallery "A full room, every time.", Team "The people behind the mask.", Picks "Where the club argues about cinema."

### 2026-11-26 (v1.4 — Collective redesign, District-style Events)
- Removed the achievements cards (IFP / WAVES / Mannpasand) and the "Latest from 10DFC 2026" row on Home.
- **Collective redesigned** (client component): giant outlined "COLLECTIVE" word drifting on scroll, headline "Naqaab means **mask**." with word-by-word reveal, "The work is the face.", brief, a 3-photo parallax collage with the mask, a **gold stats band** with counters, and two opposing craft marquees (filled + outlined).
- **Events = browse & register**, like District / BookMyShow:
  - `/events`: location chip, featured banner, category chips with counts (All, Competitions, Screenings, Recruitment, Workshops), Upcoming / Past tabs, poster cards with date chip, category, status pill, price and action.
  - `/events/[slug]`: banner, facts (date, time, venue, who can join), About, highlights, Rules at a glance, films, FAQs, contacts, and a sticky booking panel (phone: bottom bar).
  - Register sheet: `open` → full form (name, email, mobile, college, year, team name for team events) and an **Admit One ticket** with a code; `notify` → name + email interest list; `waitlist` → /join; `closed` → watch the films.
  - API `POST /api/register` → Supabase `registrations` (unique event+email) or `.data/registrations.json` in dev. Server-side validation in `src/lib/registrations.ts`.
- Events content model (`events.ts`): category, registration status (open / notify / waitlist / closed), about, highlights, rules, poster, FAQ, contacts. Current events: 10DFC next edition (notify), Recruitments (waitlist), 10DFC 2026 Premiere (past).
- Home events bento tiles now link to each event page.

### 2026-11-26 (v1.3 — top bar refinements)
- Top bar right side, in order: **iOS-style segmented control** (Naqaab / NQ Picks: frosted track, raised thumb that springs between segments, gold thumb in Picks), **grid icon = Explore Movies** (highlighted on `/movies`), **bookmark = watchlist**, **profile avatar** (Member login / Join Naqaab for guests).
- Removed the search icon, the separate Explore Movies button and the quick-menu popover. Search still lives on the Explore Movies page.
- Fixed sideways page scroll on phones and narrow windows: the events bento grid now uses `grid-cols-1` + `min-w-0` children, and the Picks teaser clips its offset demo cards.

### 2026-11-26 (v1.2 — Prime-style top bar, hero carousel, bento events)
- **Top bar** rebuilt: logo · **Naqaab / NQ Picks toggle** (sliding pill; Picks turns gold) · **Explore Movies** button; right cluster like Prime Video: search, quick menu (grid), watchlist (bookmark), **profile avatar**. The avatar opens a menu with **Member login** and **Join Naqaab** for guests, or name / NQ Picks / Log out for members. Phone: mask + toggle + search + avatar.
- **Left rail** now holds Home sections only: Home, Our films, Collective, Events, Gallery, Team. Picks, Movies and Join moved to the top bar / profile menu.
- **Hero** is now a Prime Video–style **carousel** (`HeroCarousel.tsx`) fed by `src/content/slides.ts`: art or poster key art, eyebrow, title, meta line, status line, 2-line synopsis, Watch now + round ＋ / ⓘ, trust line, arrows, progress dots, badge chip. Auto-advances every 8 s, pauses on hover/focus, swipe and ←/→ keys, still under reduced motion. Slides can target guests, members or everyone. Old `Hero.tsx` removed.
- **Collective**: one-paragraph brief + animated **stat counters** (150+ members, 13 films in a semester, 120K+ Mannpasand views, 2,500+ Instagram, 1,200+ YouTube; source: club records 2026–27) + achievements + crafts marquee.
- **Events**: **bento grid** — 10DFC flagship (2×2), Recruitments (tall, gold), Premiere night, 10DFC 2026 awards categories, and a full-width strip of the 10DFC 2026 films.
- Dev note: after adding new Tailwind classes, restart `npm run dev` if they don't appear (stale class scan seen once with the Turbopack plugin).

### 2026-11-26
- Scaffolded `naqaab-web` (Next.js 16.4, Tailwind 4, motion, lenis, lucide-react).
- Built shell: announcement bar, sticky top bar (right-aligned utilities), left rail with scroll-tracking and progress line, phone tab bar, footer.
- Built guest home (hero with intro sting + word reveal + parallax, Our Productions with Mannpasand spotlight and rows, Collective with crafts marquee, Events with 10DFC explainer and recruitment card, NQ Picks teaser in Paper style, Gallery with lightbox, Team, Join CTA).
- Built member home (welcome hero + member strip, compact productions, no Picks section).
- Built Explore Movies, film pages with YouTube click-to-load player, Events, Join (waitlist form + `/api/waitlist`), Login (demo), Picks coming soon, 404.
- Content files created from real club data: 8 films with poster credits, events, team (partial), gallery (10DFC 2026 premiere photos), announcements.
- Media: posters, screening photos, key art, mask, intro sting transcoded to 720p (≈0.6 MB).
- Fixed Cache Components issues: session read + `connection()` before time-based logic; film page params inside Suspense.
