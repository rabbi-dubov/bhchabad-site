// The course list (src/course-pages.json) is the one place a course's facts are typed.
// This module reads it, checks it, and makes the short index that tools/build.mjs writes into theme.js
// (which page is which course, its name in the menu, its dates). Used by build.mjs and check.mjs.
import fs from 'node:fs';
import path from 'node:path';

import crypto from 'node:crypto';

export const COURSE_MARK = '/*@@COURSES*/{}/*@@*/';

// Short fingerprints of the three source files (line endings evened out, so Windows and Linux agree).
// build.mjs stores them beside a build; check.mjs compares them to tell a build that is older than its sources.
export function sourcePrints(root) {
  const out = {};
  for (const f of ['src/theme.js', 'src/theme.css', 'src/course-pages.json', 'data/tanya-lessons.json']) {
    if (!fs.existsSync(path.join(root, f))) { continue; }
    out[f] =crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n'), 'utf8').digest('hex').slice(0, 16);
  }
  return out;
}

export function readCourses(root) {
  return JSON.parse(fs.readFileSync(path.join(root, 'src/course-pages.json'), 'utf8')).courses;
}

// Returns { index, problems }. A problem is a sentence a person can act on; any problem stops a build.
export function courseIndex(root) {
  const courses = readCourses(root);
  const day = /^\d{4}-\d{2}-\d{2}$/, index = {}, seen = {}, events = {}, problems = [];
  for (const [slug, c] of Object.entries(courses)) {
    const bad = m => problems.push(`course-pages.json, "${slug}": ${m}`);
    if (!/^[a-z0-9-]+$/.test(slug)) { bad('the name may hold only small letters, digits and dashes'); }
    if (!/^\d{5,}$/.test(c.page || '')) { bad('"page" must be the ChabadOne page number'); }
    else if (seen[c.page]) { bad(`page ${c.page} already belongs to "${seen[c.page]}"`); }
    seen[c.page] = slug;
    if (!c.title) { bad('"title" is missing'); }
    if (!c.kind) { bad('"kind" is missing (jli, rcs ...)'); }
    if (!day.test(c.starts || '') || !day.test(c.ends || '')) { bad('"starts" and "ends" must be dates like 2027-01-20 (first and last class)'); }
    else if (c.ends < c.starts) { bad('"ends" is before "starts"'); }
    if (!['open', 'closed'].includes(c.state)) { bad('"state" must be "open" or "closed"'); }
    const ev = /eventid[=\/](\d+)/i.exec(c.register || '');   // register.asp?eventid=N or register_cdo/eventid/N
    const event = ev ? ev[1] : (c.event ? String(c.event) : '');
    if (c.state === 'open' && !ev) { bad('an open course needs its "register" link (...register.asp?eventid=NUMBER)'); }
    if (event && events[event]) { bad(`event ${event} already belongs to "${events[event]}"`); }
    if (event) { events[event] = slug; }
    if (c.em && c.title && !c.title.includes(c.em)) { bad(`"em" (${c.em}) is not a word of the title`); }
    if (c.stripArt && !(Array.isArray(c.stripArt) && c.stripArt.length === 2 && c.stripArt.every(u => /^https:\/\//.test(u)))) { bad('"stripArt" must be two picture addresses: wide, then phone'); }
    for (const [k, v] of Object.entries({ art: c.art, banner: c.banner })) { if (v && !/^https:\/\//.test(v)) { bad(`"${k}" must be a full https address`); } }
    index[slug] = { page: c.page, event, title: c.title, match: c.match || '', menu: c.menu || '', kind: c.kind, season: c.season || '', starts: c.starts, ends: c.ends, state: c.state };
  }
  return { index, problems };
}
