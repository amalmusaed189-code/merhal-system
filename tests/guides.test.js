// FR08 guide search, FR09 service requests, FR10-FR13 guide profile, services, availability, received requests
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { start, Client, day, newGuide, newUser } from './helper.js';

before(start);
const unread = async (c) => (await c.get('/notifications')).body;

test('FR10: a guide must complete the profile before adding services', async () => {
  const c = new Client();
  await c.post('/auth/register', { accountType: 'tour_guide', username: 'guide_nopro', password: 'Desert#Route2026', confirmPassword: 'Desert#Route2026' });
  await c.login('guide_nopro', 'Desert#Route2026');
  assert.equal((await c.get('/session')).body.user.profileComplete, false);
  assert.equal((await c.post('/guide/services', { name: 'جولة', description: 'وصف خدمة تجريبية.', type: 'city', cityId: 1, duration: 60, price: 0 })).status, 403);
  const f = new FormData();
  f.append('displayName', 'مرشد'); f.append('biography', 'قصيرة'); f.append('licenseNumber', 'X'); f.append('languages', '[]');
  const r = await c.req('PUT', '/guide/profile', undefined, { form: f });
  assert.equal(r.status, 400);
});

test('FR10.6: licence numbers are unique', async () => {
  await newGuide('guide_lic1');
  const c = new Client();
  await c.post('/auth/register', { accountType: 'tour_guide', username: 'guide_lic2', password: 'Desert#Route2026', confirmPassword: 'Desert#Route2026' });
  await c.login('guide_lic2', 'Desert#Route2026');
  const f = new FormData();
  f.append('displayName', 'مرشد ثان'); f.append('biography', 'نبذة تجريبية عن المرشد.'); f.append('licenseNumber', 'LIC-guide-lic1'); f.append('languages', '[1]');
  const r = await c.req('PUT', '/guide/profile', undefined, { form: f });
  assert.equal(r.status, 409);
  assert.equal(r.body.error.code, 'v_license_taken');
});

test('FR08: only guides with an active service are listed and can be filtered', async () => {
  const { guideId } = await newGuide('guide_search');
  const g = new Client();
  const list = (await g.get('/guides')).body;
  assert.ok(list.some((x) => x.id === guideId));
  assert.ok((await g.get('/guides?type=city&city=1')).body.some((x) => x.id === guideId));
  assert.ok(!(await g.get('/guides?type=nature')).body.some((x) => x.id === guideId));
  const detail = (await g.get('/guides/' + guideId)).body;
  assert.equal(detail.services.length, 1);
});

test('FR09 + FR13: request, overlap rules, accept, automatic rejection, notifications', async () => {
  const G = await newGuide('guide_flow', { days: 4, from: '08:00', to: '20:00', duration: 120 });
  const u1 = await newUser('traveller_one'); const u2 = await newUser('traveller_two');
  const req = (u, time) => u.post('/requests', { serviceId: G.serviceId, start: `${day(4)} ${time}`, notes: 'ملاحظة' });
  assert.equal((await req(u1, '19:00')).body.error.code, 'e_req_avail');          // 19:00 + 2 h ends after 20:00
  assert.equal((await u1.post('/requests', { serviceId: G.serviceId, start: `${day(-1)} 10:00` })).body.error.code, 'e_req_past');
  const a = await req(u1, '10:00'); assert.equal(a.status, 201);
  const b = await req(u2, '11:00'); assert.equal(b.status, 201);                  // overlapping pending requests are allowed
  const c = await req(u2, '15:00'); assert.equal(c.status, 201);
  assert.ok((await unread(G.c)).some((n) => n.key === 'n_new_request'));          // FR09.13
  // accept the first: the overlapping one (11:00) is rejected automatically, 15:00 stays pending (FR13.6)
  const list = (await G.c.get('/guide/requests?status=pending')).body;
  const first = list.find((r) => r.start.endsWith('10:00:00'));
  assert.equal((await G.c.post(`/guide/requests/${first.id}/accept`, { confirm: false })).status, 400);
  const acc = await G.c.post(`/guide/requests/${first.id}/accept`, { confirm: true });
  assert.equal(acc.status, 200); assert.equal(acc.body.auto, 1);
  const mine2 = (await u2.get('/my-requests')).body;
  assert.equal(mine2.find((r) => r.start.endsWith('11:00:00')).status, 'rejected');
  assert.equal(mine2.find((r) => r.start.endsWith('15:00:00')).status, 'pending');
  assert.ok((await unread(u1)).some((n) => n.key === 'n_accepted'));
  // new requests may not overlap an accepted booking
  assert.equal((await req(u2, '09:00')).body.error.code, 'e_req_overlap');
  // guide rejects with a reason; the user sees it
  const p15 = (await G.c.get('/guide/requests?status=pending')).body[0];
  assert.equal((await G.c.post(`/guide/requests/${p15.id}/reject`, { confirm: true, reason: 'غير متاح' })).status, 200);
  assert.equal((await G.c.post(`/guide/requests/${p15.id}/reject`, { confirm: true })).body.error.code, 'e_not_pending');
  // FR09.10: accepted booking less than 24 h away cannot be cancelled; this one is 4 days away
  const own = (await u1.get('/my-requests')).body[0];
  assert.equal(own.canCancel, true);
  assert.equal((await u1.post(`/my-requests/${own.id}/cancel`, { confirm: true })).status, 200);
  assert.ok((await unread(G.c)).some((n) => n.key === 'n_cancelled'));
});

