import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import nunjucks from 'nunjucks';
import { ApiDown } from './api.js';
import { config, requestOrigin } from './config.js';
import { MANIFEST, messageLocals } from './legacy.js';
import { admin } from './routes/admin.js';
import { chat } from './routes/chat.js';
import { embed } from './routes/embed.js';
import { pub } from './routes/public.js';
import { redirects } from './routes/redirects.js';

// Google Translate Element hosts (script, styles, images, XHR).
// The sha256 is the small inline bootstrap the widget injects; if Google ever changes it the
// Translate menu stops translating (CSP blocks it) — update the hash from the browser console error.
const GOOGLE_TRANSLATE_INLINE = "'sha256-R6kjt5FwTd5vAw94Q08NLDZsSaGTzg4NsdIfKtECSp0='";
const GOOGLE_TRANSLATE = ['https://translate.google.com', 'https://translate.googleapis.com', 'https://translate-pa.googleapis.com', 'https://www.gstatic.com'];

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.set('view engine', 'njk');

  const env = nunjucks.configure(path.join(root, 'views'), {
    autoescape: true, // every {{ }} is HTML-escaped
    express: app,
    noCache: !config.isProd,
  });
  env.addGlobal('year', () => new Date().getFullYear());
  env.addGlobal('cfg', { myInfoUrl: config.myInfoUrl, agencyPortalUrl: config.agencyPortalUrl });

  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        // Only our own script folder: proxied legacy JS under /embed can never run on site pages.
        // Per request, so it works on every host the site answers on (smeag.com and the vercel.app alias).
        // Plus Google Translate Element (Translate menu, public/js/translate.js). It works on networks that block
        // *.translate.goog, and it needs inline styles for its own UI.
        scriptSrc: [(req) => `${requestOrigin(req)}/static/js/`, ...GOOGLE_TRANSLATE, GOOGLE_TRANSLATE_INLINE],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://www.gstatic.com', 'https://translate.googleapis.com'],
        imgSrc: ["'self'", 'data:', ...GOOGLE_TRANSLATE, 'https://www.google.com', 'https://fonts.gstatic.com'],
        // Google Maps and YouTube (privacy-enhanced) embeds from the old pages, and our sandboxed sheet proxy.
        frameSrc: ["'self'", 'https://www.google.com', 'https://www.youtube-nocookie.com', 'https://translate.google.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        connectSrc: ["'self'", ...GOOGLE_TRANSLATE],
        // Chatbot voice: Hope mp3s from /static/voice, and AI answers read aloud (fetched, played from a blob: URL).
        mediaSrc: ["'self'", 'blob:'],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"],
        objectSrc: ["'none'"],
        ...(config.isProd ? { upgradeInsecureRequests: [] } : {}),
      },
    },
    strictTransportSecurity: config.isProd ? { maxAge: 63072000, includeSubDomains: true, preload: false } : false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginEmbedderPolicy: false,
  }));
  app.use((req, res, next) => {
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    next();
  });

  app.get('/healthz', (req, res) => res.json({ ok: true }));

  // Static files: own assets plus self-hosted fonts (no third-party requests).
  const stat = { maxAge: config.isProd ? '7d' : 0, index: false, dotfiles: 'deny', fallthrough: true };
  app.use('/static', express.static(path.join(root, 'public'), stat));
  app.use('/fonts/archivo', express.static(path.join(root, 'node_modules/@fontsource/archivo/files'), stat));
  app.use('/fonts/inter', express.static(path.join(root, 'node_modules/@fontsource/inter/files'), stat));
  app.use('/fonts/montserrat', express.static(path.join(root, 'node_modules/@fontsource/montserrat/files'), stat));
  app.use('/fonts/open-sans', express.static(path.join(root, 'node_modules/@fontsource/open-sans/files'), stat));
  // Legacy look: imported assets plus self-hosted Bootstrap 3.3.6 CSS and Font Awesome 5 (CSS + fonts only, no JS).
  app.use('/legacy', express.static(path.join(root, 'public/legacy'), stat));
  // Bootstrap 3.3.6 CSS + glyphicon fonts are vendored (its JS, which has known XSS issues, is not shipped).
  app.use('/vendor/bootstrap', express.static(path.join(root, 'public/vendor/bootstrap-3.3.6'), stat));
  app.use('/vendor/fa/css', express.static(path.join(root, 'node_modules/@fortawesome/fontawesome-free/css'), stat));
  app.use('/vendor/fa/webfonts', express.static(path.join(root, 'node_modules/@fortawesome/fontawesome-free/webfonts'), stat));

  // Sandboxed legacy sheets/boards (own allowlist and rate limit; a board view pulls in ~30 assets).
  app.use('/embed', embed);

  // Page/API requests are rate limited; static files above are not (a page pulls in ~40 assets).
  app.use(rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));

  app.use(express.urlencoded({ extended: false, limit: '16kb', parameterLimit: 30 }));
  app.use(cookieParser(config.cookieSecret));

  app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nSitemap: ${config.siteUrl}/sitemap.xml\n`));
  app.get('/.well-known/security.txt', (req, res, next) => {
    if (!config.securityContact) return next();
    const expires = new Date(Date.now() + 180 * 864e5).toISOString();
    return res.type('text/plain').send(`Contact: ${config.securityContact}\nExpires: ${expires}\nPreferred-Languages: en, ko\n`);
  });
  app.get('/sitemap.xml', (req, res) => {
    const urls = Object.keys(MANIFEST).map((p) => `<url><loc>${config.siteUrl}${p}</loc></url>`).join('');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  app.use(redirects);
  app.use('/chat', chat);
  app.use('/admin', admin);
  app.use(pub);

  app.use((req, res) => res.status(404).render('legacy/message.njk', messageLocals('Page not found',
    'This page moved or no longer exists. Please use the menu above.')));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const down = err instanceof ApiDown;
    if (!down && err.status && err.status < 500) {
      // body-parser errors (too large, bad encoding) etc.
      return res.status(err.status).render('legacy/message.njk', messageLocals('Bad request', 'The request could not be read.'));
    }
    console.error(down ? `[api] ${err.message}` : err);
    return res.status(down ? 503 : 500).render('legacy/message.njk', down
      ? messageLocals('Temporarily unavailable', 'This part of the site is being updated. Please try again in a minute.')
      : messageLocals('Something went wrong', 'Please try again later.'));
  });
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createApp();
  app.listen(config.port, config.host, () => console.log(`smeag-web on http://${config.host}:${config.port}`));
}
