import express, { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';

/*
 * Two legacy systems the old pages framed are only reachable over plain HTTP:
 *   - smeadmin.com/SMEAG/*      tuition calculator, admission dates, agency lists
 *   - info.smeag.com/smeag_bod/* the review / travel / food / video boards
 * An HTTPS page cannot frame HTTP content, so we fetch allowlisted paths server-side and serve
 * them inside sandboxed iframes. The sandbox gives the frame an opaque origin: its scripts cannot
 * read our cookies, storage or parent page. Only /embed responses get this relaxed CSP, and the
 * main site's script-src is limited to /static/js/, so proxied scripts never run on our pages.
 */
export const embed = Router();
// Pages are rate limited; static assets are served from the cache below instead (a board view
// pulls in ~50 assets, which would trip a per-request limit for normal visitors).
const pageLimiter = rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false });

// In-memory cache for proxied static assets: protects the old servers from being hammered
// through us and keeps repeat views fast. Bounded by total size; oldest entries go first.
const CACHE_MAX_BYTES = 64 * 1024 * 1024;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const assetCache = new Map(); // key -> { at, type, buf }
let cacheBytes = 0;
function cacheGet(key) {
  const hit = assetCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) { assetCache.delete(key); cacheBytes -= hit.buf.length; return null; }
  return hit;
}
function cachePut(key, type, buf) {
  if (buf.length > 8 * 1024 * 1024) return;
  if (assetCache.has(key)) return;
  assetCache.set(key, { at: Date.now(), type, buf });
  cacheBytes += buf.length;
  for (const [k, v] of assetCache) {
    if (cacheBytes <= CACHE_MAX_BYTES) break;
    assetCache.delete(k);
    cacheBytes -= v.buf.length;
  }
}

// Inside a sandbox the document origin is opaque, so 'self' would match nothing: name our origin.
const SITE = new URL(config.siteUrl).origin;
const STATIC = /\.(css|js|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|eot)$/i;

const UPSTREAMS = {
  smeadmin: {
    base: 'http://smeadmin.com/SMEAG/',
    page: /^smeag_(tuitionfee|admissiondate|agency)_[a-z]{2}(\.php)?$/,
    asset: /^js\/(?:images\/)?[\w.-]+\.(css|png|gif|jpe?g)$/,
    scripts: ['https://ajax.googleapis.com'],
  },
  info: {
    base: 'http://info.smeag.com/',
    page: /^smeag_bod\/en_epilogue(_video)?\/sm_(list|view)\.php$/,
    asset: /^(assets|smeag_bod\/(node_modules|file_upload|image|images|upload)|smeag_bod\/en_epilogue(_video)?\/(upload|image|images))\/[\w./ %()-]+$/,
    scripts: ['https://ajax.googleapis.com'],
  },
};

const csp = (u) => [
  'sandbox allow-forms allow-scripts',
  "default-src 'none'",
  `script-src 'unsafe-inline' 'unsafe-eval' ${SITE} ${u.scripts.join(' ')}`,
  `style-src ${SITE} 'unsafe-inline' https://fonts.googleapis.com`,
  `font-src ${SITE} https://fonts.gstatic.com data:`,
  `img-src ${SITE} data: https://img.youtube.com https://i.ytimg.com`,
  'frame-src https://www.youtube-nocookie.com https://www.youtube.com',
  `form-action ${SITE}`,
  "frame-ancestors 'self'",
  "base-uri 'none'",
].join('; ');

function cleanQuery(q) {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(q || {})) {
    if (!/^[\w[\]]{1,40}$/.test(k)) continue;
    for (const item of [].concat(v)) if (typeof item === 'string' && item.length <= 100) out.append(k, item);
  }
  return out;
}