test('FR11.6 + FR12: locked service fields and protected availability', async () => {
  const G = await newGuide('guide_lock', { days: 5 });
  const u = await newUser('traveller_lock');
  await u.post('/requests', { serviceId: G.serviceId, start: `${day(5)} 10:00` });
  const r = (await G.c.get('/guide/requests')).body[0];
  await G.c.post(`/guide/requests/${r.id}/accept`, { confirm: true });
  // type, city and duration are locked; name, description and price can change
  const base = { name: 'جولة guide_lock', description: 'وصف خدمة تجريبية.', type: 'city', cityId: 1, duration: 120, price: 100 };
  assert.equal((await G.c.put('/guide/services/' + G.serviceId, { ...base, duration: 180 })).body.error.code, 'svc_locked_fields');
  assert.equal((await G.c.put('/guide/services/' + G.serviceId, { ...base, price: 250 })).status, 200);
  assert.equal((await G.c.del('/guide/services/' + G.serviceId)).body.error.code, 'svc_locked');
  // the availability that covers the accepted booking cannot be removed or shrunk
  const { periods } = (await G.c.get('/guide/availability')).body;
  const del = await G.c.del('/guide/availability/' + periods[0].id);
  assert.equal(del.body.error.code, 'e_avail_accepted');
  assert.equal(del.body.error.params.n, 1);
  // a second period that overlaps is refused; a consecutive one is accepted (SDD FR12.5)
  assert.equal((await G.c.post('/guide/availability', { start: `${day(5)} 19:00`, end: `${day(5)} 22:00` })).body.error.code, 'v_period_overlap');
  assert.equal((await G.c.post('/guide/availability', { start: `${day(5)} 20:00`, end: `${day(5)} 23:00` })).status, 201);
  assert.equal((await G.c.post('/guide/availability', { start: `${day(-1)} 08:00`, end: `${day(-1)} 09:00` })).body.error.code, 'v_period_past');
});

test('FR12.8: shrinking availability rejects pending requests it no longer covers', async () => {
  const G = await newGuide('guide_shrink', { days: 6 });
  const u = await newUser('traveller_shrink');
  await u.post('/requests', { serviceId: G.serviceId, start: `${day(6)} 16:00` });
  const { periods } = (await G.c.get('/guide/availability')).body;
  const dry = await G.c.put('/guide/availability/' + periods[0].id, { start: `${day(6)} 08:00`, end: `${day(6)} 12:00`, dryRun: true });
  assert.equal(dry.body.affected, 1);
  assert.equal((await u.get('/my-requests')).body[0].status, 'pending');            // dry run changes nothing
  const real = await G.c.put('/guide/availability/' + periods[0].id, { start: `${day(6)} 08:00`, end: `${day(6)} 12:00` });
  assert.equal(real.body.affected, 1);
  assert.equal((await u.get('/my-requests')).body[0].status, 'rejected');
});

test('FR02.6 + FR14.7: deactivating a guide rejects pending requests', async () => {
  const G = await newGuide('guide_leave', { days: 7 });
  const u = await newUser('traveller_leave');
  await u.post('/requests', { serviceId: G.serviceId, start: `${day(7)} 10:00` });
  assert.equal((await G.c.post('/account/deactivate', { password: 'Desert#Route2026', confirm: true })).status, 200);
  assert.equal((await u.get('/my-requests')).body[0].status, 'rejected');
  assert.ok((await unread(u)).some((n) => n.key === 'n_rejected_sys'));
  assert.ok(!(await new Client().get('/guides')).body.some((x) => x.id === G.guideId)); // hidden from search
});
