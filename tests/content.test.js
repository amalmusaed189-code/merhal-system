// FR03-FR04 discovery, FR05 travel plans, FR06 favorites, FR07 ratings and reviews
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { start, Client, as, day, newUser } from './helper.js';

before(start);
const ENDED = 199;    // demo event that ended in the past (not saved by the test users)
const UPCOMING = 197; // demo event that starts in the coming days

test('FR03: cities and search with filters', async () => {
  const g = new Client();
  const cities = (await g.get('/cities')).body;
  assert.equal(cities.length, 18);
  const all = (await g.get('/search?type=all')).body.results;
  assert.ok(all.length > 50);
  const riyadh = (await g.get('/search?city=1&type=attraction')).body.results;
  assert.ok(riyadh.length > 0 && riyadh.every((c) => c.type === 'attraction' && c.cityId === 1));
  const free = (await g.get('/search?price=free')).body.results;
  assert.ok(free.every((c) => c.type === 'city' || c.price === 'free')); // cities have no price type (FR03.5)
  assert.ok((await g.get('/search?price=paid')).body.results.every((c) => c.type !== 'city' && c.price === 'paid'));
  const q = (await g.get('/search?q=' + encodeURIComponent('المصمك'))).body.results;
  assert.ok(q.some((c) => c.id === 102));
  assert.equal((await g.get('/search?q=' + encodeURIComponent('%'))).body.results.length, 0); // LIKE wildcards are escaped
  assert.ok(!(all.some((c) => c.id === ENDED)), 'ended events are hidden from search');
});

test('FR04: details page with reviews and ended-event rule', async () => {
  const g = new Client();
  const c = (await g.get('/content/101')).body;
  assert.equal(c.id, 101);
  assert.ok(Array.isArray(c.reviews));
  assert.equal((await g.get('/content/' + ENDED)).status, 404);   // FR04.6
  assert.equal((await g.get('/content/999999')).status, 404);
  assert.equal((await g.get('/cities/1')).status, 200);
});

test('FR06: favorites add, duplicate, ended event, remove', async () => {
  const u = await newUser('fav_tester');
  assert.equal((await u.post('/favorites', { contentId: 101 })).status, 201);
  const dup = await u.post('/favorites', { contentId: 101 });
  assert.ok(dup.status === 200 || dup.status === 409);
  assert.equal((await u.post('/favorites', { contentId: ENDED })).status >= 400, true);
  assert.equal((await u.get('/favorites')).body.length, 1);
  assert.equal((await u.del('/favorites/101')).status, 200);
  assert.equal((await u.get('/favorites')).body.length, 0);
  assert.equal((await new Client().post('/favorites', { contentId: 101 })).status, 401); // guests cannot save
});

test('FR07: one rating per user, optional text, edit and delete', async () => {
  const u = await newUser('rate_tester');
  assert.equal((await u.put('/content/103/review', { rating: 6 })).status, 400);
  assert.equal((await u.put('/content/103/review', { rating: 4, text: 'x'.repeat(501) })).status, 400);
  assert.equal((await u.put('/content/103/review', { rating: 4 })).status < 300, true);       // text is optional
  let c = (await u.get('/content/103')).body;
  assert.equal(c.myReview.rating, 4);
  assert.equal((await u.put('/content/103/review', { rating: 5, text: 'رائع' })).status < 300, true);
  c = (await u.get('/content/103')).body;
  assert.equal(c.myReview.rating, 5);
  assert.equal(c.myReview.text, 'رائع');
  assert.equal((await u.del('/content/103/review/text')).status, 200);
  c = (await u.get('/content/103')).body;
  assert.equal(c.myReview.text, null);
  assert.equal((await u.del('/content/103/review')).status, 200);
  assert.equal((await u.get('/content/103')).body.myReview, null);
  const guide = await as('guide_khalid');
  assert.equal((await guide.put('/content/103/review', { rating: 3 })).status, 403); // only registered users rate
});

test('FR05: travel plan rules', async () => {
  const u = await newUser('plan_tester');
  assert.equal((await u.post('/plans', { name: 'خط', startDate: day(1), endDate: day(2) })).status, 400); // name 3-100
  assert.equal((await u.post('/plans', { name: 'رحلة الماضي', startDate: day(-2), endDate: day(1) })).body.error.code, 'v_past_date');
  assert.equal((await u.post('/plans', { name: 'رحلة مقلوبة', startDate: day(3), endDate: day(1) })).body.error.code, 'v_end_before');
  const p = (await u.post('/plans', { name: 'رحلة الرياض', startDate: day(2), endDate: day(4) })).body;
  assert.ok(p.id);
  assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: 101, visitDate: day(9) })).body.error.code, 'v_visit_range');
  assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: 101, visitDate: day(2) })).status, 201);
  assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: 102, visitDate: day(2) })).status, 201);
  assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: 101, visitDate: day(2) })).body.error.code, 'e_dup_item'); // same content, same day (FR05.5)
  assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: ENDED, visitDate: day(3) })).status >= 400, true);
  let plan = (await u.get('/plans/' + p.id)).body;
  assert.equal(plan.items.length, 2);
  const second = plan.items.find((i) => i.contentId === 102);
  assert.equal((await u.patch(`/plans/${p.id}/items/${second.id}`, { move: 'up' })).status, 200);
  plan = (await u.get('/plans/' + p.id)).body;
  assert.equal(plan.items.filter((i) => i.visitDate === day(2))[0].contentId, 102);
  // shrinking the dates needs a decision for every item outside the new range (decision 6)
  const shrink = await u.put('/plans/' + p.id, { name: 'رحلة الرياض', startDate: day(3), endDate: day(4) });
  assert.equal(shrink.status, 409);
  const items = plan.items.map((i) => (i.contentId === 101 ? { id: i.id, visitDate: day(3) } : { id: i.id, remove: true }));
  assert.equal((await u.put('/plans/' + p.id, { name: 'رحلة الرياض', startDate: day(3), endDate: day(4), items })).status, 200);
  plan = (await u.get('/plans/' + p.id)).body;
  assert.equal(plan.items.length, 1);
  // other users cannot see the plan
  const other = await newUser('plan_other');
  assert.equal((await other.get('/plans/' + p.id)).status, 404);
  assert.equal((await u.del('/plans/' + p.id)).status, 200);
  assert.equal((await u.get('/plans')).body.length, 0);
});

test('FR05: events can only be planned inside their dates', async () => {
  const u = await newUser('plan_event');
  const ev = (await u.get('/content/' + UPCOMING)).body;
  const p = (await u.post('/plans', { name: 'رحلة الفعالية', startDate: day(1), endDate: ev.endDate })).body;
  const before = day(1) < ev.startDate ? day(1) : null;
  if (before) assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: UPCOMING, visitDate: before })).body.error.code, 'v_visit_event');
  assert.equal((await u.post(`/plans/${p.id}/items`, { contentId: UPCOMING, visitDate: ev.startDate })).status, 201);
});
