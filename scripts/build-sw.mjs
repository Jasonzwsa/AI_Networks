// Writes dist/sw.js after `vite build`: lists every file the site needs offline and stamps a
// version derived from their contents, so each deploy that changes anything installs afresh.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const TEMPLATE = path.join(ROOT, 'scripts', 'sw-template.js');

// Needed only by the phone's installer while online, so not worth storing for offline use.
const SKIP = new Set([
  'sw.js',
  '_headers',
  '_redirects',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('build-sw: dist/index.html not found; run vite build first.');
  process.exit(1);
}

const files = walk(DIST)
  .map((f) => path.relative(DIST, f).split(path.sep).join('/'))
  .filter((f) => !SKIP.has(f) && !f.endsWith('.map'))
  .sort();

// Every chapter in the manifest must be on the list, or that chapter would be missing offline.
const manifest = JSON.parse(fs.readFileSync(path.join(DIST, 'data', 'manifest.json'), 'utf8'));
const missing = manifest.chapters.filter((c) => !files.includes(`data/chapters/${c.slug}.json`)).map((c) => c.slug);
if (missing.length) {
  console.error(`build-sw: chapters missing from dist: ${missing.join(', ')}`);
  process.exit(1);
}

const hash = crypto.createHash('sha256');
for (const f of files) {
  hash.update(f);
  hash.update(fs.readFileSync(path.join(DIST, f)));
}
const version = hash.digest('hex').slice(0, 12);
const urls = files.map((f) => '/' + f);

const sw = fs
  .readFileSync(TEMPLATE, 'utf8')
  .replace("'__VERSION__'", JSON.stringify(version))
  .replace('__PRECACHE__', JSON.stringify(urls, null, 2));
fs.writeFileSync(path.join(DIST, 'sw.js'), sw);

const bytes = files.reduce((n, f) => n + fs.statSync(path.join(DIST, f)).size, 0);
console.log(`build-sw: version ${version}, ${urls.length} files (${(bytes / 1048576).toFixed(1)} MB before compression) saved for offline use`);