// Agency lists must not show agencies' phone numbers: students contact SMEAG, not the agency.
//   _kr: a PHONE column (header cell + every width=15% cell)
//   _jp: a "TEL : ..." row under each agency
function stripAgencyPhones(html) {
  return html
    .replace(/<th[^>]*>(?:(?!<th)[\s\S])*?PHONE[\s\S]*?<\/t[dh]>/gi, '')
    .replace(/<td[^>]*width=["']?15%[^>]*>[\s\S]*?<\/td>/gi, '')
    .replace(/<tr>\s*<td[^>]*>(?:<font[^>]*>)?\s*TEL\s*:[\s\S]*?<\/td>\s*<\/tr>/gi, '');
}

function rewriteHtml(html, name, path = '') {
  if (name === 'smeadmin' && /^smeag_agency_/.test(path)) html = stripAgencyPhones(html);
  return html
    // upgrade CDN links and drop analytics; the frame stays sandboxed either way
    .replace(/(["'(])(?:https?:)?\/\/ajax\.googleapis\.com\//g, '$1https://ajax.googleapis.com/')
    .replace(/(["'(])(?:https?:)?\/\/fonts\.googleapis\.com\//g, '$1https://fonts.googleapis.com/')
    .replace(/<script[^>]+googletagmanager\.com[^>]*><\/script>/gi, '')
    .replace(/(["'(])https?:\/\/(?:www\.)?youtube\.com\/embed\//g, '$1https://www.youtube-nocookie.com/embed/')
    // absolute links back into the same legacy system stay inside the proxy
    .replace(name === 'info' ? /https?:\/\/info\.smeag\.com\//g : /https?:\/\/(?:www\.)?smeadmin\.com\/SMEAG\//g, `/embed/${name}/`);
}

function assetType(path, upstreamType) {
  if (/\.css$/i.test(path)) return 'text/css';
  if (/\.js$/i.test(path)) return 'text/javascript';
  if (/^(image|font)\//i.test(upstreamType)) return upstreamType;
  const ext = path.split('.').pop().toLowerCase();
  return { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml',
    ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', eot: 'application/vnd.ms-fontobject' }[ext]
    || 'application/octet-stream';
}

function send(res, u, status, type, buf, isHtml) {
  res.status(status);
  res.set({
    'Content-Type': type,
    'Content-Security-Policy': csp(u),
    'Cache-Control': isHtml ? 'private, max-age=60' : 'public, max-age=86400',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'no-referrer',
    // Sandboxed frames have an opaque ("null") origin: they need CORP + CORS to use these files.
    'Cross-Origin-Resource-Policy': 'cross-origin',
    ...(isHtml ? {} : { 'Access-Control-Allow-Origin': '*' }),
  });
  return res.send(buf);
}

async function relay(req, res, next, name, path, { query, body, asset = false } = {}) {
  const u = UPSTREAMS[name];
  const key = `${name}:${path}`;
  if (asset) {
    const hit = cacheGet(key);
    if (hit) return send(res, u, 200, hit.type, hit.buf, false);
  }
  try {
    const url = new URL(path, u.base);
    if (!url.href.startsWith(u.base)) return next(); // no escaping the base path
    if (query) url.search = query.toString();
    const r = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'content-type': 'application/x-www-form-urlencoded' } : {},
      body,
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
    });
    if (r.status >= 300 && r.status < 400) return res.status(502).end();
    const upstreamType = r.headers.get('content-type') || '';
    let buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 8_000_000) return res.status(502).end();
    const status = r.ok ? 200 : r.status === 404 ? 404 : 502;
    if (!asset) {
      buf = Buffer.from(rewriteHtml(buf.toString('utf8'), name, path));
      return send(res, u, status, 'text/html; charset=utf-8', buf, true);
    }
    const type = assetType(path, upstreamType);
    if (status === 200) cachePut(key, type, buf);
    return send(res, u, status, type, buf, false);
  } catch (err) {
    return next(err);
  }
}

const form = express.urlencoded({ extended: false, limit: '4kb', parameterLimit: 40 });

embed.all(/^\/(smeadmin|info)\/(.+)$/, (req, res, next) => {
  const name = req.params[0];
  let path;
  try {
    path = decodeURIComponent(req.params[1]);
  } catch {
    return next();
  }
  const u = UPSTREAMS[name];
  if (path.includes('..') || path.includes('\\')) return next();
  const page = path.endsWith('.php') ? path : `${path}.php`;
  if (req.method === 'GET' || req.method === 'HEAD') {
    if (u.asset.test(path) && STATIC.test(path)) return relay(req, res, next, name, path, { asset: true });
    if (u.page.test(path)) return pageLimiter(req, res, () => relay(req, res, next, name, page, { query: cleanQuery(req.query) }));
    return next();
  }
  if (req.method === 'POST' && u.page.test(path)) {
    return pageLimiter(req, res, () => form(req, res, () => relay(req, res, next, name, page, { body: cleanQuery(req.body).toString() })));
  }
  return next();
});
