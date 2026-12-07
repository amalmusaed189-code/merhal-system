// FR14 account management, FR15 cities / content / review moderation, image upload checks
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import { start, Client, as, ADMIN, day, newUser, newGuide } from './helper.js';

let A;
before(async () => { await start(); A = await as(ADMIN.username, ADMIN.password); });
const jpeg = () => sharp({ create: { width: 640, height: 400, channels: 3, background: '#b47a3c' } }).jpeg().toBuffer();
const form = (o, img) => { const f = new FormData(); for (const k in o) f.append(k, String(o[k])); if (img) f.append('image', new Blob([img.data], { type: img.type }), img.name); return f; };

test('FR14: create, rename, deactivate, reactivate and delete accounts', async () => {
  const r = await A.post('/admin/accounts', { role: 'tour_guide', username: 'admin_made', password: 'Strong#Pass2026', confirmPassword: 'Strong#Pass2026' });
  assert.equal(r.status, 201);
  const id = r.body.id;
  assert.equal((await A.patch(`/admin/accounts/${id}/username`, { username: 'sara_user' })).body.error.code, 'v_user_taken');
  assert.equal((await A.patch(`/admin/accounts/${id}/username`, { username: 'admin_renamed' })).status, 200);
  assert.equal((await A.post(`/admin/accounts/${id}/deactivate`, { confirm: true })).status, 200);
  assert.equal((await new Client().post('/auth/login', { username: 'admin_renamed', password: 'Strong#Pass2026' })).body.error.code, 'e_admin_deact');
  assert.equal((await A.post(`/admin/accounts/${id}/reactivate`, { confirm: true })).status, 200);
  assert.equal((await new Client().login('admin_renamed', 'Strong#Pass2026')).status, 200);
  assert.equal((await A.del(`/admin/accounts/${id}`)).status, 400);            // needs confirmation
  assert.equal((await A.del(`/admin/accounts/${id}?confirm=1`)).status, 200);
  assert.ok(!(await A.get('/admin/accounts?q=admin_renamed')).body.length);
  const admins = (await A.get('/admin/accounts')).body.filter((a) => a.role === 'admin');
  assert.equal(admins.length, 0); // administrators are never listed or managed here
});

test('FR14: accounts with an accepted upcoming booking cannot be deleted', async () => {
  const G = await newGuide('guide_booked', { days: 8 });
  const u = await newUser('traveller_booked');
  await u.post('/requests', { serviceId: G.serviceId, start: `${day(8)} 10:00` });
  const r = (await G.c.get('/guide/requests')).body[0];
  await G.c.post(`/guide/requests/${r.id}/accept`, { confirm: true });
  const acc = (await A.get('/admin/accounts?q=traveller_booked')).body[0];
  assert.equal((await A.del(`/admin/accounts/${acc.id}?confirm=1`)).body.error.code, 'e_admin_del_accepted');
});

test('FR15: cities need a valid image; linked cities cannot be deleted', async () => {
  const img = { data: await jpeg(), type: 'image/jpeg', name: 'city.jpg' };
  assert.equal((await A.req('POST', '/admin/cities', undefined, { form: form({ name: 'مدينة', description: 'وصف مدينة تجريبية.' }) })).body.error.code, 'v_image');
  const fake = { data: Buffer.from('<?php echo 1; ?>'), type: 'image/jpeg', name: 'evil.jpg' };   // checked by content, not by name
  assert.equal((await A.req('POST', '/admin/cities', undefined, { form: form({ name: 'مدينة', description: 'وصف مدينة تجريبية.' }, fake) })).status, 400);
  const ok = await A.req('POST', '/admin/cities', undefined, { form: form({ name: 'مدينة الاختبار', description: 'وصف مدينة تجريبية.' }, img) });
  assert.equal(ok.status, 201);
  const city = (await A.get('/admin/cities')).body.find((c) => c.id === ok.body.id);
  assert.match(city.image, /^\/uploads\/[0-9a-f-]+\.jpg$/);
  assert.ok(fs.existsSync('uploads/images/' + city.image.split('/').pop()));
  const dup = await A.req('POST', '/admin/cities', undefined, { form: form({ name: 'مدينة الاختبار', description: 'وصف مدينة تجريبية.' }, img) });
  assert.equal(dup.body.error.code, 'v_city_dup');
  const linked = await A.del('/admin/cities/1?confirm=1');
  assert.equal(linked.body.error.code, 'e_city_linked');
  assert.ok(linked.body.error.params.c > 0);
  assert.equal((await A.del(`/admin/cities/${ok.body.id}?confirm=1`)).status, 200);
  assert.ok(!(await new Client().get('/cities')).body.some((c) => c.id === ok.body.id));
});

