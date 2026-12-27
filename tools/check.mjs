#!/usr/bin/env node
// The pre-release check. It reads files only; it changes nothing and needs no internet.
//
//   node tools/check.mjs          checks the sources, the course list and the test build
//   node tools/check.mjs --live   also says which release the site is pinned to and whether live/ matches it
//
// "node tools/build.mjs promote" runs this by itself and refuses to copy test/ to live/ when it finds a PROBLEM.
// A NOTE never stops a release; it is something to look at.
//
// Why it exists (review of Nov 26, "Building it better"): each of these was once found by a visitor or by Levi
// instead of by us: a stylesheet with a character ChabadOne mangles, a script with an invisible control character,
// a build older than its sources, a course without dates, a private email in a public file, a dated card that had
// passed. The check takes a second, so it runs every time.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { courseIndex, readCourses, COURSE_MARK, sourcePrints } from './courses.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const exists = f => fs.existsSync(path.join(root, f));
const problems = [], notes = [], passed = [];
const problem = m => problems.push(m), note = m => notes.push(m), ok = m => passed.push(m);
// today on this computer's own calendar (the site compares course dates the same way, in the visitor's day)
const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

// ---------- 1. Sources ----------
const js = read('src/theme.js'), css = read('src/theme.css');
{
  const ctl = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.exec(js);
  if (ctl) { problem(`src/theme.js holds an invisible control character (code ${ctl[0].charCodeAt(0)}) on line ${js.slice(0, ctl.index).split('\n').length}. It usually comes from a "\\b" typed through a shell. Retype that line.`); }
  else { ok('theme.js has no invisible control characters'); }
  if (js.split(COURSE_MARK).length !== 2) { problem('src/theme.js must hold the course marker ' + COURSE_MARK + ' exactly once.'); }
  try { execFileSync(process.execPath, ['--check', path.join(root, 'src/theme.js')], { stdio: 'pipe' }); ok('theme.js parses'); }
  catch (e) { problem('src/theme.js does not parse: ' + String(e.stderr || e.message).split('\n').slice(0, 4).join(' ')); }
  if (/@main\/(live|test)\/theme/.test(js)) { problem('src/theme.js loads a theme file from "@main": the live site must only ever load an exact release.'); }

  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const amp = /[&<]/.exec(bare);
  if (amp) { problem(`src/theme.css holds "${amp[0]}" outside a comment (line ${css.slice(0, css.indexOf(amp[0])).split('\n').length} or later). ChabadOne and the build do not accept it.`); }
  else { ok('theme.css has no & or < outside comments'); }
  const open = (bare.match(/{/g) || []).length, close = (bare.match(/}/g) || []).length;
  if (open !== close) { problem(`src/theme.css has ${open} opening and ${close} closing braces: a rule is not closed.`); }
  else { ok(`theme.css braces balance (${open} rules and blocks)`); }
  const ctlCss = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.exec(css);
  if (ctlCss) { problem('src/theme.css holds an invisible control character.'); }
}

