# Naqaab Filmmaking website

[![CI](https://github.com/Naqaab-Filmmaking/naqaab-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Naqaab-Filmmaking/naqaab-web/actions/workflows/ci.yml)

This is the code for the website of **Naqaab Filmmaking**, the film club of MIT Manipal. Visitors can watch our films, register for events, join the recruitment waitlist and read about the club. A members-only film community called **NQ Picks** comes later.

**The site is not live yet.** It runs on your own computer. The launch target is **15 December 2026**, and [Part 6](#part-6--what-works-and-what-is-left) lists what is left.

You do not need to read everything. Find your row:

| I want to… | Go to |
| --- | --- |
| Understand the words people use here | [Part 1: The basics](#part-1--the-basics) |
| See the site on my computer | [Part 2: Run the site](#part-2--run-the-site-on-your-computer) |
| Change something | [Part 3: Make a change](#part-3--make-a-change) |
| Join the team, or add someone to it | [Part 4: Working as a team on GitHub](#part-4--working-as-a-team-on-github) |
| Update films, events, banners, words or colours | [The Studio guide](STUDIO.md), or [Part 5: Update the content](#part-5--update-the-content) |
| Know what is finished | [Part 6: What works and what is left](#part-6--what-works-and-what-is-left) |
| Put the site on the internet | [Part 7: Go live](#part-7--go-live) |
| Write code | [Part 8: Developer guide](#part-8--developer-guide) |
| Fix an error | [Part 9: Problems and fixes](#part-9--problems-and-fixes) |
| Find a link or a person | [Part 10: Links and people](#part-10--links-and-people) |

---

## Part 1 · The basics

**How a change reaches the site:**

```
your computer  →  a branch  →  a pull request  →  automatic checks + a teammate's review  →  main
```

| Word | What it means here |
| --- | --- |
| **Repository (repo)** | The folder with all the code and its full history, stored on GitHub |
| **Organisation** | A shared GitHub account for the club. It owns the repo, so nothing is lost when one person leaves |
| **`main`** | The official version of the site. Nobody edits it directly |
| **Branch** | Your own copy to work in. Breaking it breaks nothing else |
| **Commit** | A saved step, with a short note saying what you did |
| **Push / pull** | Send your commits to GitHub / get everyone else's |
| **Pull request (PR)** | "Here is my change, please check it and add it to `main`" |
| **CI** | Automatic checks that run on every PR. Green tick means passed, red cross means something broke |
| **Merge** | Adding an approved PR to `main` |
| **Environment variable** | A setting or secret key kept outside the code, in a file called `.env.local` |

---

## Part 2 · Run the site on your computer

**1. Install these once** (free, default options are fine):

- [Node.js **24 LTS**](https://nodejs.org), which runs the site
- [GitHub Desktop](https://desktop.github.com), which downloads the code and sends your changes
- [Visual Studio Code](https://code.visualstudio.com), which edits the files

**2. Get the code.** The repo is private, so [get invited first](#part-4--working-as-a-team-on-github). In GitHub Desktop, sign in and choose **File → Clone repository → naqaab-web → Clone**.

**3. Open it.** In GitHub Desktop choose **Repository → Open in Visual Studio Code**. In VS Code choose **Terminal → New Terminal**.

**4. Type these two commands**, pressing Enter after each:

```
npm ci
npm run dev
```

The first downloads what the site needs. It takes a few minutes, and you only repeat it when someone changes the packages. The second starts the site.

**5. Open <http://localhost:3000>.** Leave the terminal running while you work, and press **Ctrl + C** in it to stop. Saved changes appear by themselves.

No keys or passwords are needed. Form entries are saved in a private `.data` folder on your computer.

**No Node.js on your computer, or a borrowed laptop?** Use a Codespace: a copy of the site that runs in your browser. On the repo page click **Code → Codespaces → Create codespace on main**. Wait for `npm ci` to finish in its terminal, type `npm run dev`, and the site opens in a new tab. Commit and push from its **Source Control** panel as you would in VS Code. Stop it from [your codespaces](https://github.com/codespaces) when you finish, because each account gets limited free hours a month.

**Things to try:**

| Page | What to look at |
| --- | --- |
| `/` | Home page. Pull the gold stub off the featured event ticket to tear it and register |
| `/movies` | All films, with search |
| `/events/recruitments` | Register for an event with the **Register** button and get a ticket code |
| `/join` | Recruitment waitlist |
| `/login` | Member view. Test account: `member@naqaab.demo`, password `naqaab-demo` (refused on the live site) |

---

## Part 3 · Make a change

### The easy way: GitHub Desktop

1. **Get the latest version.** Set *Current branch* to `main`, then click **Fetch origin** and **Pull origin** if it appears.
2. **Create a branch.** **Branch → New branch**. Name it after the job, such as `fix/footer-email` or `content/new-film`.
3. **Edit** in VS Code and check the result at <http://localhost:3000>.
4. **Run the checks** in the terminal: `npm run check`.
5. **Commit.** In GitHub Desktop, write a short summary such as `fix: correct the footer email`, then click **Commit**.
6. **Publish branch**, then **Create Pull Request**. Your browser opens with a form. Fill it in and add screenshots if the change is visible.
7. **Wait for the green tick**, ask a teammate to review, then click **Squash and merge**.

### Small text fix, nothing installed

On GitHub, open the file and click the **pencil**. Make the change and click **Commit changes…**. Choose **Create a new branch for this commit and start a pull request**, then **Propose changes**.

### The terminal way

```bash
git switch main && git pull
git switch -c fix/footer-email
# edit, then:
npm run check
git add -A && git commit -m "fix: correct the footer email"
git push -u origin fix/footer-email      # GitHub prints a link to open the PR
```

### Four rules

1. Never commit straight to `main`.
2. One job per pull request. Small ones get reviewed faster.
3. Never merge with a red cross.
4. Never commit passwords, keys or people's personal details.

Coding standards and the review checklist are in [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Part 4 · Working as a team on GitHub

The club's organisation is [Naqaab-Filmmaking](https://github.com/Naqaab-Filmmaking). It owns this repo. Everyone who joins the organisation can read the code; changing it needs write access.

### Who can do what

| Role | Good for | Can |
| --- | --- | --- |
| **Organisation owner** | President, tech lead (always keep at least two) | Everything, including adding people and billing |
| **Admin** on the repo | Lead developers | Change the repo's settings and access |
| **Write** on the repo | Developers and designers | Create branches, open and merge pull requests |
| **Read** on the repo | Faculty, observers | Look, download and comment |

Give people the lowest role that lets them do their job.

### If you were invited

1. Open the email from GitHub, or go to the repo link while signed in, and click **Accept**. Invitations expire after 7 days.
2. Turn on [two-factor authentication](https://github.com/settings/security).
3. Do [Part 2](#part-2--run-the-site-on-your-computer), then pick something small from [Part 6](#part-6--what-works-and-what-is-left).

### If you are an owner

- **Add a person:** [People](https://github.com/orgs/Naqaab-Filmmaking/people) → **Invite member**. For access to this repo only, use repo **Settings → Collaborators and teams**.
- **Add their username** to [`.github/CODEOWNERS`](.github/CODEOWNERS) if they should review changes.
- **Remove a person:** same screens. Then replace any shared keys they knew.

### A normal week

1. Choose a task from the [Backlog](https://app.notion.com/p/4230b0b9891f81f4b5d4e946f1a6eaae) or [Issues](https://github.com/Naqaab-Filmmaking/naqaab-web/issues) and put your name on it.
2. Open a pull request, even unfinished. Mark it **Draft** if you want early comments.
3. Review a teammate's pull request too: run their branch and try the change.
4. If you are stuck for a day, ask. If it is a product decision, add it to [Open Questions](https://app.notion.com/p/4230b0b9891f8188a82dfd508a412ca5).

**These rules depend on us.** GitHub does not enforce them on a private repo on a free plan, so it will not stop a push to `main`.

**When the board changes:** make the new leads owners first, confirm they can sign in to every service in [Part 10](#part-10--links-and-people), and only then remove the old ones.

---

## Part 5 · Update the content

### The easy way: Naqaab Studio

Designated developers can change almost everything on the site without code: click it on the page, retype it, publish. **[STUDIO.md](STUDIO.md)** explains how, what the Studio can and can't change, and how to give someone access.

### In the code

The site's original content is in plain files in `src/content`. **Once something has been edited in the Studio, the Studio's version shows** and changing the file does nothing. To change a file, edit it and follow [Part 3](#part-3--make-a-change).

| To change… | Edit |
| --- | --- |
| Films and YouTube links | `films.ts` |
| Events and registration | `events.ts` |
| Big sliding banners on Home | `slides.ts` |
| The gold bar at the top | `announcements.ts` |
| Team members | `people.ts` |
| Gallery photos | `gallery.ts` |
| Notices for members | `member.ts` |
| Club text, numbers, email, social links | `site.ts` |

Pictures go in `public/media`. In the files you write their address without `public`, such as `/media/posters/blur.jpg`.

**Example: make a film playable.** In `films.ts`, find the film and add the part of its YouTube link after `v=`:

```ts
youtubeId: "dQw4w9WgXcQ",
```

**Example: open registration for an event.** In `events.ts`:

```ts
status: "upcoming",
date: "2027-01-20",
registration: { status: "open", kind: "individual", price: "Free", closesAt: "2027-01-18" },
```

**Example: finish an event.** It then shows as Expired everywhere and stops taking registrations:

```ts
status: "past",
endDate: "2027-01-20",
registration: { status: "closed", note: "This event has ended." },
```

**Good to know:**

- `bestOf` and `latest` in `films.ts` set a film's place in those two rows. Leave them out to keep it off the row.
- **Best of Naqaab shows only wide pictures:** a picked film appears there only if it has a YouTube link and no portrait `poster`. The newest Naqaab Originals fill the rest of the row.
- A film's `synopsis` or `tagline` is the brief shown when someone hovers over its poster.
- Keep three to five banners. The first open event becomes the featured ticket on Home and `/events`. People tear its stub off to register, which opens that event's register window.
- Set `verified: true` on a number in `site.ts` only after the board has checked it.

Keep every quote mark and comma. `npm run check` tells you the line if one is missing.

### Members and passwords

Members sign in with their college email. Their details come from the club's spreadsheet, and the site keeps only what it uses: ID, name, sign-in email, committee, position, departments and film skills. Phone and registration numbers are never copied.

| Job | Command |
| --- | --- |
| Add or update everyone from the spreadsheet | `npm run members -- import "C:/folder/Naqaab Database.xlsx"` |
| Give one person a temporary password | `npm run members -- password NQ0001` |
| Give one to everyone who has no account yet | `npm run members -- password --all` |

People must choose their own password the first time they sign in. They then check their details, choose the cinema they belong to and pick their five favourite films, which fill their profile page. Later they can change their password or edit any of this from their profile. If they say their details are wrong, the note is in the `correction` column of `member_profiles` in Supabase. Fix the spreadsheet and import again.

**Film search** is free. Create an account at [themoviedb.org](https://www.themoviedb.org/settings/api), ask for a non-commercial API key, and put its **API Read Access Token** in `.env.local` as `TMDB_TOKEN`. Without it the search still works, but films have no posters. TMDB asks for its logo on an about or credits page, so add that before launch.

Anyone missing from a new spreadsheet, or whose status is not Active, loses access. The import lists people with no email, who cannot sign in until the spreadsheet is fixed.

On your computer this is stored in `.data`, which is private to you. Once the Supabase keys are in `.env.local`, the same commands fill the live database. **Never put the spreadsheet or the `.data` folder on GitHub**, and delete `.data/temporary-passwords.csv` after sending the passwords.

---

## Part 6 · What works and what is left

**Works now:** home page for guests and members, films page with search and a watchlist, event pages with step-by-step registration and ticket codes, waitlist form, member sign-in with a members' directory, first-time setup, a profile page with a photo, the Studio for editing the site, and phone, tablet and desktop layouts. The member database is set up in Supabase.

**Needed before launch:**

| # | Job | Who can do it |
| --- | --- | --- |
| 1 | Accept the invitation to the GitHub organisation before it expires on 10 December, then turn on two-factor authentication | Medhavi |
| 2 | Review and merge [pull request 8](https://github.com/Naqaab-Filmmaking/naqaab-web/pull/8), so everyone works from the same version | Web lead |
| 3 | Choose hosting and a domain, and add the settings ([Part 7](#part-7--go-live)) | Owner |
| 4 | Read the QA audit in `qa-report/` and test the fixes on a real phone with a screen reader | Developer |
| 5 | Add YouTube links for the seven 10DFC 2026 films. The other 50 play | Anyone |
| 6 | Add the missing board portrait, social links and recruitment dates | Anyone |
| 7 | Write a privacy page in the Studio (**Extra pages**), because the forms collect personal details | Designated developer, plus faculty review |
| 8 | Fix the spreadsheet problems listed in pull request 8, import again, then send members their temporary passwords ([Part 5](#members-and-passwords)) | Web lead |
| 9 | Choose the designated developers and [give them Studio access](STUDIO.md#giving-and-removing-access). The web lead has none yet: run `npm run studio -- allow NQ0009` and hand over the password in person | Owner |
| 10 | Merge [pull request 3](https://github.com/Naqaab-Filmmaking/naqaab-web/pull/3), a security fix for a developer tool, then check the remaining [alerts](https://github.com/Naqaab-Filmmaking/naqaab-web/security/dependabot) | Developer |
| 11 | Check the club numbers (Studio → **Club details**), and test the site on a real phone | Anyone |

**Known problems:**

- Nobody receives a confirmation email. People must screenshot their ticket.
- Email addresses are not verified. So one email gets one registration per event, and a second try is refused without showing the code. Someone who loses their ticket must ask the club. Add email confirmation before paid events.
- Event **capacity** is not enforced. Closing dates are.
- Do not use an event's **Notify** option yet. It does not record which event the person asked about, and it can blank their waitlist entry.
- The forms have a simple bot trap but no limit on repeated submissions. The waitlist stops at 5,000 entries and registrations at 10,000, so clear old ones each year.
- Films in members' top fives show title cards instead of posters until the film search token is added ([Part 5](#members-and-passwords)). Some small and regional films will have no poster even then.
- The watchlist stays in one browser. It does not follow a member to another device.
- Pop-up windows do not keep keyboard focus inside them.
- Someone who forgets their password has to ask an admin for a new temporary one.
- The Studio can't check tickets at the door, add members or filter the waitlist yet.
- Supabase pauses a free project that nobody uses for about a week. Open its dashboard to start it again.
- NQ Picks comes after launch.

[BUILDSHEET.md](BUILDSHEET.md) has the history of every change.

---

## Part 7 · Go live

> **Choose hosting first.** The usual host is Vercel, but its free plan [does not support teams on private repos](https://vercel.com/docs/deployments/troubleshoot-project-collaboration) and cannot deploy a private repo owned by an organisation. Choose one: pay for Vercel Pro, make the repo public, or use another host that supports Next.js 16.

1. **Database.** Already set up in the club's Supabase project. If [`supabase/schema.sql`](supabase/schema.sql) changes, paste all of it into **SQL Editor** and click **Run**.
2. **Host.** Import the GitHub repo.
3. **Settings.** Add these as environment variables on the host:

| Name | Needed | What it is |
| --- | --- | --- |
| `SITE_URL` | Yes | The full live address, such as `https://example.com` |
| `AUTH_SECRET` | Yes | 32 or more random characters that protect logins |
| `SUPABASE_URL` | Yes | From Supabase project settings |
| `SUPABASE_SECRET_KEY` | Yes | Supabase → Project Settings → API Keys → Secret keys. **Secret:** it can read everyone's details |
| `TMDB_TOKEN` | For film posters | Film search in the profile setup. See [Part 5](#members-and-passwords) |
| `ALLOW_DEMO_LOGIN` | **Never** on the live site | Turns on the test accounts |

To make random text, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

4. **Members.** Put the two Supabase values in your own `.env.local`, then issue passwords as in [Part 5](#members-and-passwords).
5. **Test the live site.** Register for an event, join the waitlist, and check that both rows appear in Supabase. Then sign in as a member.

---

## Part 8 · Developer guide

**Stack:** Next.js 16.4, React 19.3, TypeScript, Tailwind CSS 4, Motion and Lenis for animation, Supabase for members, forms, photos and the Studio.

**Commands**

| Command | Does |
| --- | --- |
| `npm run dev` | Start the site for development |
| `npm run dev:test` | Start it without the live database. **Use this to try the Studio** |
| `npm run check` | Lint and type check. Run before every push |
| `npm run test:e2e` | Browser tests: pages, forms, sign-in, accessibility. Results go to `qa-report/` |
| `npm run build` | Production build. CI runs this too |
| `npm start` | Serve the production build |
| `npm run members` | Import members and issue passwords ([Part 5](#members-and-passwords)) |
| `npm run studio` | Choose who may enter the Studio ([guide](STUDIO.md#giving-and-removing-access)) |

**Where things are**

```
src/app/(site)/        pages: home, movies, watchlist, events, members, join, login, account, profile, picks, and extra pages (p)
src/app/studio/        Naqaab Studio
src/app/api/           register, waitlist, film search, profile photo
src/app/globals.css    colours, spacing and shared styles
src/components/        shell (menus), home, events, films, members, profile, forms, studio, galaxy (stars), wall (poster wall), motion, ui
src/content/           the original content, its types and small helpers
src/lib/cms.ts         the one place pages read content from
src/lib/               also: auth, members, registrations, waitlist, watchlist, sections
src/lib/studio/        Studio: what can be edited, sign-in, log
supabase/schema.sql    database tables
scripts/               member import, Studio access, test site and the UI check
tests/e2e/             browser tests (Playwright and axe)
qa-report/             the QA audit (December 2026) and the latest test results
```

**Rules that prevent most bugs**

1. **This Next.js version differs from older tutorials.** Use the matching docs in `node_modules/next/dist/docs/`.
2. **Request data goes inside `<Suspense>`.** That covers `cookies()`, `params`, `new Date()` and `Date.now()`. Otherwise the build fails. Copy the pattern in `src/app/(site)/page.tsx`.
3. **Read content through `src/lib/cms.ts`**, not from the arrays in `src/content`. It puts Studio edits on top of those files.
4. **Every feature gets its Studio part in the same pull request.** [STUDIO.md](STUDIO.md#for-developers-building-the-studio-part) lists what to add.
5. **Changing a form means checking `supabase/schema.sql`.** Column names must match.
6. **Use the colours in `globals.css`.** On cream use `gold-ink` and `alert-ink` for text. On dark do not use `ink-500` for text.
7. **Respect reduced motion** in every animation. Use `useReduceMotion()` from `src/lib/useReduceMotion.ts`, not motion's own hook, which causes a hydration warning.
8. **CSS modules do not work here.** Use Tailwind classes, or a plain stylesheet with prefixed names.
9. **A new style class does nothing?** Restart `npm run dev`.
10. **Leaving a page only hides it**, so that Back is instant. Players, pop-ups and pauses must use `usePageState` instead of `useState`, or they carry on.
11. **One link per Home section**, in its heading, always worded "See all …". Don't add a second way to the same page.

**Before a release:** run `npm run check`, `npm run build` and `npm run test:e2e`. Then, on each page at 375, 768, 1024 and 1440 pixels wide, paste `scripts/audit-ui.js` into the browser console. It checks text contrast and sideways scrolling. It cannot judge text over photos, so look at those yourself. Finish on a real phone.

---

## Part 9 · Problems and fixes

| What you see | What to do |
| --- | --- |
| `npm` is not recognised | Install Node.js, then close and reopen VS Code |
| "Running scripts is disabled on this system" | In the VS Code terminal, click the arrow beside **+** and choose **Command Prompt** |
| Port 3000 is in use, or another dev server is running | Close the other terminal. The error message also gives the command that stops it |
| `EXDEV: cross-device link` on Windows | In Command Prompt run `set NEXT_TELEMETRY_DISABLED=1`, then `npm run dev` |
| "Repository not found" when cloning | Accept your invitation and check which GitHub account you are signed in with |
| Red cross on a pull request | Click **Details** and read the first error. `npm run check` shows most of them locally |
| "This branch has conflicts" | Update your branch from `main` in GitHub Desktop and choose which lines to keep. Ask if unsure |
| Type errors in `.next/...` | Delete the `.next` folder and run `npm run check` again |
| `/studio` says "page not found" | You don't have access, or aren't signed in to the website. See [the guide](STUDIO.md#giving-and-removing-access) |
| Live forms say "couldn't save" | The Supabase settings or tables are missing. See [Part 7](#part-7--go-live) |
| `npm run test:e2e` says a browser is missing | Run `npx playwright install chromium` once |
| `npm run test:e2e` says port 3217 is in use | A test site is still running. Close it, or stop the `node` process using that port |
| `npm audit` lists warnings | Do not run `npm audit fix --force`. It can break the site. Dependabot opens update requests |

**Dependabot pull requests** are automatic package updates. Merge the ones with a green tick after a quick look. Leave TypeScript 7 alone until the linter supports it.

---

## Part 10 · Links and people

| Service | Used for | Status |
| --- | --- | --- |
| [GitHub](https://github.com/Naqaab-Filmmaking/naqaab-web) | Code, reviews, checks | In use |
| [Notion project hub](https://app.notion.com/p/4230b0b9891f81619187c036fed021e0) | Plans, decisions, tasks | In use |
| [Figma](https://www.figma.com/design/0s0G8WJt21PxNo51fl75bB) | Designs | In use |
| [Brand folder](https://drive.google.com/drive/folders/1tWFSaU3zeNOxlOkMAWrImyrKNWMYXNd-) | Logos and artwork | In use |
| [Supabase](https://supabase.com/dashboard) | Members, forms, Studio, photos | Set up. Not connected to a live site yet |
| Hosting | Live site | Not set up |

If a link will not open, ask Tharun or Medhavi for access.

| Notion page | For |
| --- | --- |
| [Build Status](https://app.notion.com/p/4290b0b9891f81d79470ed54546d58e1) | What is built and who owes what |
| [PRD](https://app.notion.com/p/4230b0b9891f8124a8fdec3cb9b143ff), with [functionality](https://app.notion.com/p/4230b0b9891f8172b750e67cc6a73725) and [design](https://app.notion.com/p/4230b0b9891f81d0b7dee1999da6671b) changes | What the site should do |
| [Backlog](https://app.notion.com/p/4230b0b9891f81f4b5d4e946f1a6eaae) | Tasks to pick up |
| [Decision Log](https://app.notion.com/p/4230b0b9891f81818a7afb7a5b7807c6) and [Changelog](https://app.notion.com/p/4230b0b9891f81c4ab2dd1fcbc35b2d7) | What was decided and changed |
| [Open Questions](https://app.notion.com/p/4230b0b9891f8188a82dfd508a412ca5) | Things nobody has decided |
| [NQ Picks spec](https://app.notion.com/p/4230b0b9891f816d9921e28e7e66a1b8) | The members' community |
| [Film Inventory](https://app.notion.com/p/4230b0b9891f813bbb3cd52ed80f30f3) | Every film and its files |
| [Handover Runbook](https://app.notion.com/p/4230b0b9891f819c8ab8f3feaa367eb1) | Passing the project on |

**People:** Tharun Adithyan (President, project lead) · Medhavi, [@Medhavi14589](https://github.com/Medhavi14589) (web lead) · Mr. Devicharan R (Faculty Advisor) · club email naqaabfilms.mit@manipal.edu

**Other files:** [CONTRIBUTING.md](CONTRIBUTING.md) for coding standards · [BUILDSHEET.md](BUILDSHEET.md) for design notes and history · [SECURITY.md](SECURITY.md) for reporting a security problem privately
