// GEWEL static build.
// src/pages/**/*.html (front-matter + body) -> plain static HTML at the repo root.
// Output is dependency-free HTML: openable straight off the filesystem, crawlable, hand-editable.
// Run: npm run build

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const PAGES = path.join(SRC, 'pages');
const PARTIALS = path.join(SRC, 'partials');

const read = (p) => fs.readFileSync(p, 'utf8');

// ---- load layout + partials -------------------------------------------------
const layout = read(path.join(SRC, 'layout.html'));
const partials = Object.fromEntries(
  fs
    .readdirSync(PARTIALS)
    .filter((f) => f.endsWith('.html'))
    .map((f) => [path.basename(f, '.html'), read(path.join(PARTIALS, f))])
);

// ---- collect pages ----------------------------------------------------------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full);
    return e.isFile() && e.name.endsWith('.html') ? [full] : [];
  });
}

// ---- front-matter -----------------------------------------------------------
function parse(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: raw.slice(m[0].length) };
}

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// ---- render -----------------------------------------------------------------
const files = walk(PAGES);
let count = 0;

for (const file of files) {
  const rel = path.relative(PAGES, file).split(path.sep).join('/');
  const { meta, body } = parse(read(file));

  // depth -> relative prefix back to the site root, so pages work from any folder
  const depth = rel.split('/').length - 1;
  const base = depth === 0 ? '' : '../'.repeat(depth);

  let html = layout
    .replace(/\{\{>\s*(\w+)\s*\}\}/g, (_, name) => {
      if (!partials[name]) throw new Error(`Unknown partial "${name}" referenced by ${rel}`);
      return partials[name];
    })
    .replace('{{content}}', () => body);

  html = html
    .replace(/\{\{base\}\}/g, base)
    .replace(/\{\{title\}\}/g, escapeAttr(meta.title || 'GEWEL'))
    .replace(/\{\{desc\}\}/g, escapeAttr(meta.desc || ''))
    .replace(/\{\{nav\}\}/g, escapeAttr(meta.nav || ''));

  const leftover = html.match(/\{\{[^}]+\}\}/);
  if (leftover) throw new Error(`Unresolved placeholder ${leftover[0]} in ${rel}`);

  const out = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  count++;
  console.log('  ✓', rel);
}

// ---- static assets ----------------------------------------------------------
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
fs.copyFileSync(path.join(SRC, 'app.js'), path.join(ROOT, 'assets', 'app.js'));

console.log(`\nBuilt ${count} page(s) + assets/app.js`);