// ---------- 2. The course list ----------
let courses = {};
try {
  courses = readCourses(root);
  const { problems: bad, index } = courseIndex(root);
  bad.forEach(problem);
  if (!bad.length) { ok(`course list: ${Object.keys(index).length} courses, every one with page, kind, dates and state`); }
  for (const [slug, c] of Object.entries(courses)) {
    const over = c.ends && today > c.ends, begun = c.starts && today >= c.starts;
    const days = c.starts ? Math.round((Date.parse(c.starts) - Date.parse(today)) / 864e5) : null;
    note(`course "${slug}": ${over ? 'finished ' + c.ends + ' (shows as a past course)' : begun ? 'in session until ' + c.ends : 'starts ' + c.starts + ' (in ' + days + ' days)'}${c.state === 'closed' && !over ? ', registration closed' : ''}`);
    if (!over && !c.menu) { note(`course "${slug}" has no "menu" name: the Learn menu will show the page's own title.`); }
    if (!over && !c.season) { note(`course "${slug}" has no "season" ("Winter 2027"): its past-course label will have none.`); }
    if (!over && c.state === 'open') {
      if (!c.lead) { note(`course "${slug}" has no "lead" (the hook): its strip on the Learn page will show the name only.`); }
      if (!c.bar) { note(`course "${slug}" has no "bar" (the short when-and-where line).`); }
      if (!(c.lessons || []).length) { note(`course "${slug}" has no lessons listed.`); }
    }
    for (const l of c.lessons || []) { if (l.text && /…\s*$|\.\.\.\s*$/.test(l.text)) { note(`course "${slug}", lesson "${l.title}": the description ends in "...". The guide says a lesson description is never cut short.`); } }
    const txt = JSON.stringify(c);
    if (/CE credit|continuing education/i.test(txt)) { note(`course "${slug}" mentions CE credits: the guide allows that only when this course really offers them.`); }
  }
} catch (e) { problem('src/course-pages.json cannot be read: ' + e.message); }

// ---------- 3. Dated items typed into theme.js ----------
{
  const m = /extraEvents:\s*\[([\s\S]*?)\n\s*\],/.exec(js), body = m ? m[1].split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n') : '';
  for (const d of body.match(/date:\s*"(\d{4}-\d{2}-\d{2})"/g) || []) {
    const day = /(\d{4}-\d{2}-\d{2})/.exec(d)[1];
    if (day < today) { note(`theme.js, extraEvents: an item dated ${day} has passed. It no longer shows; take it out when convenient.`); }
  }
}

// ---------- 4. This is a public repository ----------
{
  const OWN_EMAIL = /@(bhchabad\.org|example\.(com|org))$/i;   // the center's own public addresses
  const OWN_PHONES = ['248-949-6210', '248-882-4595'];          // the two numbers published on the Contact page
  const files = ['src/theme.js', 'src/theme.css', 'src/course-pages.json', 'loader/header.html', 'loader/footer.html']
    .concat(exists('pages') ? fs.readdirSync(path.join(root, 'pages')).map(f => 'pages/' + f) : [])
    .concat(exists('campaign') ? fs.readdirSync(path.join(root, 'campaign')).map(f => 'campaign/' + f) : [])
    .filter(f => exists(f) && fs.statSync(path.join(root, f)).isFile());
  let clean = true;
  for (const f of files) {
    const t = read(f);
    for (const e of new Set(t.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,}/g) || [])) {
      if (!OWN_EMAIL.test(e) && !/\.(png|jpg|jpeg|webp|svg|css|js)$/i.test(e) && !/^[\d.]+@/.test(e)) { clean = false; problem(`${f} holds the email address ${e}. This repository is public: only the center's own addresses belong in it.`); }
    }
    for (const p of new Set(t.match(/(?<![\d.])\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}(?!\d)/g) || [])) {
      if (!OWN_PHONES.includes(p.replace(/[() ]/g, '').replace(/\./g, '-'))) { clean = false; note(`${f} holds what looks like a phone number (${p}). Check that it is a public one.`); }
    }
  }
  if (clean) { ok(`no private-looking emails or phone numbers in ${files.length} published source files`); }
}

