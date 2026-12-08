import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, test } from 'node:test';

const TOKEN = 't'.repeat(40);
const calls = [];
let nextInquiryStatus = 201;

// Minimal stand-in for the FastAPI service.
const mockApi = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    calls.push({ method: req.method, url: req.url, headers: req.headers, body });
    res.setHeader('content-type', 'application/json');
    if (req.headers['x-service-token'] !== TOKEN) { res.statusCode = 401; return res.end('{"detail":"unauthorized"}'); }
    if (req.url === '/v1/content') {
      return res.end(JSON.stringify({
        campuses: [{ id: 'capital', n: 1, name: 'Capital', area: 'Cebu', status: 'Open', tag: 't', addr: 'a', tel: '1', intro: 'i', rules: [], courses: ['ielts'] }],
        courses: [{ id: 'ielts', name: 'IELTS', grp: 'Test preparation', pts: ['p'], levels: [['Course 1', 'Intro', '']] }],
        courseGroups: ['Test preparation'], news: [], steps: [], contacts: [], markets: ['English', 'Korea'], history: [],
        branch: { name: 'b', addr: 'a', tel: '1' }, genders: ['Male', 'Female'], nationalities: ['Korean'], messengers: ['Kakaotalk'],
      }));
    }
    if (req.url === '/v1/inquiries') {
      res.statusCode = nextInquiryStatus;
      return res.end(nextInquiryStatus === 201 ? '{"id":1}' : '{"detail":"invalid input","errors":[{"field":"email","msg":"x"}]}');
    }
    res.statusCode = 401;
    return res.end('{"detail":"unauthorized"}');
  });
});

let base;
let server;

before(async () => {
  await new Promise((r) => mockApi.listen(0, '127.0.0.1', r));
  process.env.SMEAG_SERVICE_TOKEN = TOKEN;
  process.env.COOKIE_SECRET = 'c'.repeat(40);
  process.env.API_URL = `http://127.0.0.1:${mockApi.address().port}`;
  process.env.SITE_URL = 'http://localhost:3999';
  const { createApp } = await import('../src/server.js');
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => { server.close(); mockApi.close(); });

const get = (p, opts = {}) => fetch(base + p, { redirect: 'manual', ...opts });

async function formSession() {
  const res = await get('/contact-us/contact');
  const html = await res.text();
  const csrf = html.match(/name="_csrf" value="([a-f0-9]{64})"/)[1];
  const cookie = res.headers.get('set-cookie').split(';')[0];
  return { csrf, cookie };
}

function post(p, fields, headers = {}) {
  return get(p, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(fields).toString(),
  });
}

const FORM = { name: 'Kim', email: 'k@example.com', gender: 'Male', nationality: 'Korean', messenger: 'Kakaotalk', subject: 'IELTS', message: 'Hello, I want to study.' };
const CONTACT = '/contact-us/contact';

test('security headers on every page', async () => {
  const res = await get('/');
  assert.equal(res.status, 200);
  const csp = res.headers.get('content-security-policy');
  // script-src follows the host the request came in on (smeag.com, vercel.app alias, ...), not SITE_URL.
  assert.ok(csp.includes(`script-src ${base}/static/js/ https://translate.google.com `), csp);
  assert.match(csp, /frame-ancestors 'none'/);
  // Inline styles are allowed for the Google Translate widget, inline/eval scripts never.
  assert.doesNotMatch(csp.match(/script-src [^;]*/)[0], /unsafe/);
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('permissions-policy'), /camera=\(\)/);
});

