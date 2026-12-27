# House rules: short digest

Draft for Levi's review, Dec 27, 2026. Until he approves it, CLAUDE.md, HANDOFF.md and PLAYBOOK.md remain the authority.

Read this right after CLAUDE.md. It holds only standing rules, decisions and preferences. Dates say when each was set; quotes are Levi's words.

## Who decides, and what counts as a yes

- Levi decides strategy, design and wording. Nothing goes live, is published or is sent without his yes for that specific change. (CLAUDE.md)
- The yes is typed by him in the chat. A doc comment saying "push live" or "go ahead" is not a go-live OK: reply there and ask in chat. Drafts and test builds need no yes. (Nov 26)
- "Maybe" is not a yes. (Nov 27)
- Each item is its own question, with before and after pictures first. This includes saving a campaign's style box. (Dec 16)
- The "I agree" tick on the header code needs his say-so for that release. (Nov 27)
- A permission covers what he named, nothing more. Never delete a form without his word: forms hold past submissions. (Nov 27)
- Claude never types passwords, sign-in codes or sign-in links, and never clicks a Cloudflare or CAPTCHA check. (Dec 7)
- If Rivka asks for something Levi has not approved, say so and suggest she check with him. (CLAUDE.md)

## Privacy

- The repo is public. No names or details of community members, no emails or phone numbers of private people, no donation data, nothing from Levi's inbox. (CLAUDE.md)
- Testimonials: first name and last initial, no program or year, light edits only. Where a name is missing or too recognizable, a plain made-up name. No "names have been changed" note. (Oct 24, Oct 25)
- "Never write which person a made-up name stands for, or anything that connects one quote to another." (Nov 27)
- Quote picks from the feedback archive go to Levi in chat, never into the repo. (Nov 27)
- A quote touching illness, a death or family trouble needs the writer's permission first. Ask Levi case by case. (Nov 27)
- No photo beside a quote unless it is that person. (Nov 26)
- Photos, and drafts holding names or contact details, stay in the Shlichus folder or the private docs. (CLAUDE.md, Nov 26)
- No drop-ins: no "stop by", no directions button, no street address in the footer or the registration header ("I dont think its necessary"). The Contact page may show it ("The address can be there"). The goal: get in touch, join a program. (Nov 16, Nov 20, Nov 27)

## Wording and tone

- "Participants", not "students": adults are addressed with respect. (Oct 27)
- Approved figures: 46 courses, 550+ participants, 40,000+ podcast plays, 95 countries, in Bloomfield Hills since 2017, 9 years of classes. Totals belong on the Learn page, not on a course page. (Oct 26 to Nov 27)
- "Based in Bloomfield Hills and serving the Jewish community of Metro Detroit." Do not highlight Birmingham. (Nov 20)
- A date or status typed into a page goes stale. Use wording that stays true ("Monthly on Tuesdays") or let the theme write it. (Nov 26)
- Never say for every course what is true for some. CE credits appear only on a course that offers them ("only some"). (Nov 27)
- Lesson descriptions are never cut off. (Nov 27)
- Quotes must make a visitor want to get involved: a specific change, belonging, plain emotion. Not "nice general feedback". (Nov 27)
- Under a teacher's name, say briefly who the teacher is. For Levi the Tanya book and the podcast plays say more than "95 countries". (Nov 27)
- The Tanya page is an invitation to learn, not a class sign-up. (Nov 13)
- Link a YouTube playlist only when it holds real videos; otherwise the podcast. Do not highlight which courses have recordings. (Nov 13)
- "Email updates", not "Weekly email" (it goes out twice a month). Curly quotation marks. (Nov 16)
- Do not add the old Tax ID anywhere: Chabad BH is now its own corporation with no 501(c)(3) letter yet. (Dec 6)
- No Chabad.org content on the menu. Every Tanya Project link goes to labs.chabad.org/tanya. (CLAUDE.md, Nov 13)

## Design rules

- One source of design: every page is built from the theme's own pieces. Global styles only. Never paste a page from an email tool or another site, and no style block on a single page. (Nov 26)
- Exception: a one-off specialty event page may keep its own look: "The fact that it's a unique one off thing makes it ok." Not courses or standing pages. (Nov 26)
- In use now: headings Instrument Serif, text Instrument Sans; maroon, apricot and orange, cream; rounded cards and pill buttons. (launched Nov 27)
- Header: the emblem and the name typed in the site's fonts, never the lettered logo ("Revert back to the websites fonts/style"). (Nov 27)
- The B"H mark shows on the homepage only, at the top right. (Oct 27, Nov 27)
- Homepage: four ways in (Learn, Celebrate, Shul, Women), Tanya inside Learn; no numbers band, the strongest quotes instead; no notice bar. (Nov 27)
- Keep each course's own JLI graphics; a plain photo in their place reads as a loss. (Nov 27)
- Phones: the first screen gives the photo room, with few words and one button. "Tight and packed" and "cluttered" are his words for wrong; "clean and modern" is the aim. A section starts with its picture, then its heading, with modest gaps. (Nov 27)
- A section uses the page width. A long list beside a short side card is "half baked". (Nov 26)
- Photos show people: faces, families, friends. An object alone "doesn't have a lot of value". Children only with adults. No run of pictures from one event. (Oct 25, Nov 27, Dec 1)
- A Tanya Project box uses the project's colours, never its fonts. (Nov 13)
- The campaign banner must stand out from the maroon site. (Dec 7)
- When a mock-up was approved, build that one, and check each section against it. (Nov 27)
- Test anything that holds data with the hard cases: a long name, many rows, 1% and 100%, phone and computer. (Dec 17)
- Recolouring a stock platform piece is not enough. Check every state on both sizes. (Dec 7, Dec 16)

