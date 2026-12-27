# BH Chabad site theme (www.bhchabad.org)

The design and behaviour of the ChabadOne site of Chabad Jewish Center of Bloomfield Hills (site 10077).
**Never touch PrincetonChabad**, which shares the same ChabadOne login.

Start with `CLAUDE.md` (who decides, start and end of a session, how a release works), then `HANDOFF.md`
(where things stand), `PLAYBOOK.md` (lessons) and `SKILL.md` (how the site is built). `RULES.md` is a short
digest of the standing rules, a draft until Levi approves it.

## What is where

| Folder or file | What it is |
|---|---|
| `src/theme.css`, `src/theme.js` | The source of the site's look and behaviour. Edit these. |
| `src/course-pages.json` | The course list: every fact of every course, typed once. Menus, strips, cards and course pages all follow it. |
| `data/tanya-lessons.json` | Every Tanya lesson with its Spotify and YouTube address (collected from the podcast's public feed). |
| `tools/build.mjs` | `node tools/build.mjs test` builds `test/`. `node tools/build.mjs promote` copies `test/` to `live/` after the check passes. |
| `tools/check.mjs` | The pre-release check. Reads only. `node tools/check.mjs --live` also says which release the site runs. |
| `tools/pin.mjs` | Writes a release's commit id into `loader/header.html` and checks that the file host serves it. |
| `test/`, `live/` | The built files. Visitors get `live/` at ONE exact commit (see below), never the newest files. |
| `loader/header.html`, `loader/footer.html` | The small loaders that sit in ChabadOne's Custom Header and Footer Code. |
| `pages/` | Page bodies that are entered in ChabadOne by hand (some are drafts: HANDOFF.md says which). |
| `campaign/` | The year-end campaign's style box and thank-you email, as saved in ChabadOne. |

`build.py` and `dist/` are from the first weeks and are retired: `build.py` stops with a message.

## How a change reaches visitors

ChabadOne's Custom Header Code holds one line, `var LIVE = "<commit id>";`. Every visitor loads `live/` from
exactly that commit through jsDelivr. So a release has two halves: the files here, and that id in ChabadOne.
Until the id is changed and published in ChabadOne, visitors keep the previous release.

The steps, and what needs Levi's yes, are in `CLAUDE.md` under "Releasing to the live site" and in `SKILL.md`,
section 6. In short: build and check in `test/`, get his yes, `promote`, commit, push, `pin`, change only the
id in ChabadOne with real clicks (Save, "I agree", Preview, Publish), check the live site as a visitor.

Never point the live site at `@main`, never send repeated refresh requests to the file host, and never save
ChabadOne's header code by script: the "I agree" tick is Levi's, each time.

## Seeing things without releasing

- `?cc=test` on any page shows the test build in that browser (it can lag: the notes explain how to load a
  build from its commit address instead). `?cc=off` turns the theme off, `?cc=live` returns to normal.
- `?look=now` brings back the look from before Nov 27, 2026 in that browser; `?look=next` undoes it.

## This repository is public

No names or details of community members, no private emails or phone numbers, no donation data, no photos.
`tools/check.mjs` looks for private-looking emails and phone numbers in the published source files.
