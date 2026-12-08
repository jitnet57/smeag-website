import { handle } from './backend.js';
import { config } from './config.js';
import { ApiDown } from './errors.js';

export { ApiDown };

/**
 * Call the backend: Supabase (src/backend.js) when SUPABASE_URL is set, else the internal FastAPI service.
 * Paths are always built by this app, never from user input.
 */
export async function api(path, { method = 'GET', body, token, ip } = {}) {
  if (config.supabase) return handle(path, { method, body, token, ip });
  const headers = { 'x-service-token': config.serviceToken, accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  if (ip) headers['x-client-ip'] = ip;
  let res;
  try {
    res = await fetch(new URL(path, config.apiUrl), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
  } catch (err) {
    throw new ApiDown(`API unreachable: ${err.cause?.code || err.name}`);
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON body: leave data null */
  }
  if (res.status >= 500) throw new ApiDown(`API error ${res.status}`);
  return { status: res.status, data };
}

let cache = { at: 0, data: null };
const TTL = 5 * 60 * 1000;

/** Site content, cached for 5 minutes. Serves the last good copy if the API is briefly down. */
export async function getContent() {
  if (cache.data && Date.now() - cache.at < TTL) return cache.data;
  try {
    const { status, data } = await api('/v1/content');
    if (status !== 200 || !data) throw new ApiDown(`content status ${status}`);
    cache = { at: Date.now(), data: index(data) };
  } catch (err) {
    if (!cache.data) throw err;
  }
  return cache.data;
}

function index(c) {
  const campusById = new Map(c.campuses.map((x) => [x.id, x]));
  const courseById = new Map(c.courses.map((x) => [x.id, x]));
  for (const course of c.courses) course.campuses = c.campuses.filter((x) => x.courses.includes(course.id));
  return { ...c, campusById, courseById };
}
