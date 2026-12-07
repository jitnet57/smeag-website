import { randomBytes, timingSafeEqual } from 'node:crypto';
import { config, requestOrigin } from './config.js';
import { messageLocals } from './legacy.js';

const TOKEN_RE = /^[a-f0-9]{64}$/;

/**
 * Signed double-submit token: a random value in a signed, HttpOnly, SameSite=Strict cookie,
 * echoed in a hidden form field. Combined with Origin / Sec-Fetch-Site checks below.
 */
export function csrfToken(req, res) {
  let t = req.signedCookies?.[config.cookie.csrf];
  if (typeof t !== 'string' || !TOKEN_RE.test(t)) {
    t = randomBytes(32).toString('hex');
    res.cookie(config.cookie.csrf, t, {
      httpOnly: true, secure: config.isProd, sameSite: 'strict', signed: true, path: '/',
    });
  }
  return t;
}

export function verifyCsrf(req, res, next) {
  const fail = () => {
    res.status(403);
    res.render('legacy/message.njk', messageLocals('Form expired', 'This form expired or was sent from another site. Go back, reload the page and try again.'));
  };
  const site = req.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') return fail();
  const origin = req.get('origin');
  if (origin && origin !== requestOrigin(req)) return fail();

  const cookie = req.signedCookies?.[config.cookie.csrf];
  const field = req.body?._csrf;
  if (typeof cookie !== 'string' || typeof field !== 'string' || !TOKEN_RE.test(cookie) || field.length !== cookie.length) {
    return fail();
  }
  if (!timingSafeEqual(Buffer.from(cookie), Buffer.from(field))) return fail();
  return next();
}
