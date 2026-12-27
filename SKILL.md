---
name: chabadone-site-builder
description: Build, restyle and maintain the BH Chabad ChabadOne site (lightbhchabad.org, later bhchabad.org) with site-wide custom header/footer code. Use for any work on that website's design, pages, forms, homepage, deploys or migration from Wix.
---

# ChabadOne site builder (BH Chabad)

Everything learned while building the Chabad Jewish Center of Bloomfield Hills site on ChabadOne Sites 6.
Follow it before touching the site. It improves itself: see "Self-updating" at the end.

*Sections 0, 1, 2, 4, 5, 7, 8 and 9 were brought up to date on Dec 27, 2026 (they still described the first
weeks: another palette, another folder layout, a retired build). Section 3's platform facts and section 6 were
already current. Where this file and PLAYBOOK.md disagree, the newer PLAYBOOK entry wins.*

## 0. Start of every session (do this first)
1. Follow `CLAUDE.md`, "Start of every session": `git pull`, then `HANDOFF.md` (where things stand), then
   `PLAYBOOK.md` (lessons; the newest are at the bottom), then this file. `RULES.md` is a one-page digest of
   the standing rules (a draft until Levi approves it).
2. The source of truth is this repo: `src/theme.css`, `src/theme.js`, `src/course-pages.json`,
   `tools/build.mjs`. `README.md` says what each folder is.
