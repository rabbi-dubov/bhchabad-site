#!/usr/bin/env node
// Node twin of build.py for computers without Python (same output, same checks).
//   node tools/build.mjs test      -> test/theme.min.css + test/theme.min.js + VERSION   (seen with ?cc=test)
//   node tools/build.mjs promote   -> copy test/ to live/                                (seen by every visitor)
// After pushing, purge jsDelivr (see README).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const now = new Date();
const pad = n => String(n).padStart(2, '0');
const ver = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}.${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`;

function buildCss() {
  let css = fs.readFileSync(path.join(root, 'src/theme.css'), 'utf8');
  css = css.replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/\s*>\s*/g, '>')
    .replace(/;}/g, '}')
    .trim();
  if (/[&<]/.test(css)) { throw new Error('CSS must not contain & or <'); }
  return css;
}

// The course list (src/course-pages.json) is the one place a course's facts are typed. theme.js needs a few of
// them the moment it runs (which page is which course, its name in the menu, its dates), so a short index is
// written into the script here, at the marker /*@@COURSES*/{}/*@@*/. A course with a missing or wrong fact
// stops the build: better here than a page that quietly shows the wrong thing.
function courseIndex() {
  const { courses } = JSON.parse(fs.readFileSync(path.join(root, 'src/course-pages.json'), 'utf8'));
  const day = /^\d{4}-\d{2}-\d{2}$/, index = {}, seen = {};
  for (const [slug, c] of Object.entries(courses)) {
    const bad = m => { throw new Error(`course-pages.json, "${slug}": ${m}`); };
    if (!/^[a-z0-9-]+$/.test(slug)) { bad('the name may hold only small letters, digits and dashes'); }
    if (!/^\d{5,}$/.test(c.page || '')) { bad('"page" must be the ChabadOne page number'); }
    if (seen[c.page]) { bad(`page ${c.page} already belongs to "${seen[c.page]}"`); }
    seen[c.page] = slug;
    if (!c.title) { bad('"title" is missing'); }
    if (!c.kind) { bad('"kind" is missing (jli, rcs ...)'); }
    if (!day.test(c.starts || '') || !day.test(c.ends || '')) { bad('"starts" and "ends" must be dates like 2027-01-20'); }
    if (c.ends < c.starts) { bad('"ends" is before "starts"'); }
    if (!['open', 'closed'].includes(c.state)) { bad('"state" must be "open" or "closed"'); }
    const ev = /eventid=(\d+)/.exec(c.register || '');
    const event = ev ? ev[1] : (c.event ? String(c.event) : '');
    if (c.state === 'open' && !ev) { bad('an open course needs its "register" link (…register.asp?eventid=NUMBER)'); }
    if (c.em && !c.title.includes(c.em)) { bad(`"em" (${c.em}) is not a word of the title`); }
    index[slug] = { page: c.page, event, title: c.title, match: c.match || '', menu: c.menu || '', kind: c.kind, season: c.season || '', starts: c.starts, ends: c.ends, state: c.state };
  }
  return index;
}

function buildJs() {
  const out = path.join(root, 'test', '.theme.tmp.js'), tmpSrc = path.join(root, 'test', '.theme.src.tmp.js');
  const MARK = '/*@@COURSES*/{}/*@@*/';
  const src = fs.readFileSync(path.join(root, 'src/theme.js'), 'utf8');
  if (src.split(MARK).length !== 2) { throw new Error('theme.js must hold the course marker ' + MARK + ' exactly once'); }
  fs.mkdirSync(path.join(root, 'test'), { recursive: true });
  fs.writeFileSync(tmpSrc, src.replace(MARK, () => JSON.stringify(courseIndex())));
  try {
    execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'terser@5', 'test/.theme.src.tmp.js', '-c', '-m', '-o', out], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  } finally { fs.unlinkSync(tmpSrc); }
  const js = fs.readFileSync(out, 'utf8').trim();
  fs.unlinkSync(out);
  if (!js.includes('"starts"') && !js.includes('starts:')) { throw new Error('the course index did not reach the built script'); }
  if (js.includes(']]>') || js.toLowerCase().includes('</script')) { throw new Error('JS must not contain ]]> or </script'); }
  return js;
}

const mode = process.argv[2];
if (mode === 'test') {
  const dir = path.join(root, 'test');
  fs.mkdirSync(dir, { recursive: true });
  const css = buildCss(), js = buildJs();
  fs.writeFileSync(path.join(dir, 'theme.min.css'), `/* BH Chabad theme v${ver} */${css}\n`);
  fs.writeFileSync(path.join(dir, 'theme.min.js'), `/* BH Chabad theme v${ver} */${js}\n`);
  fs.writeFileSync(path.join(dir, 'VERSION'), ver + '\n');
  // course pages of the new look: one data file, checked and packed (theme.js coursePageNext fetches it)
  const courses = JSON.parse(fs.readFileSync(path.join(root, 'src/course-pages.json'), 'utf8'));
  delete courses._about;
  fs.writeFileSync(path.join(dir, 'course-pages.json'), JSON.stringify(courses) + '\n');
  console.log('test/ version', ver);
} else if (mode === 'promote') {
  for (const f of ['theme.min.css', 'theme.min.js', 'VERSION', 'course-pages.json']) {
    fs.copyFileSync(path.join(root, 'test', f), path.join(root, 'live', f));
  }
  console.log('live/ now =', fs.readFileSync(path.join(root, 'live/VERSION'), 'utf8').trim());
} else {
  console.log('usage: node tools/build.mjs test|promote');
  process.exit(1);
}
