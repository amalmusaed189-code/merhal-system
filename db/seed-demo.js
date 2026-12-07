// Inserts the demo data (from db/demo-data.js) into an empty Merhal database. Only used by db/setup.js.
import fs from 'node:fs';
import { hashPassword } from '../src/lib/passwords.js';
import { seedData, DEMO_PASSWORD } from './demo-data.js';

const IMG = JSON.parse(fs.readFileSync(new URL('./images.json', import.meta.url), 'utf8'));
const AR = (v) => (v == null ? null : typeof v === 'string' ? v : (v.ar || v.en || null));
const DT = (s) => (s ? s.replace('T', ' ').slice(0, 16) + ':00' : null);
const TM = (s) => (s ? s + ':00' : null);
const img = (k) => '/' + (IMG[k] || 'img/riyadh.webp');
const ROLE = { admin: 'administrator', user: 'registered_user', guide: 'tour_guide' };
const SVC = { historical: 'Historical Tours', cultural: 'Cultural Tours', nature: 'Nature Tours', adventure: 'Adventure Tours', city: 'City Tours', other: 'Other' };
const TYPE = { destination: 'Destination', attraction: 'Attraction', event: 'Event' };
const addMin = (dt, m) => { const d = new Date(Date.parse(dt.replace(' ', 'T') + 'Z') + m * 60000); return d.toISOString().slice(0, 19).replace('T', ' '); };
/** Converts {en, ar} values inside notification parameters to Arabic text. */
const arParams = (p) => Object.fromEntries(Object.entries(p || {}).map(([k, v]) => [k, k === 'start' ? DT(v) : AR(v)]));