3. Which release is live: `node tools/check.mjs --live` (it reads `loader/header.html`, which mirrors the
   `var LIVE = "..."` line in ChabadOne's header code), or `window.ccBase` on any page of the site.

## 1. Hard boundaries
- Only touch **site 10077, "Chabad Jewish Center of Bloomfield Hills"** (www.bhchabad.org; it was lightbhchabad.org
  while it was built). The same ChabadOne login also has PrincetonChabad.org: never select or edit it. Before
  every save, check the site title says "Bloomfield".
- The course registration page is live and used: `/tools/events/register.asp?eventid=24326&new=true`
  (The Missing Piece). After every release re-test it **without submitting** (see §7).
- Never enter passwords or payment data; Levi logs in himself. Never complete a Cloudflare or CAPTCHA check.
- Nothing goes live, is published or is sent without Levi's yes for that change, typed in chat. A "maybe" is not
  a yes, and a comment in a doc is not a go-live OK. Drafts and test builds need no yes.
- Leave the pending "Blue/Yellow" color scheme (Site Template & Theme) unpublished.
- The repo is public: no names or details of community members, no private contact details, no photos.

## 2. Architecture: global first, never per-page
The goal is that every page, form and block looks right automatically.
- **All design lives in one stylesheet and one script** (`src/theme.css`, `src/theme.js`), built to `live/` and
  loaded on every page by two small loaders: Custom Header Code (fonts, the stylesheet, the release id) and
  Custom Footer Code (the script). Never style a single page with inline styles or a per-page `<style>` if a
  site-wide rule can do it. (Levi's one exception: a one-off specialty event page may keep its own look.)
- **A fact is typed once.** Everything about a course lives in `src/course-pages.json`; the build writes a short
  index of it into theme.js (`COURSES`), and the menus, the homepage cards, the strips on Learn and Events &
  Holidays, Past courses and the course pages all follow it by the course's dates. Never type a date, a status
  ("Now in session") or a price into a page body: it goes stale. Give the theme the date instead.
- Style **platform components**, not instances: target ChabadOne's own classes and IDs (`.article-header`, `.co_global_button`, `#RegisterSinglePage`, `.embedded_form .form-line`, `.toggle_options`), so every event, form and article inherits the look.
- JS enhancements must be **generic and data-driven**. Examples:
  - Package categories pre-select their size by reading "for up to N reservations", with a fallback for "couple" = 2.
  - Per-person notes are hidden only when a general Comments box exists.
  - The homepage is built by reading the live widgets.
  - Never hard-code an event ID, form field ID or page ID in a function. The few page numbers the theme must
    know sit together in the `CC` block at the top of theme.js, and course pages come from the course list.
- Page content uses **reusable content classes** (§5), not custom CSS.
- One set of design tokens (§4). Change a token, the whole site follows.
- If something needs a one-off, first ask whether it should become a component.

## 3. ChabadOne platform facts
**Where code goes**
- Custom Header Code is placed at the end of `<head>`; Custom Footer Code at the end of `<body>`. Both are in Sites > Settings > General Settings > Advanced Settings: textareas `#customheader` and `#customfooter` on `/platform/sitecontrol/admin/wizards/sitetitles.asp`.
- **Page body HTML** must be XHTML 1.0 Transitional or HTML 4.01 vocabulary and XML-valid.
  - Avoid `<section>` and other HTML5 structure tags.
  - Attributes need values (`async="async"`).
  - Any script containing `&`, `<` or `>` must be wrapped in `//<![CDATA[ ... //]]>`.
  - `<form>` tags are stripped.
- You cannot edit the HTML of the homepage, forms, galleries, blogs or campaigns. Restyle them via header/footer code.
- **Sites 6 limits**
  - Nav: 5 items + Donate, auto-built from "My Site".
  - Homepage is widget-based, with two layouts: Layout 1 "Balanced" (4316254) and Layout 2 "Minimal" (4446287, current).
  - Feeds come in sets of 3. Changing the layout resets it; Revert keeps 50 versions.
- **Image sizes**
  - Main promos: 1500px, 4:3.
  - Programs: 300×225.
  - Icons: 90×90.
  - Hero: 1900×750.
  - Logo: 150×150 transparent PNG.
- Virtual paths: `/kabbalah` and others are reserved; use `/kabbalahcourse`.
- Modern ChabadOne form CSS/JS (form-style.css, form-script.js from w2.Chabad.org) is loaded in the header. Theme it with `--primary-form-color` and the other `--*-form-*` variables.

**Gotchas (each one cost time)**
- ChabadOne **HTML-decodes entities** in the boxes on save (`&amp;` becomes `&`, `&quot;` becomes `"`). Never rely on entities. The CSS may not contain `&` or `<`; build.py asserts this.
- The platform forces the **Muli font on every element** with a very specific selector. The base rule sets `html body.cco_body *:not(i):not(.fa):not([class*="fa-"]) { font-family: inherit }` and the body font on `html body.cco_body`. Any serif/heading declaration therefore needs `var(--cc-font-head) !important`.
- Prefix every custom rule with `html body.cco_body` to beat `html body.cco_body p`. Use doubled classes for variants (`.cc-btn.cc-btn--sand`).
- `default-theme.css` declares `--theme-*` variables but hard-codes colors. Override the selectors; overriding the variables does nothing.
- **ChabadOne adds classes late with its own JS.** Example: `body.home` is added after our footer script runs. Never detect page type from late classes; detect by server-rendered markup (`.hp-table` = homepage) and set our own class (`html.cc-home-page`). This bug made the homepage randomly fall back to the native design.
- **Different markup for phones and for package categories.** On phones (by user agent) and for "Couple" rows, a reservation row is: index, `.float_right` (type, price, remove), `.clearfix.small_top_padding` (names and questions). Desktop "Standard" rows use `g120`/`g140`/`g100`/`g40` cells.
  - Detect with `:has(> .clearfix.small_top_padding)`.
  - Do NOT use `.small_horizontal_padding`: the desktop price cell has it too. That mistake broke desktop for minutes.
  - Always test both layouts.
- Name inputs on the registration page have **no `type` attribute**. Use `input:not([type=radio]):not([type=checkbox])...`, not `[type=text]`.
- `.clearfix::after` becomes a flex item inside flex containers; hide it (`display:none`) when using `space-between`.
- The embedded per-person form (`#formContainer`) has a 36px side margin on phones; reset it.
- The registration page remembers progress in localStorage (`Event_<id>_StoredProgress`). A returning visitor sees their reservations and only an "Add another registration" box, not the category picker. Clear it when testing a fresh visitor.
- Whitespace-only elements are not `:empty`; use `:has(*)` to style containers only when they contain something.
- Our own CSS `display: block !important` beats inline `style.display = none`. To hide from JS use `style.setProperty("display", "none", "important")`.
- The Preview popup does not show pending header code. Test by injecting into the live page.
- The disclaimer modal's Ok handler attaches only on a real mouseup, so scripted clicks don't save. Use the form flags in §6.
- Browsing: ChabadOne's admin and anything that needs Levi's sign-in go through the Claude extension in his Edge.
  Public pages of www.bhchabad.org also open in the app's built-in browser pane, about one page per 20 to 30
  seconds; faster than that, Cloudflare shows a human check (then stop for 10 minutes; never retry in a loop).
  Screenshots in the pane come out right after `resize_window` sets an explicit size.
- Campaign (fundraising) pages print the header code but not the footer code, and keep their own saved copy of
  the header: after a header-code publish press the campaign's Clear Cache. A campaign's look lives in its own
  style box (`campaign/`), not in theme.css.

## 4. Design system (the look launched Nov 27, 2026; the tokens are at the top of theme.css, section 1)
- **Fonts:** headings Instrument Serif (weight 400 only, with a true italic used for one word of a title; never
  set it bold), text Instrument Sans 400 to 700. Every heading rule needs `var(--cc-font-head) !important`
  because the platform forces its own font (§3).
- Labels and eyebrows: uppercase 12 to 13px, weight 700, letter-spacing .14 to .18em, in copper.
- **Palette (maroon, orange, cream):**
  - ink `#4E0A29` (dark maroon: headings, dark bands) and ink-deep `#2F0619` (footer)
  - primary `#7E1735` (maroon: buttons, links), hover `#651129`
  - accent `#F27730` (orange: Donate and small accents only), hover `#DB6420`
  - accent-text `#9C4A1E` (copper text on light), accent-on-dark `#F4B48A` (apricot text on maroon)
  - cream `#F7F2ED`, white, tint `#F6EBEE`, accent-soft `#FBEDE3`
  - text `#2A2325`, muted `#655A5C`, line `#E7DED7`, field border `#8F8287`
  - A course page takes a few colors from its own course art (`colors` in the course list).
  - Anything about the Chabad.org Tanya Project wears that project's light blue, royal blue `#005598` and navy
    `#1B2A4A`, with the site's own fonts (never the project's).
- **Shape:** `--cc-radius` 24px, `--cc-radius-sm` 14px, buttons are pills (`--cc-pill` 999px).
- **Layout:** max width 1200px, gutter 32px (20px on phones), section rhythm 96px (64px on phones).
- **Tone (Levi's words):** "clean and modern"; "tight and packed" and "cluttered" are what to avoid. Photos show
  people. A section uses the page width.
- **Header:** sticky, the emblem and the name typed in the site's fonts (never the lettered logo), the menu,
  Contact, and Donate as an orange pill. On phones a drawer.
- **Footer:** deep maroon with columns built from the menu.
- The look from before Nov 27 is still in the code (`?look=now` shows it in one browser): keep new rules working
  in both, or prefix them `html.cc-v2` when they belong to the new look only.

## 5. Components and content classes
- **Buttons:** `cc-btn`, with `cc-btn--sand`, `cc-btn--ghost` and `cc-btn--light`. Native `.co_global_button .button` is styled the same.
- **Layout:** `cc-wrap`, `cc-section`, `cc-section--cream`, `cc-section--ink`, `cc-grid`, `cc-grid--2`, `cc-grid--4`, `cc-split`, `cc-card`, `cc-media`.
- **Text:** `cc-eyebrow`, `cc-h2`, `cc-lede`, `cc-link`, `cc-chip`.
- **Page content:** `cc-info` with `__label`/`__value`, `cc-lessons` (ol), `cc-faq` (details/summary), `cc-cta`,
  `cc-callout`, `cc-quotes` (blockquotes whose last line starts with a dash become a rotating quote), `cc-strip`
  (a moving row of photos), `cc-ev` cards, `cc-stats`, `cc-quick--pills`.
- **A page of ours = one `<div class="cc-landing">`** made of these blocks, opening with a `cc-hero` (cream top,
  words left, picture right). `pages/` holds the bodies; the live Learn, Tanya and Contact pages are the models.
- **Blocks the theme fills by itself** (put the empty block in the page; nothing else to maintain):
  - `<div class="cc-courses-auto"></div>` (or `cc-courses-auto cc-kind-jli`): one strip per course that has not
    finished, from the course list. Typed course strips (`cc-nowbar`) are replaced the same way.
  - A typed `cc-nowbar` strip about anything else steps aside after the full date it states (or after its
    `data-until="YYYY-MM-DD"`); a line that says "from", "starts" or "by" before the date keeps it.
  - `<div class="cc-tanya-lessons"><div class="cc-wrap">fallback line</div></div>`: every Tanya lesson by chapter,
    from `tanya-lessons.json` plus the podcast's live feed.
  - `cc-library` (Past courses): filter chips, a pop-up per course, and each card's status from the course's dates.
- **Course pages** are not typed at all: `coursePageNext` draws each from its entry in the course list, with one
  template. The guide "Course pages: what goes where" (link in HANDOFF.md) says which fact shows where.
- **Homepage shell (JS reads the live widgets; edit content in Site Control › Home Page):**

  | Widget | Shell section |
  |---|---|
  | promo slider | hero (all slides rotate; "Label | Title", "Text | Date line") |
  | icons | quick links |
  | candle-lighting | This week |
  | events page/feed | event cards (photo, tag, date) rolling sideways |
  | message | intro (split with Welcome photos from CC.photosUrl) |
  | photos page (CC.photosUrl) | photo strip, donate background |
  | testimonials page (CC.testimonialsUrl) | testimonials with a photo per quote |
  | programs | cards |
  | photos | photos |
  | subscribe | subscribe |

  Missing widgets are skipped. Fail-safe: if the shell isn't ready within 4s on `/`, `cc-shell-failed` shows the native homepage.
- **Registration page (all events):**
  - Every step is a card. Fields are 48px tall.
  - Radio answers are tiles.
  - Each attendee row has a type chip.
  - The "Add another registration (Standard or Couple)" box lists the categories.
  - A package category auto-selects its size.
  - Duplicate per-person notes are hidden.
  - The submit button is a normal, full-width button (not sticky).

## 6. Release (how a change reaches visitors)

**Read this before every release. It changed on Nov 27, 2026, after a release broke the live site for about an hour.**

The live site does not follow the newest files in the repo. ChabadOne's Custom Header Code holds one line,
`var LIVE = "<commit id>";`, and every visitor's browser loads `live/theme.min.css`, `live/theme.min.js` and
`live/course-pages.json` from exactly that commit of this repo (through jsDelivr). A release has two halves:
the files in the repo, and that id in ChabadOne. **Until the id is changed and published in ChabadOne, visitors
keep the previous release.** That is also the safety: script, stylesheet and course data always arrive as one set.

Why: jsDelivr's "newest files" address (`@main`) can lag for hours and hand out a new script with an older
stylesheet, or even an older script after a refresh request. An exact commit id is served correctly at once.

### The steps
1. **Build and check in test.** `node tools/build.mjs test`, commit, push. Look at it as a first-time visitor
   from the commit address (PLAYBOOK, Nov 27, "testing a build as a first-time visitor"). Do not trust
   `?cc=test` to be current: it still reads `@main/test/`, which can lag.
2. **Get Levi's yes in chat for that change** (a "maybe" is not a yes). Ask in the same breath for his say-so
   to update the header code, because step 6 ticks ChabadOne's "I agree" box, which needs his word each time.
3. `git pull --rebase` (two sessions may share this folder), then `node tools/build.mjs promote`.
   If test/ holds something Levi has NOT approved, do not promote: build the approved source only
   (see PLAYBOOK, Nov 27, "hotfix without the other session's change").
4. Commit ("Release v... to live: ...") and push.
5. `node tools/pin.mjs`. It writes the new commit id into `loader/header.html` and checks that jsDelivr serves
   the release at that id. If it prints WRONG or STOP, do not go on.
6. **ChabadOne, in Levi's Edge** (he signs in himself): open
   `https://www.chabadone.org/platform/sitecontrol/admin/#page=/platform/sitecontrol/admin/wizards/sitetitles.asp`.
   Check the site title says "Bloomfield". In the Custom Header Code box (`#customheader`, inside the AdminMain
   frame) change ONLY the id in the `var LIVE = "...";` line. Never paste the whole box from a file: its first
   line is a Google site-verification tag that lives only there. Afterwards everything after that first line
   must equal `loader/header.html` after its first line (compare SHA-256 fingerprints; `tools/pin.mjs` prints
   the repo's). Then: the lower Save, tick "I agree", Ok, wait for "Your changes are pending", Preview, Publish.
   All with real clicks.
7. **Check the live site as a visitor**, every time: homepage (header is about 85px tall, one logo), one course
   page, and registration 24326 **without submitting** (form, both prices, Continue). In the page,
   `window.ccBase` must contain the new id, and both theme files must start with the new version.
8. Commit `loader/header.html` and the notes (HANDOFF "Where things stand" + the release log line), push.

### Going back
Put the previous release's id back in ChabadOne (step 6) and publish: the site is on the old release at once.
The ids are in HANDOFF.md under "Release log". One browser only: add `?look=now` to an address.

### Never
- Never point the live site at `@main` again.
- Never send repeated refresh ("purge") requests to jsDelivr: after a few it refuses them for 25 to 40 minutes
  (`"throttled": true, "throttlingReset": <seconds>` in the reply) and each new request restarts the wait.
  With the pinned id no purge is needed for a release at all. For `@main/test/`, purge once and read the reply.
- Never release a script that draws something new without checking that its styles are there (see
  `registrationCourse` in theme.js: it tests a probe element's style before building its header).
- Never count a release as done before step 7.

## 7. Test checklist (every release)
- **First, the file check:** `node tools/check.mjs` (promote runs it and refuses on a PROBLEM). Add a check there
  whenever a mistake reaches the live site that a file check could have caught.
- **Look at the build as a first-time visitor, from its commit address** (PLAYBOOK, Nov 27): set
  `localStorage cc-mode` to `off`, load the page, then add the stylesheet and run the script from
  `https://cdn.jsdelivr.net/gh/rabbi-dubov/bhchabad-site@<full commit id>/test/` with `window.ccBase` set to that
  address, `window.ccV = ""` and the classes `cc-on cc-v2` on the root. Put `cc-mode` back to `live` afterwards.
  `?cc=test` reads `@main/test/`, which can lag.
- **Computer:** 1280 wide. **Phone:** `resize_window` preset "mobile" (375 wide; it also switches to a phone
  user agent, so ChabadOne serves its phone markup: reload after resizing).
- Check numbers, not only pictures:
  - `document.documentElement.scrollWidth === innerWidth`, and no visible element whose right edge is past the screen.
  - Fonts compute as Instrument Serif / Instrument Sans (a font census of the page's text).
  - No console errors from our script.
- **A page that depends on a date:** replace `Date` in the page before running the build (a class extending Date
  whose no-argument constructor and `now()` add a fixed offset) and look at the days that matter: before the
  first class, during, the day after the last.
- **Registration (event 24326), never submit:** the course band (name, short line, fee), Standard $125 and Couple
  $215, Continue. To go a step further: clear `Event_24326_StoredProgress`, pick Couple (2 people), Continue,
  see both people's fields and the total, then remove the rows and clear the key again.
- **Homepage:** the shell builds (`cc-shell-ready`, not `cc-shell-failed`), the event cards, four quotes.
- **After the release:** the live homepage, one course page and registration 24326 as a visitor, at computer
  and phone size (`window.ccBase` holds the new id).

## 8. Project files and status
- **This repo** (public): `README.md` lists every folder. Notes: `CLAUDE.md` (rules for every session),
  `HANDOFF.md` (where things stand, open tasks, links to the private docs and previews, the release log),
  `PLAYBOOK.md` (lessons, newest at the bottom), `RULES.md` (digest, draft), this file.
- **Private, outside the repo** (the `Shlichus\Website` folder on Levi's OneDrive): `site-photos` (photos),
  `preview-build` and `page-drafts` (older preview builders and drafts that hold names), `_claude-previews`
  (audit reports and pictures for Levi).
- **Plans and previews** are private claude.ai docs and pages; their links are in HANDOFF.md under "Links" and
  in the newest "Where things stand" entries. A private preview of a block exactly as the site draws it: inline
  `test/theme.min.css` and `test/theme.min.js` in a page, add `cc-on cc-v2` to the root and `cco_body` to the
  body by script, set `window.ccBase = "./"`, and publish the data file beside the page (PLAYBOOK, Dec 27).
- **What is built and what is not** changes every session: read HANDOFF.md's "Open tasks", never this file.

## 9. Self-updating (required)
1. **During work:** whenever you discover a new platform fact, gotcha, decision, design rule or working
   procedure, add it to `PLAYBOOK.md` at once (date, what, why, how to handle). Record Levi's decisions and
   preferences there too, in his words.
2. **At the end of a session** that changed how the site is built, released or checked: bring the matching
   section of this file up to date in the same commit, and keep it tight.
3. Never let this file and the code disagree: if you change a token, a procedure, a class name or a tool,
   update §4 to §7 in the same session.