test('no inline scripts or styles in rendered HTML', async () => {
  const { MANIFEST } = await import('../src/legacy.js');
  for (const p of [...Object.keys(MANIFEST), '/admin/login', '/nope']) {
    const html = await (await get(p)).text();
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, p);
    assert.doesNotMatch(html, /\sstyle="/, p);
    assert.doesNotMatch(html, /\son[a-z]+="/, p);
  }
});

test('every imported page renders in the legacy shell', async () => {
  const { MANIFEST } = await import('../src/legacy.js');
  assert.ok(Object.keys(MANIFEST).length >= 29);
  for (const [route, page] of Object.entries(MANIFEST)) {
    const res = await get(route);
    assert.equal(res.status, 200, route);
    const html = await res.text();
    assert.match(html, /<header id="header">/, route);
    if (page.nav) assert.match(html, /<li class="active">/, route);
  }
});

test('old smeag.com URLs redirect with 301', async () => {
  const res = await get('/course/course-ielts.php?x=<script>');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/course/course-ielts');
  assert.equal((await get('/index.php')).headers.get('location'), '/');
  assert.equal((await get('/Campus/1st-Campus-Capital.php')).headers.get('location'), '/campus/1st-campus-capital');
  assert.equal((await get('/campus/../../etc/passwd.php')).status, 404);
});

test('translate menu cannot be used as an open redirect', async () => {
  const ok = await get('/translate/ko?from=/course/course-ielts');
  assert.equal(ok.status, 303);
  assert.match(ok.headers.get('location'), /^https:\/\/localhost\.translate\.goog\/course\/course-ielts\?_x_tr_sl=en&_x_tr_tl=ko/);
  for (const bad of ['//evil.example', 'https://evil.example', '/\\evil.example', '/not-a-page']) {
    const r = await get(`/translate/ko?from=${encodeURIComponent(bad)}`);
    assert.equal(r.headers.get('location'), 'https://localhost.translate.goog/?_x_tr_sl=en&_x_tr_tl=ko&_x_tr_hl=ko', bad);
  }
  assert.equal((await get('/translate/xx?from=/')).headers.get('location'), '/');
});

test('legacy proxies only serve allowlisted pages and assets', async () => {
  for (const p of [
    '/embed/smeadmin/evil', '/embed/smeadmin/smeag_tuitionfee_en.php%2F..%2F..%2Fadmin', '/embed/smeadmin/js/../../etc/passwd', '/embed/smeadmin/js/x.js',
    '/embed/info/smeag_bod/en_epilogue/sm_delete.php', '/embed/info/smeag_bod/admin/sm_list.php', '/embed/info/index.php',
    '/embed/info/smeag_bod/en_epilogue/..%2F..%2Fconfig.php', '/embed/info/assets/x.php', '/embed/other/x', '/embed/info/assets/..%5c..%5cx.js',
  ]) {
    assert.equal((await get(p)).status, 404, p);
  }
});

test('imported pages keep no third-party scripts or plain-HTTP resources', async () => {
  const { MANIFEST } = await import('../src/legacy.js');
  for (const route of Object.keys(MANIFEST)) {
    const html = await (await get(route)).text();
    assert.doesNotMatch(html, /\s(src|srcset|poster)="http:/i, route);
    assert.doesNotMatch(html, /javascript:/i, route);
    for (const m of html.matchAll(/<iframe[^>]*src="([^"]+)"/g)) {
      assert.match(m[1], /^(\/embed\/(smeadmin|info)\/|https:\/\/www\.(youtube-nocookie\.com\/embed\/|google\.com\/maps\/embed))/, `${route} ${m[1]}`);
    }
  }
});

test('contact POST without CSRF token is refused', async () => {
  const res = await post(CONTACT, FORM);
  assert.equal(res.status, 403);
});

test('contact POST from another origin is refused', async () => {
  const { csrf, cookie } = await formSession();
  const res = await post(CONTACT, { ...FORM, _csrf: csrf }, { cookie, origin: 'https://evil.example' });
  assert.equal(res.status, 403);
});

test('valid contact POST is forwarded with service token and client IP', async () => {
  const { csrf, cookie } = await formSession();
  calls.length = 0;
  const res = await post(CONTACT, { ...FORM, _csrf: csrf, extra: 'ignored' }, { cookie });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/contact-us/contact/thanks');
  const call = calls.find((c) => c.url === '/v1/inquiries');
  assert.equal(call.headers['x-service-token'], TOKEN);
  assert.ok(call.headers['x-client-ip']);
  const sent = JSON.parse(call.body);
  assert.equal(sent.extra, undefined);
  assert.equal(sent._csrf, undefined);
});

test('honeypot submissions never reach the API', async () => {
  const { csrf, cookie } = await formSession();
  calls.length = 0;
  const res = await post(CONTACT, { ...FORM, _csrf: csrf, website: 'http://spam' }, { cookie });
  assert.equal(res.status, 303);
  assert.equal(calls.filter((c) => c.url === '/v1/inquiries').length, 0);
});

test('validation errors re-render the form with escaped values', async () => {
  const { csrf, cookie } = await formSession();
  nextInquiryStatus = 422;
  const res = await post(CONTACT, { ...FORM, _csrf: csrf, name: '"><img src=x onerror=alert(1)>' }, { cookie });
  nextInquiryStatus = 201;
  assert.equal(res.status, 422);
  const html = await res.text();
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&quot;&gt;&lt;img/);
  assert.match(html, /Please enter a valid e-mail address/);
});

test('admin pages need a session and are not cached', async () => {
  const res = await get('/admin');
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/admin/login');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  // a forged cookie is ignored (cookies are signed)
  const forged = await get('/admin', { headers: { cookie: 'smeag_admin=abc' } });
  assert.equal(forged.status, 303);
});

test('oversized form bodies are rejected', async () => {
  const res = await post(CONTACT, { message: 'x'.repeat(20000) });
  assert.equal(res.status, 413);
});

test('site scripts and same-origin checks work on a second domain', async () => {
  const { port } = server.address();
  const req = (opts, body) => new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, ...opts }, (res) => { res.resume(); res.on('end', () => resolve(res)); });
    r.on('error', reject);
    r.end(body);
  });
  const page = await req({ path: '/', headers: { host: 'smeag.example:' + port } });
  assert.ok(page.headers['content-security-policy'].includes(`script-src http://smeag.example:${port}/static/js/ `));

  // CSRF / chat same-origin checks compare Origin with the request's own host.
  const { requestOrigin } = await import('../src/config.js');
  const fake = { protocol: 'http', get: (h) => (h === 'host' ? 'smeag.example' : undefined) };
  assert.equal(requestOrigin(fake), 'http://smeag.example');
});
