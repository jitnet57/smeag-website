import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { api, ApiDown, getContent } from '../api.js';
import { config } from '../config.js';
import { csrfToken, verifyCsrf } from '../csrf.js';
import { legacyLocals, MANIFEST, messageLocals } from '../legacy.js';

export const pub = Router();

pub.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

// ---------- imported legacy pages ----------
const CONTACT = '/contact-us/contact';
for (const route of Object.keys(MANIFEST)) {
  if (route === CONTACT) continue;
  pub.get(route, (req, res) => res.render('legacy/layout.njk', legacyLocals(route)));
}

// ---------- contact / inquiry (the old reCAPTCHA + PHP mailer form, rebuilt) ----------
const FIELDS = ['name', 'email', 'gender', 'nationality', 'messenger', 'messenger_id', 'subject', 'message'];

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
  handler: (req, res) => res.status(429).render('legacy/message.njk', messageLocals('Too many requests',
    'You have sent several inquiries already. Please wait 15 minutes and try again.', { backHref: CONTACT, backLabel: 'Back to Contact' })),
});

// Used when the content API is unreachable, so the contact page still renders (mirrors api/app/content.py).
const FALLBACK_LISTS = {
  nationalities: ['Korean', 'Japanese', 'Chinese', 'Mongolian', 'Russian', 'Vietnamese', 'Taiwanese', 'Arabic', 'Turkish', 'Etc'],
  messengers: ['Kakaotalk', 'Line', 'Facebook', 'Skype', 'WeChat', 'QQ', 'Zalo', 'Viber', 'Vkontakte'],
};

async function renderContact(req, res, { values = {}, errors = {}, status = 200 } = {}) {
  let c;
  try {
    c = await getContent();
  } catch (err) {
    if (!(err instanceof ApiDown)) throw err;
    c = FALLBACK_LISTS;
  }
  res.status(status).render('legacy/layout.njk', {
    ...legacyLocals(CONTACT), csrf: csrfToken(req, res), values, errors,
    nationalities: c.nationalities, messengers: c.messengers,
  });
}

pub.get(CONTACT, async (req, res, next) => {
  try {
    await renderContact(req, res);
  } catch (err) {
    next(err);
  }
});

pub.post(CONTACT, contactLimiter, verifyCsrf, async (req, res, next) => {
  const values = {};
  for (const f of FIELDS) {
    const v = req.body?.[f];
    values[f] = typeof v === 'string' ? v.trim().slice(0, 3000) : '';
  }
  // Honeypot: people never see this field. Pretend success so bots learn nothing.
  if (typeof req.body?.website === 'string' && req.body.website !== '') return res.redirect(303, `${CONTACT}/thanks`);

  const payload = { ...values, messenger_id: values.messenger_id || null, subject: values.subject || null };
  try {
    const { status, data } = await api('/v1/inquiries', { method: 'POST', body: payload, ip: req.ip });
    if (status === 201) return res.redirect(303, `${CONTACT}/thanks`);
    if (status === 422) {
      const errors = {};
      for (const e of data?.errors ?? []) errors[e.field] = friendly(e.field);
      return await renderContact(req, res, { values, errors, status: 422 });
    }
    if (status === 429) {
      return res.status(429).render('legacy/message.njk', messageLocals('Too many requests',
        'Please wait an hour before sending another inquiry.', { backHref: CONTACT, backLabel: 'Back to Contact' }));
    }
    throw new Error(`inquiry API status ${status}`);
  } catch (err) {
    if (err instanceof ApiDown) {
      console.error(`[api] contact POST: ${err.message}`);
      return res.status(503).render('legacy/message.njk', messageLocals('Please e-mail us',
        'We could not send your message online just now. Please e-mail infocebu@smeagschool.com (CAPITAL) '
        + 'or info@smeagschool.com (GLOBAL SCHOOL) and we will reply soon.', { backHref: CONTACT, backLabel: 'Back to Contact' }));
    }
    return next(err);
  }
});

function friendly(field) {
  return {
    name: 'Please enter your name (2–80 characters).',
    email: 'Please enter a valid e-mail address.',
    messenger_id: 'SNS ID must be one line, up to 80 characters.',
    subject: 'Subject must be one line, up to 150 characters.',
    message: 'Please write a message (5–3000 characters, no more than 2 links).',
  }[field] || 'Please choose a value from the list.';
}

pub.get(`${CONTACT}/thanks`, (req, res) => res.render('legacy/message.njk', messageLocals('Thank you',
  'Your message has been sent. The SMEAG team will reply by e-mail or messenger.')));

// ---------- Translate menu (was the GTranslate script) ----------
const LANGS = new Set(['ar', 'zh-CN', 'zh-TW', 'en', 'id', 'it', 'ja', 'ko', 'mn', 'ru', 'es', 'th', 'vi']);
const SAFE_PATH = /^\/(?!\/)[A-Za-z0-9_\-/.]*$/;

pub.get('/translate/:lang', (req, res) => {
  const { lang } = req.params;
  const from = typeof req.query.from === 'string' && SAFE_PATH.test(req.query.from) && MANIFEST[req.query.from] ? req.query.from : '/';
  if (!LANGS.has(lang) || lang === 'en') return res.redirect(303, from);
  // Google's translation proxy for public pages; no third-party script runs on our pages.
  const host = new URL(config.siteUrl).hostname.replaceAll('-', '--').replaceAll('.', '-');
  const qs = new URLSearchParams({ _x_tr_sl: 'en', _x_tr_tl: lang, _x_tr_hl: lang });
  return res.redirect(303, `https://${host}.translate.goog${from}?${qs}`);
});
