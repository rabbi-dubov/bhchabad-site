#!/usr/bin/env node
// Builds the site's script and stylesheet (build.py is retired: it does not know the course list).
//   node tools/build.mjs test      -> test/theme.min.css + test/theme.min.js + VERSION + course-pages.json
//   node tools/build.mjs promote   -> copy test/ to live/ (runs tools/check.mjs first and stops if it finds a problem)
// A release also needs the commit id in ChabadOne's header code: CLAUDE.md, "Releasing to the live site".
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { courseIndex, COURSE_MARK, sourcePrints } from './courses.mjs';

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

function buildJs() {
  const out = path.join(root, 'test', '.theme.tmp.js'), tmpSrc = path.join(root, 'test', '.theme.src.tmp.js');
  // The course list is written into the script at its marker (see tools/courses.mjs). A course with a missing
  // or wrong fact stops the build: better here than a page that quietly shows the wrong thing.
  const MARK = COURSE_MARK, { index, problems } = courseIndex(root);
  if (problems.length) { throw new Error(['The course list needs fixing:'].concat(problems).join(String.fromCharCode(10) + '  ')); }
  const src = fs.readFileSync(path.join(root, 'src/theme.js'), 'utf8');
  if (src.split(MARK).length !== 2) { throw new Error('theme.js must hold the course marker ' + MARK + ' exactly once'); }
  fs.mkdirSync(path.join(root, 'test'), { recursive: true });
  fs.writeFileSync(tmpSrc, src.replace(MARK, () => JSON.stringify(index)));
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
  // Tanya lessons (theme.js tanyaLessons): data/tanya-lessons.json packed to one short row per lesson:
  // [number, date, title, minutes, Spotify episode id, YouTube video id]. Lessons published after the file was
  // collected are read from the podcast's own feed in the visitor's browser, so this needs no weekly update.
  const tanyaSrc = path.join(root, 'data/tanya-lessons.json');
  if (fs.existsSync(tanyaSrc)) {
    const t = JSON.parse(fs.readFileSync(tanyaSrc, 'utf8'));
    const id = (u, re) => { const m = re.exec(u || ''); return m ? m[1] : ''; };
    const row = l => [l.n, l.date, l.title, l.minutes || 0, id(l.spotify, /episode\/([A-Za-z0-9]+)/), id(l.youtube, /[?&]v=([\w-]{6,})/)];
    const packed = { show: { spotify: t.show.spotify, apple: t.show.apple, youtube: t.show.youtubePlaylist }, feed: t.show.rss, lessons: t.lessons.map(row), other: (t.other || []).map(row) };
    for (const r of packed.lessons.concat(packed.other)) { if (!r[2] || !/^\d{4}-\d{2}-\d{2}$/.test(r[1])) { throw new Error('data/tanya-lessons.json: a lesson without a title or date: ' + JSON.stringify(r)); } }
    fs.writeFileSync(path.join(dir, 'tanya-lessons.json'), JSON.stringify(packed) + '\n');
  }
  // fingerprints of the sources this build was made from, so tools/check.mjs can tell a stale build
  fs.writeFileSync(path.join(dir, 'BUILD.json'), JSON.stringify({ version: ver, sources: sourcePrints(root) }, null, 2) + '\n');
  console.log('test/ version', ver);
} else if (mode === 'promote') {
  // the pre-release check must pass before anything is copied to live/ (node tools/check.mjs shows the list)
  try { execFileSync(process.execPath, [path.join(root, 'tools/check.mjs')], { cwd: root, stdio: 'inherit' }); }
  catch (e) { console.error('\nNot promoted: fix the problems above, build again, then promote.'); process.exit(1); }
  for (const f of ['theme.min.css', 'theme.min.js', 'VERSION', 'course-pages.json', 'BUILD.json', 'tanya-lessons.json']) {
    if (fs.existsSync(path.join(root, 'test', f))) { fs.copyFileSync(path.join(root, 'test', f), path.join(root, 'live', f)); }
  }
  console.log('live/ now =', fs.readFileSync(path.join(root, 'live/VERSION'), 'utf8').trim());
} else {
  console.log('usage: node tools/build.mjs test|promote');
  process.exit(1);
}
