// Test helper: builds a fresh test database (never the real one), starts the app on a free port
// and gives a small HTTP client that keeps the session cookie and the CSRF token like a browser.
import { execFileSync } from 'node:child_process';
import { after } from 'node:test';

process.env.DB_NAME = process.env.TEST_DB_NAME || 'Merhal_test';
process.env.SEED_DEMO = 'true';
if (process.env.DB_NAME === 'Merhal1') throw new Error('Tests must not use the real database');

export const DEMO_PW = 'MerhalDemo2026!';
export const ADMIN = { username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD };

let server; let base;
export async function start() {
  execFileSync(process.execPath, ['db/setup.js', '--reset'], { env: process.env, stdio: 'ignore' });
  const { createApp } = await import('../src/app.js');
  const app = createApp();
  await new Promise((res) => { server = app.listen(0, '127.0.0.1', res); });
  base = `http://127.0.0.1:${server.address().port}`;
  return base;
}

after(async () => {
  if (!server) return;
  server.close();
  const { store } = await import('../src/middleware/session.js');
  const { pool } = await import('../src/db.js');
  await store.close().catch(() => {});
  await pool.end();
});

export class Client {
  constructor() { this.cookie = ''; this.csrf = ''; }
  async req(method, url, body, { form, noCsrf } = {}) {
    if (method !== 'GET' && !noCsrf && !this.csrf) await this.session();
    const headers = { Accept: 'application/json' };
    if (this.cookie) headers.Cookie = this.cookie;
    if (method !== 'GET' && !noCsrf) headers['X-CSRF-Token'] = this.csrf;
    let payload;
    if (form) payload = form;
    else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
    const res = await fetch(base + '/api' + url, { method, headers, body: payload });
    const set = res.headers.get('set-cookie');
    if (set) this.cookie = set.split(';')[0];
    let json = null; try { json = await res.json(); } catch { /* empty */ }
    return { status: res.status, body: json };
  }
  async session() { const r = await this.req('GET', '/session'); this.csrf = r.body.csrf; return r.body; }
  get(u) { return this.req('GET', u); }
  post(u, b) { return this.req('POST', u, b || {}); }
  put(u, b) { return this.req('PUT', u, b || {}); }
  patch(u, b) { return this.req('PATCH', u, b || {}); }
  del(u) { return this.req('DELETE', u); }
  async login(username, password = DEMO_PW) {
    const r = await this.post('/auth/login', { username, password });
    await this.session(); // the token changes after login (session regenerated)
    return r;
  }
}
export async function as(username, password) { const c = new Client(); const r = await c.login(username, password); if (r.status !== 200) throw new Error('login failed ' + username + ' ' + JSON.stringify(r.body)); return c; }

/** Saudi local date (UTC+3) plus n days, as YYYY-MM-DD */
export const day = (n) => new Date(Date.now() + 3 * 3600e3 + n * 864e5).toISOString().slice(0, 10);

/** Registers a guide with a complete profile, one service and one availability period. */
export async function newGuide(name, { days = 5, from = '08:00', to = '20:00', duration = 120 } = {}) {
  const c = new Client();
  let r = await c.post('/auth/register', { accountType: 'tour_guide', username: name, password: 'Desert#Route2026', confirmPassword: 'Desert#Route2026' });
  if (r.status !== 201) throw new Error('register ' + JSON.stringify(r.body));
  await c.login(name, 'Desert#Route2026');
  const f = new FormData();
  f.append('displayName', 'مرشد ' + name); f.append('biography', 'نبذة تجريبية عن المرشد.'); f.append('licenseNumber', 'LIC-' + name.replace(/_/g, '-'));
  f.append('languages', '[1]');
  r = await c.req('PUT', '/guide/profile', undefined, { form: f });
  if (r.status !== 201) throw new Error('profile ' + JSON.stringify(r.body));
  r = await c.post('/guide/services', { name: 'جولة ' + name, description: 'وصف خدمة تجريبية.', type: 'city', cityId: 1, duration, price: 100 });
  const serviceId = r.body.id;
  r = await c.post('/guide/availability', { start: `${day(days)} ${from}`, end: `${day(days)} ${to}` });
  if (r.status !== 201) throw new Error('availability ' + JSON.stringify(r.body));
  const d = await c.get('/guide/dashboard');
  return { c, serviceId, guideId: d.body.guideId };
}
export async function newUser(name) {
  const c = new Client();
  const r = await c.post('/auth/register', { accountType: 'registered_user', username: name, password: 'Palm&Oasis2026', confirmPassword: 'Palm&Oasis2026' });
  if (r.status !== 201) throw new Error('register ' + JSON.stringify(r.body));
  await c.login(name, 'Palm&Oasis2026');
  return c;
}
/** Raw login response headers (used to check cookie flags). */
Client.prototype.rawLogin = async function (username, password) {
  await this.session();
  const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': this.csrf, Cookie: this.cookie }, body: JSON.stringify({ username, password }) });
  return { status: res.status, cookie: res.headers.get('set-cookie') || '', cacheControl: res.headers.get('cache-control') };
};