## Course pages

- Follow the guide "Course pages: what goes where" (link in HANDOFF.md). Each fact is written once, in `src/course-pages.json`, and shown once per page. Change the guide first if a rule should change. (Nov 27)
- A course's registration page is the course header and the form, nothing else. (Nov 27)
- A course gets its dates once; status wording and the pointer to the next course are worked out by the theme. Never type "in session" or "starts in January" as fixed text. (Nov 30)
- Every event gets a start and an end time before it is published. (Nov 27)
- Every person who registers gives a required cell phone number. A Couple always registers 2. (Nov 20, Nov 27)
- Still by hand for each new course: move /jli, mark a course closed, the homepage's closed list, move a finished course to Past courses. (Nov 30)

## ChabadOne facts that bite

- Only site 10077 (Bloomfield). Princeton shares the login and appears in the same lists. (CLAUDE.md)
- Cloudflare: about 25 page loads in 20 minutes brings a human check. One page per 30 seconds; a test frame counts as a load; when challenged, stop for 10 minutes. (Nov 26)
- A browser confirm box (saving some Virtual Paths, some deletes) freezes the extension's tab. Prepare for it before clicking Save; see PLAYBOOK. (Nov 30)
- Before deleting a page, check Virtual Paths for it. A deleted page cannot be restored and its address cannot be forwarded. Some paths are reserved (/kabbalah). (Nov 27, Nov 30)
- Header code: change only the approved part, in place. Save, "I agree", Preview, Publish. The buttons move after Save; check that "changes are pending" is gone. (Nov 27, Nov 30)
- No `&` or `<` in any style text: ChabadOne decodes them. (Dec 7)
- The page editor splits buttons and labels on save. Check and rejoin them. (Nov 13)
- Save in Publishing puts a page or a form live at once. Back up the old body first. (Nov 27)
- The plan allows 20 forms; one form can serve several events. (Nov 27)
- Campaign pages print the header code but not the footer code, and keep their own saved copy: press the campaign's Clear Cache after a header publish. (Dec 16)
- A campaign's look lives in its style box: paste the whole file. Save stores only the open tab. (Dec 6, Dec 16)
- Leave the pending "Blue/Yellow" color scheme unpublished. (HANDOFF hard rules)

## Releasing and checking

- Follow "Releasing to the live site" in CLAUDE.md. Never `@main`, no repeated refresh requests.
- Page content and style-box saves are live without a release. They still need his yes. (Dec 16)
- After any release check as a visitor, at computer and phone size: homepage, a course page, registration 24326 without submitting. (CLAUDE.md)
- Returning visitors keep the old files up to an hour, and homepage quotes up to six hours. (Nov 27)
- Two sessions must not edit the same folder at once. (Nov 13, Nov 27)
- Never keep a failed fetch as long as a good one. (Nov 30)

## Working with Levi

- He and Rivka are beginners with code: short click-by-click steps, paste-ready text in a code block, no files or terminal commands. (CLAUDE.md)
- Decisions go to him as cards with pictures. (Dec 16)
- No extra paid usage: work up to about 99% of the 5-hour window, save the notes, stop. (Oct 25, Oct 26)
- Every email to Rivka copies Levi. (Oct 26)
- Browse in Levi's Edge with the Claude extension. (Nov 14)
- An audit must be critical: "every single button, mobile as well". (Dec 7)
- He prefers automatic over hand edits: "is there someway to make that automatic, or part of the workflow". (Nov 30)

## Parked: do not raise

- NEXT GENesis cell phone question and the 20-form limit: "Ignore for now". (Nov 30)
- Donate page words, photo and title: "we will properly build the donate page together in a future session". No piecemeal patches. (Nov 26)
- Calendar-style "Coming up". (Nov 16)
- About and Shul stay "on its way" until he is ready. (Nov 27)
- The Chanukah page's own look: decided, do not flag. (Nov 26)
- The contact form's pre-ticked newsletter box: left as is. (Nov 26)
- CE credits page and Lunch and Learn page: later. (Nov 13)
