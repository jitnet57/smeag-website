const env = process.env;

function secret(name) {
  const v = env[name];
  if (!v || v.length < 32) throw new Error(`${name} must be set to at least 32 characters`);
  return v;
}

const isProd = env.NODE_ENV === 'production';

export const config = {
  isProd,
  host: env.HOST || '127.0.0.1',
  port: Number(env.PORT || 3000),
  apiUrl: env.API_URL || 'http://127.0.0.1:8000',
  serviceToken: secret('SMEAG_SERVICE_TOKEN'),
  // When set, inquiries and /admin use Supabase directly (src/backend.js) instead of the FastAPI service.
  supabase: env.SUPABASE_URL ? {
    url: env.SUPABASE_URL.replace(/\/$/, ''),
    serviceKey: secret('SUPABASE_SERVICE_ROLE_KEY'),
  } : null,
  // Optional e-mail notification for new inquiries (Supabase mode). Gmail: smtp.gmail.com, port 465, app password.
  mail: {
    host: env.SMTP_HOST || '',
    port: Number(env.SMTP_PORT || 465),
    user: env.SMTP_USER || '',
    password: env.SMTP_PASSWORD || '',
    from: env.MAIL_FROM || '',
    to: env.MAIL_TO || '',
  },
  cookieSecret: secret('COOKIE_SECRET'),
  // Number of reverse proxies in front of Node (Caddy = 1). 0 = trust nothing.
  trustProxy: Number(env.TRUST_PROXY || 0),
  siteUrl: (env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  // Optional comma-separated IP allowlist for /admin. Empty = allow all (login still required).
  adminAllowIps: (env.ADMIN_ALLOW_IPS || '').split(',').map((s) => s.trim()).filter(Boolean),
  securityContact: env.SECURITY_CONTACT || '',
  myInfoUrl: env.MYINFO_URL || 'https://smeag-estore.vercel.app/campus/',
  agencyPortalUrl: env.AGENCY_PORTAL_URL || 'http://www.smeadmin.com',
  // __Host- cookies need HTTPS; plain names are used for local http development.
  cookie: {
    csrf: isProd ? '__Host-csrf' : 'csrf',
    admin: isProd ? '__Host-smeag_admin' : 'smeag_admin',
  },
};

/**
 * Origin the browser used for this request (smeag.com, www, or the *.vercel.app alias).
 * The site answers on several hosts, so same-origin checks and the CSP must follow the request,
 * not SITE_URL. Production is HTTPS-only (HSTS + upgrade-insecure-requests), so the scheme is fixed there.
 */
export function requestOrigin(req) {
  const proto = isProd ? 'https' : req.protocol;
  return `${proto}://${req.get('host')}`;
}

if (isProd && !config.siteUrl.startsWith('https://')) {
  throw new Error('SITE_URL must be https:// in production');
}