test('FR15: content add / edit / delete notifies users once', async () => {
  const img = { data: await jpeg(), type: 'image/jpeg', name: 'place.jpg' };
  const base = { type: 'attraction', name: 'معلم الاختبار', cityId: 1, description: 'وصف معلم تجريبي.', location: 'الرياض', price: 'free' };
  assert.equal((await A.req('POST', '/admin/content', undefined, { form: form({ ...base, mapUrl: 'https://evil.example/maps/embed' }, img) })).body.error.code, 'v_map');
  const made = await A.req('POST', '/admin/content', undefined, { form: form({ ...base, mapUrl: 'https://www.google.com/maps/embed?pb=test' }, img) });
  assert.equal(made.status, 201);
  const id = made.body.id;
  assert.equal((await A.req('PUT', '/admin/content/' + id, undefined, { form: form({ ...base, price: 'paid', openingHours: '9 ص - 5 م' }) })).status, 200);
  assert.equal((await new Client().get('/content/' + id)).body.price, 'paid');
  // a user has it in favorites and in a plan -> one notification
  const u = await newUser('content_watcher');
  await u.post('/favorites', { contentId: id });
  const p = (await u.post('/plans', { name: 'رحلة المعلم', startDate: day(2), endDate: day(3) })).body;
  await u.post(`/plans/${p.id}/items`, { contentId: id, visitDate: day(2) });
  const info = (await A.get('/admin/content/' + id)).body.impact;
  assert.deepEqual([info.fav, info.plans, info.users], [1, 1, 1]);
  const del = await A.del(`/admin/content/${id}?confirm=1`);
  assert.equal(del.body.notified, 1);
  const ns = (await u.get('/notifications')).body.filter((n) => n.key === 'n_content_deleted');
  assert.equal(ns.length, 1);
  assert.equal(ns[0].p.where, 'w_both');
  assert.equal((await u.get('/favorites')).body.length, 0);
  // events: an event that already ended cannot be created
  const ev = { ...base, type: 'event', name: 'فعالية قديمة', startDate: day(-5), endDate: day(-2) };
  assert.equal((await A.req('POST', '/admin/content', undefined, { form: form(ev, img) })).body.error.code, 'v_event_ended');
});

test('FR15.13: moderation removes only the text and keeps the stars', async () => {
  const u = await newUser('review_writer');
  await u.put('/content/101/review', { rating: 2, text: 'نص غير لائق' });
  const before = (await new Client().get('/content/101')).body;
  const r = (await A.get('/admin/reviews?withText=1&q=review_writer')).body[0];
  assert.equal((await A.post(`/admin/reviews/${r.id}/remove-text`, { confirm: true, reason: 'ab' })).status, 400); // reason 3-500
  assert.equal((await A.post(`/admin/reviews/${r.id}/remove-text`, { confirm: true, reason: 'مخالف للإرشادات' })).status, 200);
  const after = (await new Client().get('/content/101')).body;
  assert.equal(after.ratingCount, before.ratingCount);
  assert.equal(after.avgRating, before.avgRating);
  assert.equal(after.reviews.find((x) => x.username === 'review_writer').text, null);
  assert.ok((await u.get('/notifications')).body.some((n) => n.key === 'n_moderated'));
  assert.ok((await A.get('/admin/moderation')).body.some((m) => m.reviewId === r.id));
  assert.equal((await A.post(`/admin/reviews/${r.id}/remove-text`, { confirm: true, reason: 'مرة ثانية' })).body.error.code, 'mod_no_text');
});
