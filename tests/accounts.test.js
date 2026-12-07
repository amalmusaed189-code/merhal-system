// FR01 registration, FR02 login / sessions / lockout / logout / deactivation / deletion, roles, CSRF
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { start, Client, as, DEMO_PW, ADMIN } from './helper.js';

before(start);

test('FR01: registration validates username and password', async () => {
  const c = new Client();
  const reg = (u, p, q = p) => c.post('/auth/register', { accountType: 'registered_user', username: u, password: p, confirmPassword: q });
  assert.equal((await reg('ab', 'Strong#Pass2026')).status, 400);                       // username too short
  assert.equal((await reg('bad name', 'Strong#Pass2026')).status, 400);                 // invalid characters
  assert.equal((await reg('tester_a', 'short1')).body.error.code, 'v_pw_len');           // 12-64 characters
  assert.equal((await reg('tester_a', 'unbelievable')).body.error.code, 'v_pw_common');  // common password list
  assert.equal((await reg('tester_a', 'Strong#Pass2026', 'Other#Pass2026')).body.error.code, 'v_pw_match');
  assert.equal((await reg('tester_a', 'Strong#Pass2026')).status, 201);
  const dup = await reg('TESTER_A', 'Strong#Pass2026');                                  // usernames are case-insensitive
  assert.equal(dup.status, 409);
  assert.equal(dup.body.error.code, 'v_user_taken');
});

test('FR02: login with a generic error and server-side session', async () => {
  const c = new Client();
  const bad = await c.post('/auth/login', { username: 'sara_user', password: 'wrong-password' });
  assert.equal(bad.status, 401);
  assert.equal(bad.body.error.code, 'e_login');
  const unknown = await c.post('/auth/login', { username: 'nobody_here', password: 'wrong-password' });
  assert.equal(unknown.body.error.code, 'e_login'); // same message: does not reveal whether the account exists
  const ok = await c.login('sara_user');
  assert.equal(ok.status, 200);
  const s = await c.get('/session');
  assert.equal(s.body.user.username, 'sara_user');
  assert.equal(s.body.user.role, 'user');
});

test('FR02: session cookie is HttpOnly and SameSite, API is not cached', async () => {
  const c = new Client();
  const r = await c.post('/auth/login', { username: 'sara_user', password: DEMO_PW });
  assert.equal(r.status, 200);
  const raw = await c.rawLogin('sara_user', DEMO_PW);
  assert.match(raw.cookie, /HttpOnly/i);
  assert.match(raw.cookie, /SameSite=Lax/i);
  assert.equal(raw.cacheControl, 'no-store');
});

test('CSRF: state-changing request without the token is refused', async () => {
  const c = await as('sara_user');
  const r = await c.req('POST', '/plans', { name: 'خطة', startDate: '2030-01-01', endDate: '2030-01-02' }, { noCsrf: true });
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'e_csrf');
});

test('FR02.3: 5 failed attempts lock the account for 15 minutes', async () => {
  const c = new Client();
  for (let i = 0; i < 5; i++) await c.post('/auth/login', { username: 'omar_explorer', password: 'wrong' + i });
  const r = await c.post('/auth/login', { username: 'omar_explorer', password: DEMO_PW }); // even the right password
  assert.equal(r.status, 401);
  assert.equal(r.body.error.code, 'e_locked');
  // admin password reset clears the lockout (FR14.5)
  const a = await as(ADMIN.username, ADMIN.password);
  const acc = (await a.get('/admin/accounts?q=omar_explorer')).body[0];
  assert.equal((await a.post(`/admin/accounts/${acc.id}/reset-password`, { password: 'Camel&Dunes2026', confirmPassword: 'Camel&Dunes2026' })).status, 200);
  assert.equal((await new Client().login('omar_explorer', 'Camel&Dunes2026')).status, 200);
});

test('Roles: each page is limited to its account type', async () => {
  const guest = new Client();
  assert.equal((await guest.get('/plans')).status, 401);
  const user = await as('fahad_traveler');
  assert.equal((await user.get('/admin/summary')).status, 403);
  assert.equal((await user.get('/guide/services')).status, 403);
  const guide = await as('guide_khalid');
  assert.equal((await guide.get('/plans')).status, 403);
  assert.equal((await guide.get('/admin/accounts')).status, 403);
});

test('FR02: logout ends the session', async () => {
  const c = await as('fahad_traveler');
  assert.equal((await c.post('/auth/logout')).status, 200);
  await c.session();
  assert.equal((await c.get('/plans')).status, 401);
});

test('FR02.6 / FR02.8: self-deactivation, reactivation on login, admin deactivation', async () => {
  const c = new Client();
  await c.post('/auth/register', { accountType: 'registered_user', username: 'deact_me', password: 'Strong#Pass2026', confirmPassword: 'Strong#Pass2026' });
  await c.login('deact_me', 'Strong#Pass2026');
  assert.equal((await c.post('/account/deactivate', { password: 'wrong-password1', confirm: true })).body.error.code, 'e_wrong_pw');
  assert.equal((await c.post('/account/deactivate', { password: 'Strong#Pass2026', confirm: true })).status, 200);
  const again = new Client();
  const r = await again.post('/auth/login', { username: 'deact_me', password: 'Strong#Pass2026' });
  assert.equal(r.body.reactivate, true);
  assert.equal((await again.post('/auth/reactivate', { username: 'deact_me', password: 'Strong#Pass2026', confirm: true })).status, 200);
  // an account deactivated by the administrator gets its message only after the correct password
  const b = new Client();
  assert.equal((await b.post('/auth/login', { username: 'blocked_user', password: 'wrong-password' })).body.error.code, 'e_login');
  assert.equal((await b.post('/auth/login', { username: 'blocked_user', password: DEMO_PW })).body.error.code, 'e_admin_deact');
});

test('FR02.9: account deletion blocks later logins', async () => {
  const c = new Client();
  await c.post('/auth/register', { accountType: 'registered_user', username: 'delete_me', password: 'Strong#Pass2026', confirmPassword: 'Strong#Pass2026' });
  await c.login('delete_me', 'Strong#Pass2026');
  assert.equal((await c.post('/account/delete', { password: 'Strong#Pass2026', confirm: false })).status, 400);
  assert.equal((await c.post('/account/delete', { password: 'Strong#Pass2026', confirm: true })).status, 200);
  assert.equal((await new Client().post('/auth/login', { username: 'delete_me', password: 'Strong#Pass2026' })).body.error.code, 'e_login');
});
