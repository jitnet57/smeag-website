// Create an /admin account in Supabase, or reset its password (also signs out its sessions and unlocks it).
// Usage (from web/):  node --env-file=.env tools/create-admin.mjs <username>
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. The password is typed in the terminal (not echoed),
// or taken from ADMIN_PASSWORD for scripted use.
import { stdin, stdout } from 'node:process';
import { hashPassword } from '../src/password.js';

const username = (process.argv[2] || '').trim();
if (!/^[A-Za-z0-9._-]{3,40}$/.test(username)) {
  console.error('usage: node --env-file=.env tools/create-admin.mjs <username>   (3-40 chars: letters, digits, . _ -)');
  process.exit(2);
}
const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
if (!url || !key) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
  process.exit(2);
}

function ask(prompt) {
  return new Promise((resolve) => {
    stdout.write(prompt);
    let buf = '';
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const onData = (ch) => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode?.(false); stdin.pause(); stdin.off('data', onData); stdout.write('\n'); resolve(buf);
      } else if (ch === '\u0003') {
        process.exit(130);
      } else if (ch === '\u007f') {
        buf = buf.slice(0, -1);
      } else {
        buf += ch;
      }
    };
    stdin.on('data', onData);
  });
}

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  password = await ask('Password (min 12 chars): ');
  if ((await ask('Repeat password: ')) !== password) {
    console.error('Passwords do not match.');
    process.exit(1);
  }
}
if (password.length < 12) {
  console.error('Password must be at least 12 characters.');
  process.exit(1);
}

const headers = { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' };
const found = await fetch(`${url}/rest/v1/web_admin_users?select=id,token_version&username=eq.${encodeURIComponent(username)}`, { headers });
if (!found.ok) throw new Error(`lookup failed: ${found.status} ${await found.text()}`);
const [user] = await found.json();
const password_hash = await hashPassword(password);
const res = user
  ? await fetch(`${url}/rest/v1/web_admin_users?id=eq.${user.id}`, {
    method: 'PATCH', headers,
    body: JSON.stringify({ password_hash, failed_attempts: 0, locked_until: null, token_version: user.token_version + 1 }),
  })
  : await fetch(`${url}/rest/v1/web_admin_users`, { method: 'POST', headers, body: JSON.stringify({ username, password_hash }) });
if (!res.ok) throw new Error(`save failed: ${res.status} ${await res.text()}`);
console.log(user ? `Password reset for "${username}" (old sessions signed out).` : `Admin "${username}" created.`);
