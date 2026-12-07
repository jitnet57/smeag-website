#!/usr/bin/env node
/**
 * Import the legacy smeag.com pages into this app, keeping the original look.
 *
 *   node tools/import-legacy.mjs <mirror-dir>
 *
 * <mirror-dir> holds "<old-path>.php.html" pages and the site's assets (css, images, fonts).
 * Output (all generated, safe to re-run):
 *   public/legacy/**            copied assets (no JavaScript is copied)
 *   public/legacy/_gen/*.css    <style> blocks and converted style="" attributes
 *   views/legacy/header.njk, footer.njk, pages/<slug>.njk
 *   src/legacy-manifest.json    routes, titles and stylesheet order per page
 *
 * Security transforms: every <script>, inline event handler, javascript: URL, comment,
 * third-party tracking/chat widget and Facebook iframe is removed; style="" becomes classes so
 * the strict CSP (no 'unsafe-inline') still holds; plain-HTTP iframes go through a sandboxed proxy.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MIRROR = path.resolve(process.argv[2] || '');
if (!process.argv[2]) {
  console.error('usage: node tools/import-legacy.mjs <mirror-dir>');
  process.exit(2);
}
const PUB = path.join(ROOT, 'public/legacy');
const GEN = path.join(PUB, '_gen');
const VIEWS = path.join(ROOT, 'views/legacy');
await fs.rm(GEN, { recursive: true, force: true });
await fs.rm(path.join(VIEWS, 'pages'), { recursive: true, force: true });

const exists = async (p) => fs.access(p).then(() => true, () => false);

// ---------- discover pages ----------
async function walk(dir, out = []) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else out.push(path.relative(MIRROR, p).split(path.sep).join('/'));
  }
  return out;
}
const files = await walk(MIRROR);
// smeag_loadNN.php were fragments the old homepage pulled in with jQuery .load(); we inline them.
const FRAGMENT = /^smeag_load(\d+)\.php\.html$/;
const pageFiles = files.filter((f) => f.endsWith('.php.html') && !FRAGMENT.test(f));
const fragments = new Map(files.filter((f) => FRAGMENT.test(f)).map((f) => [`#load${f.match(FRAGMENT)[1].slice(-1)}`, f]));
const assetFiles = new Set(files.filter((f) => !f.endsWith('.html') && !/\.(js|php)$/i.test(f)));

const slugOf = (oldPath) => oldPath.replace(/\.php$/, '');
const routeOf = (slug) => (slug === 'index' ? '/' : `/${slug}`);
const ROUTES = new Map(pageFiles.map((f) => {
  const old = f.replace(/\.html$/, '');
  return [old, routeOf(slugOf(old))];
}));

// ---------- URL rewriting ----------
const EXTERNAL_CSS = [
  [/font-awesome\/5\.15\.\d\/css\/all\.min\.css$/, '/vendor/fa/css/all.min.css'],
  [/^css\/all\.min\.css$/, '/vendor/fa/css/all.min.css'],
  [/maxcdn\.bootstrapcdn\.com\/bootstrap\/3\.3\.6\/css\/bootstrap\.min\.css$/, '/vendor/bootstrap/css/bootstrap.min.css'],
  [/fonts\.googleapis\.com\/css\?family=Montserrat/, '/static/css/legacy-fonts.css'],
];
const GOOGLE_FORM = /docs\.google\.com\/forms\//;
const SMEADMIN = /^https?:\/\/(?:www\.)?smeadmin\.com\/SMEAG\/([a-z_]+)\.php$/i;
const INFO_BOARD = /^https?:\/\/info\.smeag\.com\/(smeag_bod\/en_epilogue(?:_video)?\/sm_list\.php)(\?[^#]*)?$/i;

function resolveOld(ref, pageOld) {
  // -> old-site absolute path without leading slash, or null if external/odd
  if (/^(https?:)?\/\//i.test(ref)) {
    const m = ref.match(/^(?:https?:)?\/\/(?:www\.)?smeag\.com(\/[^?#]*)?/i);
    if (!m) return null;
    ref = m[1] || '/';
  }
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return null;
  let p;
  try {
    p = decodeURIComponent(path.posix.normalize(path.posix.join(clean.startsWith('/') ? '/' : path.posix.dirname('/' + pageOld), clean)));
  } catch {
    return null;
  }
  return p.replace(/^\/+/, '');
}

const report = { unknownPhp: new Set(), missingAssets: new Set() };
const ROUTE_SET = new Set(ROUTES.values());

function rewriteHref(ref, pageOld) {
  ref = (ref || '').trim();
  if (!ref || ref.startsWith('#')) return ref;
  if (/^\s*(javascript|vbscript|data):/i.test(ref)) return '#';
  if (/^(mailto|tel):/i.test(ref)) return ref;
  if (GOOGLE_FORM.test(ref)) return '/contact-us/contact'; // own secure inquiry form replaces the Google Form
  if (ROUTE_SET.has(ref.split('#')[0])) return ref; // already one of our routes
  const old = resolveOld(ref, pageOld);
  if (old === null) return ref.replace(/^http:\/\/(?=[^/]*smeagschool\.com)/i, 'https://');
  const hash = ref.includes('#') ? '#' + ref.split('#')[1] : '';
  if (old === '' || old === 'index.php') return '/' + hash;
  if (ROUTES.has(old)) return ROUTES.get(old) + hash;
  if (old.endsWith('.php')) {
    // Old pages sometimes used wrong relative paths (e.g. contact-us/campus/x.php): match by tail.
    const tail = old.split('/').slice(-2).join('/');
    const fix = [...ROUTES.keys()].find((k) => k.endsWith('/' + tail) || k === tail);
    if (fix) return ROUTES.get(fix) + hash;
    report.unknownPhp.add(old);
    const listing = ROUTES.get(old.replace(/_(view|detail|read)\.php$/, '.php'));
    return listing || '#';
  }
  return assetUrl(old);
}

function assetUrl(old) {
  if (!assetFiles.has(old)) report.missingAssets.add(old);
  return '/legacy/' + old.split('/').map(encodeURIComponent).join('/');
}

function rewriteCssUrls(css, baseOld) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (all, q, u) => {
    if (/^(data:|https?:|\/\/|#)/i.test(u)) return /^http:/i.test(u) ? 'none' : all; // no mixed content
    const old = resolveOld(u, baseOld);
    return old ? `url("${assetUrl(old)}")` : all;
  });
}

// ---------- style="" -> generated classes ----------
const inlineRules = new Map(); // css -> class
function styleToClass(style, pageOld) {
  const decls = style.split(';').map((d) => d.trim()).filter((d) => d.includes(':'))
    .map((d) => {
      const i = d.indexOf(':');
      const prop = d.slice(0, i).trim().toLowerCase();
      let val = rewriteCssUrls(d.slice(i + 1).trim(), pageOld);
      if (!/!important$/i.test(val)) val += ' !important'; // inline styles beat stylesheet rules
      return `${prop}:${val}`;
    });
  if (!decls.length) return null;
  const css = decls.join(';');
  if (!inlineRules.has(css)) inlineRules.set(css, 'ls-' + createHash('sha1').update(css).digest('hex').slice(0, 8));
  return inlineRules.get(css);
}

// ---------- per-page transform ----------
const NAV_KEYS = [
  [/^\/$/, 'home'], [/^\/about_us\//, 'about'], [/^\/campus\//, 'campus'], [/^\/course\//, 'course'],
  [/^\/student-service\//, 'service'], [/^\/contact-us\//, 'contact'],
];
const navKeyOf = (route) => (NAV_KEYS.find(([re]) => re.test(route)) || [])[1] || '';

function sanitize($, pageOld) {
  $('script, noscript, meta, base, object, embed, applet').remove();
  $('#preloader, #google_translate_element2, #fb-root, .fb-customerchat, #fb-customer-chat, .g-recaptcha').remove();
  $('*').contents().filter((_, n) => n.type === 'comment').remove();
  $('[class*="g-recaptcha"]').remove();

  $('iframe').each((_, el) => {
    const $el = $(el);
    const src = $el.attr('src') || '';
    const m = src.match(SMEADMIN);
    if (/facebook\.com/i.test(src) || /google\.com\/maps\/place/i.test(src)) return void $el.remove();
    if (GOOGLE_FORM.test(src)) return void $el.replaceWith('<p class="legacy-form-link"><a class="el-btn-regular" href="/contact-us/contact">Inquire Now</a></p>');
    if (m) {
      $el.attr('src', `/embed/smeadmin/${m[1].toLowerCase()}`);
      $el.attr('sandbox', 'allow-forms allow-scripts');
      $el.attr('referrerpolicy', 'no-referrer');
      return undefined;
    }
    const board = src.match(INFO_BOARD);
    if (board) {
      // Review / travel / food / video boards on info.smeag.com (HTTP only) -> sandboxed proxy
      $el.attr('src', `/embed/info/${board[1]}${(board[2] || '').replace(/ /g, '%20')}`);
      $el.attr('sandbox', 'allow-forms allow-scripts');
      $el.attr('referrerpolicy', 'no-referrer');
      return undefined;
    }
    const yt = src.match(/^(?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,20})/i);
    if (yt) {
      // Privacy-enhanced embed: no YouTube cookies until the visitor plays the video.
      $el.attr('src', `https://www.youtube-nocookie.com/embed/${yt[1]}`);
      $el.attr('loading', 'lazy');
      $el.attr('allow', 'encrypted-media; picture-in-picture; fullscreen');
      $el.attr('referrerpolicy', 'strict-origin-when-cross-origin');
      return undefined;
    }
    if (/^https:\/\/www\.google\.com\/maps\/embed/i.test(src)) {
      $el.attr('loading', 'lazy');
      $el.attr('referrerpolicy', 'no-referrer-when-downgrade');
      return undefined;
    }
    return void $el.remove(); // anything else is not allowed by CSP anyway
  });

  $('*').each((_, el) => {
    for (const name of Object.keys(el.attribs || {})) {
      if (/^on/i.test(name) || name === 'srcdoc' || name === 'formaction') $(el).removeAttr(name);
    }
  });

  $('[data-src]').each((_, el) => {
    const $el = $(el);
    if (!$el.attr('src') || /loader|blank|preloader/i.test($el.attr('src'))) $el.attr('src', $el.attr('data-src'));
    $el.removeAttr('data-src');
  });
  $('img').each((_, el) => { if (!$(el).attr('loading')) $(el).attr('loading', 'lazy'); });

  $('[href]').each((_, el) => $(el).attr('href', rewriteHref($(el).attr('href'), pageOld)));
  for (const attr of ['src', 'data-thumb', 'poster', 'data-lazyload', 'data-bg']) {
    $(`[${attr}]`).each((_, el) => {
      if (el.tagName === 'iframe') return;
      const v = ($(el).attr(attr) || '').trim();
      if (!v || /^(data:|https:)/i.test(v)) return;
      if (/^http:/i.test(v) && !/smeag\.com/i.test(v)) return void $(el).attr(attr, v.replace(/^http:/i, 'https:'));
      const old = resolveOld(v, pageOld);
      if (old !== null) $(el).attr(attr, assetUrl(old));
    });
  }
  $('a[target="_blank"]').attr('rel', 'noopener noreferrer');
  $('form').each((_, el) => { $(el).attr('action', '#'); }); // forms are re-implemented explicitly

  // The old slider was hidden until Revolution Slider ran; our own script handles it now.
  $('#rev_slider_1').removeAttr('style');

  $('[style]').each((_, el) => {
    const cls = styleToClass($(el).attr('style'), pageOld);
    $(el).removeAttr('style');
    if (cls) $(el).addClass(cls);
  });
}

function njkSafe(html) {
  // Content is static: make sure nothing in it is interpreted as template syntax.
  return `{% raw %}${html.replaceAll('{% endraw %}', '')}{% endraw %}`;
}

const manifest = {};
let headerHtml = null;
let footerHtml = null;

for (const file of pageFiles.sort()) {
  const pageOld = file.replace(/\.html$/, '');
  const slug = slugOf(pageOld);
  const route = ROUTES.get(pageOld);
  const html = await fs.readFile(path.join(MIRROR, file), 'utf8');
  const $ = cheerio.load(html); // parse5: same tree a browser builds
  if (slug === 'index') {
    for (const [sel, frag] of fragments) $(sel).html(await fs.readFile(path.join(MIRROR, frag), 'utf8'));
  }
  const title = $('title').first().text().trim() || 'SMEAG GLOBAL EDUCATION';

  // Stylesheet order exactly as the page had it (links and <style> blocks interleaved).
  // Each <style> block stays its own stylesheet: some contain junk (e.g. "--->") that would
  // swallow the next rule if blocks were concatenated. Files are named by content hash, so a
  // block shared by many pages is one cacheable file.
  const css = [];
  for (const el of $('link[rel~="stylesheet"], style').toArray()) {
    if (el.tagName === 'style') {
      const text = rewriteCssUrls($(el).text().replace(/<\/?[a-z][^>]*>/gi, ''), pageOld).trim();
      if (!text) continue;
      const name = `s-${createHash('sha1').update(text).digest('hex').slice(0, 12)}.css`;
      await fs.mkdir(GEN, { recursive: true });
      await fs.writeFile(path.join(GEN, name), text + '\n');
      css.push(`/legacy/_gen/${name}`);
      continue;
    }
    const href = $(el).attr('href') || '';
    const resolved = /^(https?:)?\/\//i.test(href) ? '' : resolveOld(href, pageOld) || '';
    const ext = EXTERNAL_CSS.find(([re]) => re.test(href) || re.test(resolved));
    let url = null;
    if (ext) url = ext[1];
    else if (!/^(https?:)?\/\//i.test(href)) {
      const old = resolveOld(href, pageOld);
      if (old && assetFiles.has(old)) url = assetUrl(old);
      else if (old) report.missingAssets.add(old);
    }
    if (url && !css.includes(url)) css.push(url);
  }
  $('link, style, title').remove();

  sanitize($, pageOld);
  // The old contact form (reCAPTCHA + PHP mailer) is replaced by our own secure form, same markup.
  $('form#cform').replaceWith('<!--CONTACT_FORM-->');

  const header = $('header#header').first();
  const footer = $('footer').last();
  if (!header.length || !footer.length) throw new Error(`${file}: header/footer not found`);
  // Inside <header> the old pages put shared navigation (.header-body) plus page-specific parts
  // (homepage slider, sub-page banners). The CSS targets "header .rev_slider_wrapper" etc., so the
  // page part must stay inside <header>: it goes to pages/<slug>.header.njk and is included there.
  const headerExtra = header.children().not('.header-body').toArray().map((n) => $.html(n)).join('').trim();
  if (slug === 'index') {
    headerHtml = $.html(header);
    footerHtml = $.html(footer);
  }

  // Everything between header and footer (in document order) is this page's content.
  // Some legacy pages nest <footer> inside unclosed <div>s; cutting by markers keeps the same
  // tree the browser built, and the browser closes the open elements again.
  header.replaceWith('<!--LEGACY-HEADER-->');
  footer.replaceWith('<!--LEGACY-FOOTER-->');
  const bodyHtml = $('body').html();
  const start = bodyHtml.indexOf('<!--LEGACY-HEADER-->') + '<!--LEGACY-HEADER-->'.length;
  const end = bodyHtml.indexOf('<!--LEGACY-FOOTER-->');
  const content = bodyHtml.slice(start, end).trim();

  await fs.mkdir(path.join(VIEWS, 'pages', path.dirname(slug)), { recursive: true });
  await fs.writeFile(path.join(VIEWS, 'pages', `${slug}.njk`),
    njkSafe(content).replace('<!--CONTACT_FORM-->', '{% endraw %}{% include "legacy/contact-form.njk" %}{% raw %}') + '\n');
  await fs.writeFile(path.join(VIEWS, 'pages', `${slug}.header.njk`), njkSafe(headerExtra) + '\n');
  manifest[route] = { slug, title, css, nav: navKeyOf(route) };
  console.log(`page ${route.padEnd(42)} css=${css.length}`);
}

// ---------- shared header / footer ----------
function templatizeHeader(html) {
  const $ = cheerio.load(html, null, false);
  // Active menu item is decided per request instead of being hard-coded on "Home".
  $('ul.navbar-nav').first().children('li').each((_, li) => {
    const $li = $(li);
    $li.removeClass('active');
    if (!$li.attr('class')) $li.removeAttr('class');
    const href = $li.children('a').first().attr('href') || '';
    const key = navKeyOf(href.startsWith('/') ? href : '/none');
    if (key) $li.attr('data-nav', key);
  });
  // Translate menu: plain links to a server route (no third-party script on the page).
  $('ul.dropdown img.flag').each((_, img) => {
    const a = $(img).closest('a');
    const lang = { Arabic: 'ar', 'Chinese (Simplified)': 'zh-CN', 'Chinese (Traditional)': 'zh-TW', English: 'en', Indonesian: 'id', Italian: 'it', Japanese: 'ja', Korean: 'ko', Mongolian: 'mn', Russian: 'ru', Spanish: 'es', Thai: 'th', Vietnamese: 'vi' }[$(img).attr('alt')];
    if (lang) a.attr('href', `__TR_${lang}__`).attr('rel', 'nofollow');
  });
  $('header#header').children().not('.header-body').remove();
  $('header#header').append('__HEADER_EXTRA__');
  let out = $.html();
  out = njkSafe(out)
    .replace(/data-nav="(\w+)"/g, (m, k) => `{% endraw %}{% if nav == '${k}' %}class="active"{% endif %}{% raw %}`)
    .replace('__HEADER_EXTRA__', '{% endraw %}{% include headerView %}{% raw %}')
    .replace(/__TR_([\w-]+)__/g, (m, l) => `{% endraw %}/translate/${l}?from={{ currentPath | urlencode }}{% raw %}`);
  return out;
}

await fs.writeFile(path.join(VIEWS, 'header.njk'), templatizeHeader(headerHtml) + '\n');
await fs.writeFile(path.join(VIEWS, 'footer.njk'),
  njkSafe(footerHtml).replace(/Copyright 2018/, '{% endraw %}Copyright {{ year() }}{% raw %}') + '\n');

await fs.mkdir(GEN, { recursive: true });
await fs.writeFile(path.join(GEN, 'inline.css'),
  [...inlineRules].map(([css, cls]) => `.${cls}{${css}}`).join('\n') + '\n');
await fs.writeFile(path.join(ROOT, 'src/legacy-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// ---------- copy assets (no scripts) ----------
let copied = 0;
for (const a of assetFiles) {
  const dst = path.join(PUB, a);
  await fs.mkdir(path.dirname(dst), { recursive: true });
  await fs.copyFile(path.join(MIRROR, a), dst);
  copied++;
}

console.log(`\n${Object.keys(manifest).length} pages, ${inlineRules.size} inline style classes, ${copied} assets copied`);
console.log(`unknown .php links (mapped to listing or #): ${[...report.unknownPhp].slice(0, 30).join(', ') || 'none'}`);
console.log(`referenced but missing on the old server: ${report.missingAssets.size}`);
if (!(await exists(path.join(ROOT, 'public/vendor/bootstrap-3.3.6/css/bootstrap.min.css')))) console.warn('warning: vendored Bootstrap 3.3.6 CSS missing');