// ---------- 5. The test build ----------
function versionOf(f) { const m = /^\/\* BH Chabad theme v(\d{8}\.\d{4}) \*\//.exec(read(f)); return m ? m[1] : ''; }
function checkFolder(dir, strict) {
  const say = strict ? problem : note;
  const need = ['theme.min.css', 'theme.min.js', 'VERSION', 'course-pages.json'];
  const gone = need.filter(f => !exists(dir + '/' + f));
  if (gone.length) { say(`${dir}/ is missing ${gone.join(', ')}. Run: node tools/build.mjs test`); return ''; }
  const v = read(dir + '/VERSION').trim(), vc = versionOf(dir + '/theme.min.css'), vj = versionOf(dir + '/theme.min.js');
  if (v !== vc || v !== vj) { say(`${dir}/ mixes versions: VERSION ${v}, stylesheet ${vc || 'none'}, script ${vj || 'none'}. Build again.`); }
  else { ok(`${dir}/ is one version: ${v}`); }
  const built = read(dir + '/theme.min.js');
  if (/[&<]/.test(read(dir + '/theme.min.css').replace(/^\/\*.*?\*\//, ''))) { say(`${dir}/theme.min.css holds & or <.`); }
  if (built.includes(']]>') || /<\/script/i.test(built)) { say(`${dir}/theme.min.js holds "]]>" or "</script".`); }
  return v;
}
{
  const v = checkFolder('test', true);
  if (v) {
    const built = read('test/theme.min.js');
    if (built.includes('@@COURSES')) { problem('test/theme.min.js still holds the empty course marker: it was not built by tools/build.mjs.'); }
    const missing = Object.entries(courses).filter(([slug, c]) => !built.includes(`page:"${c.page}"`) && !built.includes(`"page":"${c.page}"`)).map(([slug]) => slug);
    if (missing.length) { problem(`test/theme.min.js does not know these courses: ${missing.join(', ')}. Build again.`); }
    else { ok('the built script knows every course in the list'); }
    const packed = JSON.parse(read('test/course-pages.json')), src = JSON.parse(read('src/course-pages.json'));
    delete src._about;
    if (JSON.stringify(packed) !== JSON.stringify(src)) { problem('test/course-pages.json is not the current course list. Build again.'); }
    if (exists('test/BUILD.json')) {
      const b = JSON.parse(read('test/BUILD.json')), now = sourcePrints(root);
      const stale = Object.keys(now).filter(f => (b.sources || {})[f] !== now[f]);
      if (stale.length) { problem(`test/ (v${b.version}) is older than ${stale.join(', ')}. Run: node tools/build.mjs test`); }
      else { ok('test/ was built from the sources as they are now'); }
    } else { note('test/BUILD.json is missing, so this check cannot tell whether test/ is older than the sources. Build again to create it.'); }
  }
}

// ---------- 6. The release the site is pinned to (--live) ----------
if (process.argv.includes('--live')) {
  const m = /var LIVE = "([0-9a-f]{40})";/.exec(read('loader/header.html'));
  if (!m) { problem('loader/header.html has no `var LIVE = "..."` line.'); }
  else {
    let pinned = '';
    try { pinned = execFileSync('git', ['show', m[1] + ':live/VERSION'], { cwd: root, stdio: 'pipe' }).toString().trim(); } catch (e) {}
    const here = checkFolder('live', false);
    note(`loader/header.html pins the site to release ${pinned || '(commit not found here: git pull?)'} (commit ${m[1].slice(0, 7)}). ChabadOne's header code must hold the same id.`);
    if (pinned && here && pinned !== here) { note(`live/ in this folder is ${here}: a promote that is not pinned yet. Visitors still get ${pinned} until the id is changed in ChabadOne (CLAUDE.md, "Releasing to the live site").`); }
    const tv = exists('test/VERSION') ? read('test/VERSION').trim() : '';
    if (tv && here && tv !== here) { note(`test/ is ${tv}, live/ is ${here}: a change is waiting in test for Levi's yes.`); }
  }
}

// ---------- Report ----------
const line = s => console.log(s);
line('');
line(`Pre-release check, ${today}`);
line('');
passed.forEach(m => line('  ok       ' + m));
notes.forEach(m => line('  NOTE     ' + m));
problems.forEach(m => line('  PROBLEM  ' + m));
line('');
line(problems.length ? `${problems.length} problem${problems.length > 1 ? 's' : ''}: do not release.` : `No problems${notes.length ? ', ' + notes.length + ' note' + (notes.length > 1 ? 's' : '') + ' to read' : ''}.`);
line('');
process.exitCode = problems.length ? 1 : 0;
