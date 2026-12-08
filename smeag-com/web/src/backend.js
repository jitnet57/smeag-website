/**
 * Inquiry + admin backend on Supabase (tables web_inquiries, web_admin_users, web_audit_log).
 * Answers the same /v1/... paths the FastAPI service did, with the same status codes and JSON,
 * so routes and templates do not care which backend is running. Used when SUPABASE_URL is set.
 *
 * The tables have RLS on and no policies: only the service-role key (server-side only) can touch them.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import nodemailer from 'nodemailer';
import { config } from './config.js';
import { ApiDown } from './errors.js';
import { DUMMY_HASH, verifyPassword } from './password.js';

const GENDERS = ['Male', 'Female'];
const NATIONALITIES = ['Korean', 'Japanese', 'Chinese', 'Mongolian', 'Russian', 'Vietnamese', 'Taiwanese', 'Arabic', 'Turkish', 'Etc'];
const MESSENGERS = ['Kakaotalk', 'Line', 'Facebook', 'Skype', 'WeChat', 'QQ', 'Zalo', 'Viber', 'Vkontakte'];
const STATUSES = ['new', 'contacted', 'closed'];
const PER_PAGE = 20;
const TOKEN_TTL = 30 * 60; // seconds, same as the FastAPI default
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const INQUIRIES_PER_HOUR = 5;

const key = (purpose) => createHmac('sha256', config.cookieSecret).update(purpose).digest();
const TOKEN_KEY = key('smeag-admin-token-v1');
const IP_KEY = key('smeag-client-ip-v1');

// ---------- Supabase REST ----------
async function sb(path, { method = 'GET', body, prefer } = {}) {
  const { url, serviceKey } = config.supabase;
  const headers = { apikey: serviceKey, authorization: `Bearer ${serviceKey}`, accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (prefer) headers.prefer = prefer;
  let res;
  try {
    res = await fetch(`${url}/rest/v1/${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(8000), redirect: 'error',
    });
  } catch (err) {
    throw new ApiDown(`Supabase unreachable: ${err.cause?.code || err.name}`);
  }
  const text = await res.text();
  if (!res.ok) throw new ApiDown(`Supabase ${method} ${path.split('?')[0]} -> ${res.status} ${text.slice(0, 200)}`);
  return { data: text ? JSON.parse(text) : null, range: res.headers.get('content-range') };
}

const enc = encodeURIComponent;

function clientHash(ip) {
  return createHmac('sha256', IP_KEY).update(String(ip || 'unknown')).digest('hex');
}

async function audit(actor, action, detail = '', ch = '') {
  await sb('web_audit_log', { method: 'POST', body: { actor: String(actor).slice(0, 40), action, detail: detail.slice(0, 255), client_hash: ch } });
}

// ---------- validation (mirrors api/app/schemas.py InquiryIn) ----------
function clean(v) {
  // NFC, drop control characters except newline/tab, trim.
  return v.normalize('NFC').replace(/[\p{C}]/gu, (ch) => (ch === '\n' || ch === '\t' ? ch : '')).trim();
}

export function validateInquiry(body) {
  const errors = [];
  const out = {};
  const str = (f) => (typeof body?.[f] === 'string' ? clean(body[f].replace(/\r\n?/g, '\n')) : '');
  const line = (f, min, max, optional) => {
    const v = str(f);
    if (optional && v === '') return null;
    if (v.length < min || v.length > max || /[\n\t]/.test(v)) errors.push({ field: f });
    return v;
  };
  out.name = line('name', 2, 80);
  out.email = str('email');
  if (out.email.length > 254 || !/^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:]{2,}$/.test(out.email)) errors.push({ field: 'email' });
  out.gender = str('gender') || null;
  if (out.gender !== null && !GENDERS.includes(out.gender)) errors.push({ field: 'gender' });
  out.nationality = str('nationality');
  if (!NATIONALITIES.includes(out.nationality)) errors.push({ field: 'nationality' });
  out.messenger = str('messenger');
  if (!MESSENGERS.includes(out.messenger)) errors.push({ field: 'messenger' });
  out.messenger_id = line('messenger_id', 0, 80, true);
  out.subject = line('subject', 0, 150, true);
  out.message = str('message');
  if (out.message.length < 5 || out.message.length > 3000 || (out.message.match(/https?:\/\/|www\./gi) || []).length > 2) {
    errors.push({ field: 'message' });
  }
  return { value: out, errors };
}

// ---------- admin tokens: base64url(json).hmac, revoked by bumping token_version ----------
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${createHmac('sha256', TOKEN_KEY).update(body).digest('base64url')}`;
}

async function currentAdmin(token) {
  if (typeof token !== 'string') return null;
  const [body, mac] = token.split('.');
  if (!body || !mac) return null;
  const want = createHmac('sha256', TOKEN_KEY).update(body).digest();
  const got = Buffer.from(mac, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  let claims;
  try {
    claims = JSON.parse(Buffer.from(body, 'base64url').toString());
  } catch {
    return null;
  }
  if (!Number.isSafeInteger(claims?.sub) || typeof claims.exp !== 'number' || claims.exp * 1000 < Date.now()) return null;
  const { data } = await sb(`web_admin_users?select=id,username,token_version&id=eq.${claims.sub}`);
  const user = data?.[0];
  return user && user.token_version === claims.ver ? user : null;
}

// ---------- mail ----------
let transport;
async function notify(row) {
  const m = config.mail;
  if (!(m.host && m.from && m.to)) return;
  transport ??= nodemailer.createTransport({
    host: m.host, port: m.port, secure: m.port === 465,
    auth: m.user ? { user: m.user, pass: m.password } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  });
  const lines = [
    `New inquiry #${row.id} (smeag.com contact form)`, '',
    `Name: ${row.name}`, `Email: ${row.email}`, `Gender: ${row.gender || '-'}`, `Nationality: ${row.nationality}`,
    `Messenger: ${row.messenger}${row.messenger_id ? ` / ${row.messenger_id}` : ''}`, `Subject: ${row.subject || '-'}`, '',
    row.message, '', `Manage: ${config.siteUrl}/admin`,
  ];
  try {
    await transport.sendMail({
      from: m.from, to: m.to, replyTo: row.email,
      subject: `[SMEAG inquiry #${row.id}] ${(row.subject || 'Contact form').replace(/[\r\n]+/g, ' ')}`,
      text: lines.join('\n'),
    });
  } catch (err) { // never let a mail failure lose the stored inquiry
    console.error(`[mail] inquiry #${row.id} notification failed: ${err.code || err.message}`);
  }
}

// ---------- handlers ----------
async function createInquiry(body, ip) {
  const { value, errors } = validateInquiry(body);
  if (errors.length) return { status: 422, data: { detail: 'invalid input', errors } };
  const ch = clientHash(ip);
  const since = new Date(Date.now() - 3600_000).toISOString();
  const recent = await sb(`web_inquiries?select=id&client_hash=eq.${ch}&created_at=gte.${enc(since)}&limit=${INQUIRIES_PER_HOUR}`);
  if (recent.data.length >= INQUIRIES_PER_HOUR) return { status: 429, data: { detail: 'too many inquiries' } };
  const { data } = await sb('web_inquiries', { method: 'POST', body: { ...value, client_hash: ch }, prefer: 'return=representation' });
  await notify(data[0]);
  return { status: 201, data: { id: data[0].id } };
}

async function login(body, ip) {
  const username = typeof body?.username === 'string' ? body.username.trim().slice(0, 40) : '';
  const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : '';
  const ch = clientHash(ip);
  const { data } = await sb(`web_admin_users?select=*&username=eq.${enc(username)}`);
  const user = data?.[0];
  const now = Date.now();
  if (user?.locked_until && Date.parse(user.locked_until) > now) {
    await audit(username, 'login_locked', '', ch);
    return { status: 401, data: { detail: 'invalid credentials' } };
  }
  const ok = (await verifyPassword(password, user?.password_hash ?? DUMMY_HASH)) && Boolean(user);
  if (!ok) {
    if (user) {
      const failed = user.failed_attempts + 1;
      const patch = failed >= MAX_FAILED
        ? { failed_attempts: 0, locked_until: new Date(now + LOCK_MINUTES * 60_000).toISOString() }
        : { failed_attempts: failed };
      await sb(`web_admin_users?id=eq.${user.id}`, { method: 'PATCH', body: patch });
      if (failed >= MAX_FAILED) await audit(user.username, 'account_locked', '', ch);
    }
    await audit(username || '-', 'login_failed', '', ch);
    return { status: 401, data: { detail: 'invalid credentials' } };
  }
  await sb(`web_admin_users?id=eq.${user.id}`, {
    method: 'PATCH', body: { failed_attempts: 0, locked_until: null, last_login_at: new Date(now).toISOString() },
  });
  await audit(user.username, 'login_ok', '', ch);
  const token = sign({ sub: user.id, ver: user.token_version, exp: Math.floor(now / 1000) + TOKEN_TTL });
  return { status: 200, data: { token, expires_in: TOKEN_TTL, username: user.username } };
}

async function listInquiries(params) {
  const page = Math.max(1, Math.min(10000, Number.parseInt(params.get('page'), 10) || 1));
  const status = params.get('status');
  // Keep only characters that are safe inside a PostgREST filter; enough for names and e-mails.
  const q = (params.get('q') || '').slice(0, 80).replace(/[^\p{L}\p{N}@._+\- ]/gu, '').trim();
  let filter = '';
  if (STATUSES.includes(status)) filter += `&status=eq.${status}`;
  if (q) filter += `&or=${enc(`(name.ilike."*${q}*",email.ilike."*${q}*")`)}`;
  const from = (page - 1) * PER_PAGE;
  const { data, range } = await sb(
    `web_inquiries?select=id,created_at,name,email,nationality,messenger,messenger_id,gender,subject,campus,course,message,status${filter}`
    + `&order=created_at.desc,id.desc&offset=${from}&limit=${PER_PAGE}`,
    { prefer: 'count=exact' },
  );
  const total = Number(range?.split('/')[1]) || 0;
  return { status: 200, data: { items: data, total, page, pages: Math.max(1, Math.ceil(total / PER_PAGE)) } };
}

async function setStatus(admin, id, body, ip) {
  const status = body?.status;
  if (!STATUSES.includes(status)) return { status: 422, data: { detail: 'invalid status' } };
  const { data: rows } = await sb(`web_inquiries?select=id,status&id=eq.${id}`);
  if (!rows?.length) return { status: 404, data: { detail: 'not found' } };
  await sb(`web_inquiries?id=eq.${id}`, { method: 'PATCH', body: { status } });
  await audit(admin.username, 'inquiry_status', `#${id} ${rows[0].status}->${status}`, clientHash(ip));
  return { status: 200, data: { id, status } };
}

/** Same contract as api(): resolves { status, data }, throws ApiDown when Supabase is unavailable. */
export async function handle(path, { method = 'GET', body, token, ip } = {}) {
  const url = new URL(path, 'http://backend');
  const p = url.pathname;
  if (p === '/v1/content') throw new ApiDown('content is built in (no content API in Supabase mode)');
  if (p === '/v1/inquiries' && method === 'POST') return createInquiry(body, ip);
  if (p === '/v1/admin/login' && method === 'POST') return login(body, ip);

  const admin = await currentAdmin(token);
  if (!admin) return { status: 401, data: { detail: 'unauthorized' } };
  if (p === '/v1/admin/logout' && method === 'POST') {
    await sb(`web_admin_users?id=eq.${admin.id}`, { method: 'PATCH', body: { token_version: admin.token_version + 1 } });
    await audit(admin.username, 'logout', '', clientHash(ip));
    return { status: 204, data: null };
  }
  if (p === '/v1/admin/inquiries' && method === 'GET') return listInquiries(url.searchParams);
  const m = p.match(/^\/v1\/admin\/inquiries\/([1-9]\d{0,15})$/);
  if (m && method === 'PATCH') return setStatus(admin, Number(m[1]), body, ip);
  if (p === '/v1/admin/audit' && method === 'GET') {
    const { data } = await sb('web_audit_log?select=at,actor,action,detail&order=id.desc&limit=100');
    return { status: 200, data };
  }
  return { status: 404, data: { detail: 'not found' } };
}
