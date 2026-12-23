# Naqaab Studio

The Studio is where designated developers change the website without touching code. It opens from a link on their profile page. To everyone else it doesn't exist.

> **The rule.** Every feature that is added or changed must get its Studio part in the same pull request. [How to do that](#for-developers-building-the-studio-part)

- [What the Studio can change](#what-the-studio-can-change)
- [What needs the dev team](#what-needs-the-dev-team)
- [Using it](#using-it)
- [Giving and removing access](#giving-and-removing-access)
- [The permanent log](#the-permanent-log)
- [For developers: building the Studio part](#for-developers-building-the-studio-part)

## What the Studio can change

| Part of the site | What you can do |
| --- | --- |
| **Words on the page** | Click almost any heading, button, menu label or sentence and retype it |
| **Films** | Add, edit, remove. Title, poster, YouTube link, story, credits, and place in the Best and Latest rows |
| **Events** | Add, edit, remove. Dates, place, pictures, open or close registration, price, extra questions, FAQs |
| **Home banners** | Add, edit, remove, reorder. Choose guests, members or both |
| **Gold bar** | Message, link, dates and who sees it |
| **Member notices** | Add, edit, remove |
| **Board** | Names, positions, portraits, order. Portraits also show on the Members page |
| **Gallery** | Photos, order, wide or normal |
| **Extra pages** | Build new pages from headings, text, pictures, videos and buttons, such as a privacy page |
| **Home layout** | Show, hide and reorder sections, separately for guests and members |
| **Club details** | Description, contact email, social links, About text and pictures, the banner on members' profiles, numbers, crafts |
| **Colours** | Accent and background. Hard-to-read combinations are refused |
| **People** | See members, event sign-ups and the waitlist, and download them. Give a member a new website password, or switch them on or off |

## What needs the dev team

| You want to… | Why it needs code |
| --- | --- |
| Add a new kind of section, page block or menu item | The design has to be built first. Extra pages can use the blocks that exist |
| Move things inside a section, or change fonts, sizes or animations | These are the design itself |
| Change the logo, the mask, icons, the login page's picture wall or the stars behind the pages | Fixed files in the project |
| Change a colour other than the accent and background | Some shades are set in the design so text stays readable |
| Change error messages, hints inside form boxes, browser tab titles, the "page not found" page, or labels read aloud to blind visitors | These are not words you can click on the page |
| Change the "Welcome back" greeting or the first-time setup's step titles | They are put together by code |
| Change the waitlist questions, or add an event type | The database has to match |
| Change the list of cinemas in members' setup | It is part of the code |
| Change a member's name, email, position or department | It comes from the club's spreadsheet. Fix it there and import again ([README Part 5](README.md#members-and-passwords)) |
| Upload a video | Put films on YouTube. A banner's background video needs a file the dev team adds |
| Decide who may enter the Studio | Done from a developer's computer only, so someone who breaks in can't let others in |
| Add anything the site can't do yet | Always code, together with its Studio part |

## Using it

1. Sign in to the website, open your profile and click **Open the Studio**.
2. Type your Studio password and the 6-digit code from your authenticator app.
3. Click something on the page to change it, or choose a list on the left.
4. **Publish** puts it on the site at once. **Save as draft** keeps it inside the Studio.

Good to know:

- **Mistakes can be undone.** Open **History**, or the history under an item, and click **Bring back**.
- **Two people editing the same thing:** the second one is told to reload, so nobody's work is lost.
- **Changed words apply everywhere** those exact words appear. Remove the change under **Changed wording** to get the original back.
- **Photos** are made smaller for you. When the free storage is nearly full, the Studio stops taking new ones.
- **Film credits** link to a member's profile only when the name is spelled as in the member records.
- The Studio closes after one hour. Leave it yourself on a shared computer.

## Giving and removing access

Run these in the project folder, on a computer whose `.env.local` has the Supabase keys. `NQ0001` is the member's ID.

| Job | Command |
| --- | --- |
| Let someone in, or reset a lost phone or password | `npm run studio -- allow NQ0001` |
| Take access away at once | `npm run studio -- remove NQ0001` |
| See who has access | `npm run studio -- list` |

`allow` shows a temporary password that works once, within 24 hours. Give it to them in person. The first time, they choose their own and connect an authenticator app, such as Google Authenticator.

**What protects it**

- Getting in takes three things: being signed in to the website as that member, a separate Studio password of at least 14 characters, and a code from their phone. Each code works once.
- Five wrong tries lock the Studio for that person for 30 minutes.
- Removing access, switching the member off or changing their website password ends their Studio visit at once.
- Everyone else gets "page not found", even with the address.

## The permanent log

Every sign-in, wrong try, edit, upload, download and password reset is recorded with who and when. Passwords and codes are never recorded.

- Nothing in the site can change or delete an entry. The database refuses it, even for the website's own key.
- Every entry carries a fingerprint of the one before it, so changing an old entry shows. **History** says whether the log is genuine.

**Its one limit:** whoever owns the Supabase project could switch this protection off from inside Supabase. Changed entries would still show, but deleting only the newest ones would not. So keep the number of Supabase owners small, turn on two-factor sign-in for them, and use **Download the log** in History once a month.

## For developers: building the Studio part

**Testing.** `npm run dev` with Supabase keys uses the **live** content and the **permanent** log, so anything you publish is real. To try things out, use:

```
npm run dev:test
```

It starts the site without the live database and saves everything in `.data`. Test accounts can enter the Studio only there. Run `npm run studio -- allow demo-member`, then sign in with the test account from [README Part 2](README.md#part-2--run-the-site-on-your-computer).

**What to add with each feature**

| Your feature has… | Do this |
| --- | --- |
| Fixed words | Wrap them: `<T>Our films</T>`. `npm run check` fails if you forget |
| A new detail on something that exists, such as a film's rating | Add the field to its type in `src/content` and to `KINDS` in `src/lib/studio/fields.ts`. The form, checks and history come from that |
| A new kind of item, such as sponsors | Add a kind to `KINDS`, its starting data in `src/lib/studio/content.ts`, and a reader in `src/lib/cms.ts` |
| Something people should click to edit | Put `data-edit="film/blur"` (kind, then item) on its outer element |
| A new Home section | Add it to `SECTIONS` in `fields.ts` and to `src/lib/sections.ts` |
| A new picture or number in the design | Make it a field in **Club details** instead of fixing it in code |

If a part truly can't be edited in the Studio, add it to [What needs the dev team](#what-needs-the-dev-team) in the same pull request.

**How it works.** `src/content` holds the original content. Each Studio edit adds a row to `studio_log`, and the site shows the originals with the newest rows on top. So once something has been edited in the Studio, changing it in `src/content` no longer shows. Likewise, if you rewrite words inside a `<T>`, any Studio change to the old words stops applying.

**New Studio pages** must start with `await requireStudio()` and export `instant = false`. Studio actions and routes must also start with `requireStudio()`, and call `record()` before they change anything.