export async function seedDemo(conn, { adminUsername, adminHash }) {
  const [[{ today }]] = await conn.query('SELECT CURDATE() AS today');
  const S = seedData(today);
  await conn.beginTransaction();
  try {
    for (const a of S.accounts) {
      const isAdmin = a.role === 'admin';
      const by = a.status === 'inactive' ? (a.deactivatedBy === 'self' ? 'Self' : 'Administrator') : null;
      await conn.query(
        `INSERT INTO accounts (account_id, username, password_hash, role, status, deactivated_by, deactivated_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.id, isAdmin ? adminUsername : a.username, isAdmin ? adminHash : await hashPassword(DEMO_PASSWORD), ROLE[a.role],
          a.status === 'inactive' ? 'Inactive' : 'Active', by, by ? DT(a.deactivatedAt) : null, DT(a.createdAt), DT(a.updatedAt)]);
    }
    for (const c of S.cities) {
      await conn.query('INSERT INTO cities (city_id, name, description, image_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [c.id, AR(c.name), AR(c.desc), img(c.img), DT(c.createdAt), DT(c.updatedAt)]);
    }
    for (const c of S.content) {
      await conn.query(
        `INSERT INTO tourism_content (content_id, city_id, content_type, name, description, image_path, location, price_type, map_embed_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.id, c.cityId, TYPE[c.type], AR(c.name), AR(c.desc), img(c.img), AR(c.location), c.price === 'free' ? 'Free' : 'Paid', c.map || null, DT(c.createdAt), DT(c.updatedAt)]);
      if (c.type === 'event') {
        await conn.query('INSERT INTO events (content_id, start_date, end_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
          [c.id, c.start, c.end, TM(c.startTime), TM(c.endTime)]);
      } else {
        await conn.query(`INSERT INTO ${c.type === 'destination' ? 'destinations' : 'attractions'} (content_id, opening_hours) VALUES (?, ?)`, [c.id, AR(c.hours)]);
      }
    }
    const [langs] = await conn.query('SELECT language_id, name FROM languages');
    const langId = Object.fromEntries(langs.map((l) => [l.name, l.language_id]));
    const guideOf = {};
    for (const p of S.profiles) {
      const [r] = await conn.query(
        'INSERT INTO tour_guide_profiles (account_id, display_name, biography, license_number, qualifications) VALUES (?, ?, ?, ?, ?)',
        [p.accountId, AR(p.displayName), AR(p.bio), p.license, AR(p.qual) || null]);
      guideOf[p.accountId] = r.insertId;
      for (const l of p.languages) {
        if (!langId[l]) { const [ins] = await conn.query('INSERT INTO languages (name) VALUES (?)', [l]); langId[l] = ins.insertId; }
        await conn.query('INSERT INTO tour_guide_languages (guide_id, language_id) VALUES (?, ?)', [r.insertId, langId[l]]);
      }
    }
    for (const s of S.services) {
      await conn.query(
        `INSERT INTO tour_guide_services (service_id, guide_id, city_id, name, description, service_type, duration_minutes, price, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [s.id, guideOf[s.guideId], s.cityId, AR(s.name), AR(s.desc), SVC[s.type], s.duration, s.price, DT(s.createdAt)]);
    }
    for (const v of S.availability) {
      await conn.query('INSERT INTO guide_availability (availability_id, guide_id, start_datetime, end_datetime) VALUES (?, ?, ?, ?)',
        [v.id, guideOf[v.guideId], DT(v.start), DT(v.end)]);
    }
    for (const r of S.requests) {
      const start = DT(r.start);
      await conn.query(
        `INSERT INTO service_requests (request_id, user_id, guide_id, service_id, service_name, service_description, service_type, city_name,
           service_price, duration_minutes, start_datetime, end_datetime, notes, status, rejection_reason, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [r.id, r.userId, guideOf[r.guideId], r.serviceId, AR(r.snapshot.name), AR(r.snapshot.desc), SVC[r.snapshot.type], AR(r.snapshot.cityName),
          r.snapshot.price, r.snapshot.duration, start, addMin(start, r.snapshot.duration), r.notes || null,
          r.status[0].toUpperCase() + r.status.slice(1), r.status === 'rejected' ? (r.reason || null) : null, DT(r.createdAt)]);
    }
    for (const p of S.plans) {
      await conn.query('INSERT INTO travel_plans (plan_id, user_id, name, description, start_date, end_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [p.id, p.userId, p.name, p.desc || null, p.start, p.end, DT(p.createdAt), DT(p.updatedAt)]);
      for (const i of p.items) {
        await conn.query('INSERT INTO travel_plan_items (plan_item_id, plan_id, content_id, visit_date, display_order) VALUES (?, ?, ?, ?, ?)', [i.id, p.id, i.contentId, i.date, i.order]);
      }
    }
    for (const f of S.favorites) await conn.query('INSERT INTO favorites (user_id, content_id) VALUES (?, ?)', [f.userId, f.contentId]);
    for (const r of S.reviews) {
      await conn.query('INSERT INTO ratings_reviews (review_id, user_id, content_id, rating, review_text, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [r.id, r.userId, r.contentId, r.stars, r.text || null, DT(r.createdAt), DT(r.editedAt || r.createdAt)]);
    }
    for (const n of S.notifications) {
      await conn.query('INSERT INTO notifications (notification_id, recipient_id, message, is_read, created_at) VALUES (?, ?, ?, ?, ?)',
        [n.id, n.accountId, JSON.stringify({ key: n.key, p: arParams(n.p) }), n.read ? 1 : 0, DT(n.at)]);
    }
    for (const m of S.moderation) {
      const nid = S.notifications.find((n) => n.key === 'n_moderated' && n.accountId === S.reviews.find((r) => r.id === m.reviewId)?.userId);
      await conn.query(
        'INSERT INTO review_moderation (moderation_id, review_id, administrator_id, content_type, content_name, reason, moderated_at, notification_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [m.id, m.reviewId, m.adminId, TYPE[m.contentType], AR(m.contentName), m.reason, DT(m.at), nid ? nid.id : null]);
    }
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; }
}
