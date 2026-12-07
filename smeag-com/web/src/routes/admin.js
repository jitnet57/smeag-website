import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { api } from '../api.js';
import { config } from '../config.js';
import { csrfToken, verifyCsrf } from '../csrf.js';
import { messageLocals } from '../legacy.js';

export const admin = Router();
const STATUSES = ['new', 'contacted', 'closed'];

const cookieOpts = { httpOnly: true, secure: config.isProd, sameSite: 'strict', signed: true, path: '/' };

// Admin pages are never cached or indexed, and may be limited to office IPs.
admin.use((req, res, next) => {
  if (config.adminAllowIps.length && !config.adminAllowIps.includes(req.ip)) return res.status(404).render('legacy/message.njk', messageLocals('Page not found', 'This page moved or no longer exists.'));
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.locals.adminArea = true;
  return next();
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  handler: (req, res) => res.status(429).render('admin/login.njk', {
    title: 'Admin sign-in', csrf: csrfToken(req, res), error: 'Too many attempts. Wait 15 minutes.',
  }),
});

admin.get('/login', (req, res) => res.render('admin/login.njk', { title: 'Admin sign-in', csrf: csrfToken(req, res) }));

admin.post('/login', loginLimiter, verifyCsrf, async (req, res, next) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().slice(0, 40) : '';
  const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 200) : '';
  try {
    const { status, data } = await api('/v1/admin/login', { method: 'POST', body: { username, password }, ip: req.ip });
    if (status === 200 && data?.token) {
      res.cookie(config.cookie.admin, data.token, { ...cookieOpts, maxAge: data.expires_in * 1000 });
      return res.redirect(303, '/admin');
    }
    const error = status === 429 ? 'Too many attempts. Wait 15 minutes.' : 'Sign-in failed. Check your details, or wait if the account is locked.';
    return res.status(status === 429 ? 429 : 401).render('admin/login.njk', { title: 'Admin sign-in', csrf: csrfToken(req, res), error });
  } catch (err) {
    return next(err);
  }
});

// Everything below needs a valid session.
admin.use((req, res, next) => {
  const token = req.signedCookies?.[config.cookie.admin];
  if (typeof token !== 'string' || !token) return res.redirect(303, '/admin/login');
  req.adminToken = token;
  res.locals.csrf = csrfToken(req, res);
  return next();
});

async function call(req, res, path, opts = {}) {
  const r = await api(path, { ...opts, token: req.adminToken, ip: req.ip });
  if (r.status === 401) {
    res.clearCookie(config.cookie.admin, cookieOpts);
    res.redirect(303, '/admin/login');
    return null;
  }
  return r;
}

admin.get('/', async (req, res, next) => {
  try {
    const status = STATUSES.includes(req.query.status) ? req.query.status : '';
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 80) : '';
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const qs = new URLSearchParams({ page: String(page) });
    if (status) qs.set('status', status);
    if (q) qs.set('q', q);
    const r = await call(req, res, `/v1/admin/inquiries?${qs}`);
    if (!r) return undefined;
    const base = new URLSearchParams();
    if (status) base.set('status', status);
    if (q) base.set('q', q);
    return res.render('admin/list.njk', { title: 'Inquiries', data: r.data, status, q, statuses: STATUSES, base: base.toString() });
  } catch (err) {
    return next(err);
  }
});

admin.post('/inquiries/:id/status', verifyCsrf, async (req, res, next) => {
  const id = Number.parseInt(req.params.id, 10);
  const status = req.body?.status;
  if (!Number.isSafeInteger(id) || id < 1 || String(id) !== req.params.id || !STATUSES.includes(status)) {
    return res.status(400).render('legacy/message.njk', messageLocals('Bad request', 'Unknown inquiry or status.', { backHref: '/admin', backLabel: 'Back to inquiries' }));
  }
  try {
    const r = await call(req, res, `/v1/admin/inquiries/${id}`, { method: 'PATCH', body: { status } });
    if (!r) return undefined;
    return res.redirect(303, '/admin');
  } catch (err) {
    return next(err);
  }
});

admin.get('/audit', async (req, res, next) => {
  try {
    const r = await call(req, res, '/v1/admin/audit');
    if (!r) return undefined;
    return res.render('admin/audit.njk', { title: 'Audit log', rows: r.data });
  } catch (err) {
    return next(err);
  }
});

admin.post('/logout', verifyCsrf, async (req, res, next) => {
  try {
    await api('/v1/admin/logout', { method: 'POST', token: req.adminToken, ip: req.ip }); // revokes server-side
  } catch (err) {
    return next(err);
  }
  res.clearCookie(config.cookie.admin, cookieOpts);
  return res.redirect(303, '/admin/login');
});
