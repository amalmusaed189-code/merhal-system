// Module 7 - Administration: FR14 (manage accounts) and FR15 (manage tourism content + review moderation).
import { Router } from 'express';
import { all, one, tx, pool } from '../../db.js';
import { requireRole, roleKey } from '../../middleware/auth.js';
import { text, id as vId, s, keyword, like, oneOf, username as vUsername } from '../../lib/validate.js';
import { notFound, conflict, fieldError, badRequest, forbidden } from '../../lib/errors.js';
import { isDate, isTime, todaySA, eventStatus } from '../../lib/time.js';
import { hashPassword, passwordProblem } from '../../lib/passwords.js';
import { imageField, processImage, removeImage } from '../../lib/images.js';
import { notify } from '../../lib/notify.js';
import { log } from '../../lib/log.js';
import { createAccount } from '../accounts/routes.js';
import { lockForLifecycle, openAcceptedCount, deactivate, reactivate, deleteAccount } from '../accounts/lifecycle.js';

export const router = Router();
router.use('/admin', requireRole('admin'));

const audit = (req, action, data) => log.info('admin_action', { requestId: req.id, adminId: req.user.id, action, ...data });

// ---------- Dashboard ----------
router.get('/admin/summary', async (_req, res, next) => {
  try {
    res.json(await one(`SELECT
      (SELECT COUNT(*) FROM accounts WHERE role = 'registered_user' AND status <> 'Deleted') AS users,
      (SELECT COUNT(*) FROM accounts WHERE role = 'tour_guide' AND status <> 'Deleted') AS guides,
      (SELECT COUNT(*) FROM accounts WHERE role <> 'administrator' AND status = 'Inactive') AS inactive,
      (SELECT COUNT(*) FROM cities WHERE deleted_at IS NULL) AS cities,
      (SELECT COUNT(*) FROM tourism_content WHERE content_type <> 'Event') AS places,
      (SELECT COUNT(*) FROM events WHERE end_date >= CURDATE()) AS events,
      (SELECT COUNT(*) FROM ratings_reviews) AS reviews`));
  } catch (e) { next(e); }
});

// ================= FR14 Accounts =================
router.get('/admin/accounts', async (req, res, next) => {
  try {
    const q = keyword(req.query.q);
    const role = oneOf(req.query.role, ['registered_user', 'tour_guide']);
    const status = oneOf(req.query.status, ['Active', 'Inactive']);
    const where = ["role <> 'administrator'", "status <> 'Deleted'"]; const p = [];
    if (q) { where.push('username LIKE ?'); p.push(like(q)); }
    if (role !== 'all') { where.push('role = ?'); p.push(role); }
    if (status !== 'all') { where.push('status = ?'); p.push(status); }
    const rows = await all(
      `SELECT account_id AS id, username, role, status, deactivated_by AS deactivatedBy, created_at AS createdAt, updated_at AS updatedAt,
         (lockout_until IS NOT NULL AND lockout_until > NOW()) AS locked
       FROM accounts WHERE ${where.join(' AND ')} ORDER BY created_at DESC, account_id DESC`, p);
    res.json(rows.map((r) => ({ ...r, role: roleKey(r.role), status: r.status.toLowerCase(), locked: !!r.locked })));
  } catch (e) { next(e); }
});

router.post('/admin/accounts', async (req, res, next) => {
  try {
    const { role, username, password, confirmPassword } = req.body;
    const id = await createAccount({ role, username, password, confirmPassword });
    audit(req, 'create_account', { accountId: id });
    res.status(201).json({ id });
  } catch (e) { next(e); }
});

/** Loads + locks a managed (non-admin, non-deleted) account. */
async function managed(conn, idParam) {
  const aid = vId(idParam); if (!aid) throw notFound();
  const acc = await lockForLifecycle(conn, aid);
  if (!acc || acc.status === 'Deleted') throw notFound();
  if (acc.role === 'administrator') throw forbidden();
  return acc;
}

router.patch('/admin/accounts/:id/username', async (req, res, next) => {
  try {
    const name = vUsername(req.body.username);
    await tx(async (conn) => {
      const acc = await managed(conn, req.params.id);
      const [dup] = await conn.query('SELECT 1 FROM accounts WHERE username = ? AND account_id <> ?', [name, acc.account_id]);
      if (dup.length) throw fieldError('username', 'v_user_taken', undefined, 409);
      await conn.query('UPDATE accounts SET username = ? WHERE account_id = ?', [name, acc.account_id]);
    });
    audit(req, 'edit_username', { accountId: Number(req.params.id) });
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('username', 'v_user_taken', undefined, 409));
    next(e);
  }
});

router.post('/admin/accounts/:id/reset-password', async (req, res, next) => {
  try {
    const p = passwordProblem(req.body.password, req.body.confirmPassword);
    if (p) throw fieldError(p.field, p.code);
    const hash = await hashPassword(req.body.password);
    await tx(async (conn) => {
      const acc = await managed(conn, req.params.id);
      // FR14.5: clears lockout, revokes all sessions, does not reactivate.
      await conn.query(
        `UPDATE accounts SET password_hash = ?, failed_login_attempts = 0, first_failed_attempt_at = NULL, lockout_until = NULL,
         session_version = session_version + 1 WHERE account_id = ?`, [hash, acc.account_id]);
    });
    audit(req, 'reset_password', { accountId: Number(req.params.id) });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/admin/accounts/:id/deactivate', async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const r = await tx(async (conn) => deactivate(conn, await managed(conn, req.params.id), 'Administrator'));
    audit(req, 'deactivate_account', { accountId: Number(req.params.id) });
    res.json(r);
  } catch (e) { next(e); }
});

router.post('/admin/accounts/:id/reactivate', async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    await tx(async (conn) => {
      const acc = await managed(conn, req.params.id);
      if (acc.status !== 'Inactive') throw conflict('reactivate_none');
      await reactivate(conn, acc);
    });
    audit(req, 'reactivate_account', { accountId: Number(req.params.id) });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.delete('/admin/accounts/:id', async (req, res, next) => {
  try {
    if (req.query.confirm !== '1') throw badRequest('confirm_needed');
    await tx(async (conn, after) => {
      const acc = await managed(conn, req.params.id);
      if (await openAcceptedCount(conn, acc)) throw conflict('e_admin_del_accepted');
      await deleteAccount(conn, acc, after);
    });
    audit(req, 'delete_account', { accountId: Number(req.params.id) });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ================= FR15 Cities =================
router.get('/admin/cities', async (_req, res, next) => {
  try {
    res.json(await all(
      `SELECT ci.city_id AS id, ci.name, ci.description, ci.image_path AS image, ci.created_at AS createdAt, ci.updated_at AS updatedAt,
        (SELECT COUNT(*) FROM tourism_content c WHERE c.city_id = ci.city_id) AS content,
        (SELECT COUNT(*) FROM tour_guide_services s WHERE s.city_id = ci.city_id AND s.status = 'Active') AS services
       FROM cities ci WHERE ci.deleted_at IS NULL ORDER BY ci.created_at DESC, ci.city_id DESC`));
  } catch (e) { next(e); }
});

function cityFields(b) {
  const name = text(b.name, 'name', 2, 100);
  const description = text(b.description, 'description', 10, 2000);
  return { name, description };
}

router.post('/admin/cities', imageField('image'), async (req, res, next) => {
  let img = null;
  try {
    const f = cityFields(req.body);
    if (!req.file) throw fieldError('image', 'v_image');
    img = await processImage(req.file);
    const id = await tx(async (conn, after) => {
      const [dup] = await conn.query('SELECT 1 FROM cities WHERE name = ? AND deleted_at IS NULL FOR UPDATE', [f.name]);
      if (dup.length) throw fieldError('name', 'v_city_dup', undefined, 409);
      const [r] = await conn.query('INSERT INTO cities (name, description, image_path) VALUES (?, ?, ?)', [f.name, f.description, img.publicPath]);
      after(() => img.commit());
      return r.insertId;
    });
    audit(req, 'create_city', { cityId: id });
    res.status(201).json({ id });
  } catch (e) {
    if (img) img.discard();
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('name', 'v_city_dup', undefined, 409));
    next(e);
  }
});

router.put('/admin/cities/:id', imageField('image'), async (req, res, next) => {
  let img = null;
  try {
    const cid = vId(req.params.id); if (!cid) throw notFound();
    const f = cityFields(req.body);
    img = await processImage(req.file);
    await tx(async (conn, after) => {
      const [[c]] = await conn.query('SELECT * FROM cities WHERE city_id = ? AND deleted_at IS NULL FOR UPDATE', [cid]);
      if (!c) throw notFound();
      const [dup] = await conn.query('SELECT 1 FROM cities WHERE name = ? AND deleted_at IS NULL AND city_id <> ?', [f.name, cid]);
      if (dup.length) throw fieldError('name', 'v_city_dup', undefined, 409);
      await conn.query('UPDATE cities SET name = ?, description = ?, image_path = ? WHERE city_id = ?', [f.name, f.description, img ? img.publicPath : c.image_path, cid]);
      if (img) { after(() => img.commit()); after(() => removeImage(c.image_path)); }
    });
    audit(req, 'edit_city', { cityId: cid });
    res.json({ ok: true });
  } catch (e) {
    if (img) img.discard();
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('name', 'v_city_dup', undefined, 409));
    next(e);
  }
});

router.delete('/admin/cities/:id', async (req, res, next) => {
  try {
    if (req.query.confirm !== '1') throw badRequest('confirm_needed');
    const cid = vId(req.params.id); if (!cid) throw notFound();
    await tx(async (conn, after) => {
      const [[c]] = await conn.query('SELECT * FROM cities WHERE city_id = ? AND deleted_at IS NULL FOR UPDATE', [cid]);
      if (!c) throw notFound();
      const [[d]] = await conn.query(
        `SELECT (SELECT COUNT(*) FROM tourism_content WHERE city_id = ?) AS c, (SELECT COUNT(*) FROM tour_guide_services WHERE city_id = ? AND status = 'Active') AS s`, [cid, cid]);
      if (d.c || d.s) throw conflict('e_city_linked', { params: { c: d.c, s: d.s } });
      await conn.query('UPDATE cities SET deleted_at = NOW() WHERE city_id = ?', [cid]); // soft delete (FR15.10)
      after(() => removeImage(c.image_path));
    });
    audit(req, 'delete_city', { cityId: cid });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ================= FR15 Destinations, Attractions, Events =================
const TYPES = { destination: 'Destination', attraction: 'Attraction', event: 'Event' };

router.get('/admin/content', async (req, res, next) => {
  try {
    const q = keyword(req.query.q);
    const type = oneOf(req.query.type, ['city', 'destination', 'attraction', 'event']);
    const cityId = req.query.city && req.query.city !== 'all' ? vId(req.query.city) : null;
    const price = oneOf(req.query.price, ['free', 'paid']);
    const est = oneOf(req.query.eventStatus, ['upcoming', 'ongoing', 'ended']);
    const out = [];
    if ((type === 'all' || type === 'city') && price === 'all' && est === 'all') {
      const w = ['deleted_at IS NULL']; const p = [];
      if (q) { w.push('name LIKE ?'); p.push(like(q)); }
      if (cityId) { w.push('city_id = ?'); p.push(cityId); }
      out.push(...(await all(`SELECT city_id AS id, 'city' AS type, name, image_path AS image, NULL AS cityName, created_at AS createdAt FROM cities WHERE ${w.join(' AND ')}`, p)));
    }
    if (type !== 'city') {
      const w = ['1=1']; const p = [];
      if (q) { w.push('c.name LIKE ?'); p.push(like(q)); }
      if (cityId) { w.push('c.city_id = ?'); p.push(cityId); }
      if (type !== 'all') { w.push('c.content_type = ?'); p.push(TYPES[type]); }
      if (price !== 'all') { w.push('c.price_type = ?'); p.push(price === 'free' ? 'Free' : 'Paid'); }
      if (est !== 'all') {
        w.push("c.content_type = 'Event'");
        if (est === 'upcoming') w.push('e.start_date > CURDATE()');
        if (est === 'ongoing') w.push('e.start_date <= CURDATE() AND e.end_date >= CURDATE()');
        if (est === 'ended') w.push('e.end_date < CURDATE()');
      }
      const rows = await all(
        `SELECT c.content_id AS id, LOWER(c.content_type) AS type, c.name, c.image_path AS image, ci.name AS cityName,
           LOWER(c.price_type) AS price, e.start_date AS startDate, e.end_date AS endDate, c.created_at AS createdAt
         FROM tourism_content c JOIN cities ci ON ci.city_id = c.city_id LEFT JOIN events e ON e.content_id = c.content_id
         WHERE ${w.join(' AND ')}`, p);
      out.push(...rows.map((r) => (r.type === 'event' ? { ...r, status: eventStatus(r.startDate, r.endDate) } : r)));
    }
    out.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.id - a.id));
    res.json(out);
  } catch (e) { next(e); }
});

router.get('/admin/content/:id', async (req, res, next) => {
  try {
    const cid = vId(req.params.id);
    const c = cid && await one(
      `SELECT c.content_id AS id, LOWER(c.content_type) AS type, c.city_id AS cityId, c.name, c.description, c.image_path AS image,
         c.location, LOWER(c.price_type) AS price, c.map_embed_url AS mapUrl, COALESCE(d.opening_hours, a.opening_hours) AS openingHours,
         e.start_date AS startDate, e.end_date AS endDate, TIME_FORMAT(e.start_time, '%H:%i') AS startTime, TIME_FORMAT(e.end_time, '%H:%i') AS endTime
       FROM tourism_content c LEFT JOIN destinations d ON d.content_id = c.content_id LEFT JOIN attractions a ON a.content_id = c.content_id
       LEFT JOIN events e ON e.content_id = c.content_id WHERE c.content_id = ?`, [cid]);
    if (!c) throw notFound();
    const im = await one(
      `SELECT (SELECT COUNT(DISTINCT user_id) FROM favorites WHERE content_id = ?) AS fav,
        (SELECT COUNT(DISTINCT plan_id) FROM travel_plan_items WHERE content_id = ?) AS plans,
        (SELECT COUNT(*) FROM ratings_reviews WHERE content_id = ?) AS reviews,
        (SELECT COUNT(*) FROM (SELECT user_id FROM favorites WHERE content_id = ? UNION
           SELECT p.user_id FROM travel_plan_items i JOIN travel_plans p ON p.plan_id = i.plan_id WHERE i.content_id = ?) u) AS users`, [cid, cid, cid, cid, cid]);
    res.json({ ...c, impact: im });
  } catch (e) { next(e); }
});

/** FR04.7 / FR15.7: optional HTTPS Google Maps Embed URL only. */
function mapUrl(v) {
  const u = s(v);
  if (!u) return null;
  if (u.length > 2048) throw fieldError('mapUrl', 'v_max', { max: 2048 });
  let url;
  try { url = new URL(u); } catch { throw fieldError('mapUrl', 'v_map'); }
  const okHost = ['www.google.com', 'google.com', 'maps.google.com'].includes(url.hostname);
  if (url.protocol !== 'https:' || !okHost || !url.pathname.startsWith('/maps/embed')) throw fieldError('mapUrl', 'v_map');
  return url.toString();
}

function contentFields(b, type) {
  const f = {
    name: text(b.name, 'name', 3, 100),
    description: text(b.description, 'description', 10, 2000),
    location: text(b.location, 'location', 3, 300),
    cityId: vId(b.cityId),
    price: s(b.price) === 'free' ? 'Free' : s(b.price) === 'paid' ? 'Paid' : null,
    mapUrl: mapUrl(b.mapUrl)
  };
  if (!f.cityId) throw fieldError('cityId', 'v_required');
  if (!f.price) throw fieldError('price', 'v_required');
  if (type === 'event') {
    f.startDate = s(b.startDate); f.endDate = s(b.endDate);
    if (!isDate(f.startDate)) throw fieldError('startDate', 'v_required');
    if (!isDate(f.endDate)) throw fieldError('endDate', 'v_required');
    if (f.endDate < f.startDate) throw fieldError('endDate', 'v_end_before');
    f.startTime = s(b.startTime) || null; f.endTime = s(b.endTime) || null;
    if (!!f.startTime !== !!f.endTime) throw fieldError('endTime', 'v_times_pair');
    if (f.startTime && (!isTime(f.startTime) || !isTime(f.endTime))) throw fieldError('startTime', 'v_required');
    if (f.startTime && f.startDate === f.endDate && f.endTime <= f.startTime) throw fieldError('endTime', 'v_time_after');
  } else {
    f.openingHours = text(b.openingHours, 'openingHours', 0, 200, { required: false });
  }
  return f;
}

async function checkContentDup(conn, type, f, exceptId = 0) {
  const sql = type === 'event'
    ? `SELECT 1 FROM tourism_content c JOIN events e ON e.content_id = c.content_id WHERE c.content_type = 'Event' AND c.name = ? AND c.city_id = ?
       AND e.start_date = ? AND e.end_date = ? AND c.content_id <> ?`
    : 'SELECT 1 FROM tourism_content WHERE content_type = ? AND name = ? AND city_id = ? AND content_id <> ?';
  const params = type === 'event' ? [f.name, f.cityId, f.startDate, f.endDate, exceptId] : [TYPES[type], f.name, f.cityId, exceptId];
  const [rows] = await conn.query(sql, params); // collation is case-insensitive; values are trimmed
  if (rows.length) throw fieldError('name', 'v_content_dup', undefined, 409);
}

async function writeSubtype(conn, type, id, f, insert) {
  if (type === 'event') {
    if (insert) await conn.query('INSERT INTO events (content_id, start_date, end_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)', [id, f.startDate, f.endDate, f.startTime, f.endTime]);
    else await conn.query('UPDATE events SET start_date = ?, end_date = ?, start_time = ?, end_time = ? WHERE content_id = ?', [f.startDate, f.endDate, f.startTime, f.endTime, id]);
  } else {
    const table = type === 'destination' ? 'destinations' : 'attractions';
    if (insert) await conn.query(`INSERT INTO ${table} (content_id, opening_hours) VALUES (?, ?)`, [id, f.openingHours]);
    else await conn.query(`UPDATE ${table} SET opening_hours = ? WHERE content_id = ?`, [f.openingHours, id]);
  }
}

router.post('/admin/content', imageField('image'), async (req, res, next) => {
  let img = null;
  try {
    const type = s(req.body.type);
    if (!TYPES[type]) throw fieldError('type', 'v_required');
    const f = contentFields(req.body, type);
    if (type === 'event' && f.endDate < todaySA()) throw fieldError('endDate', 'v_event_ended'); // cannot create an Ended event
    if (!req.file) throw fieldError('image', 'v_image');
    img = await processImage(req.file);
    const id = await tx(async (conn, after) => {
      const [[c]] = await conn.query('SELECT city_id FROM cities WHERE city_id = ? AND deleted_at IS NULL FOR SHARE', [f.cityId]);
      if (!c) throw fieldError('cityId', 'v_required');
      await checkContentDup(conn, type, f);
      const [r] = await conn.query(
        'INSERT INTO tourism_content (city_id, content_type, name, description, image_path, location, price_type, map_embed_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [f.cityId, TYPES[type], f.name, f.description, img.publicPath, f.location, f.price, f.mapUrl]);
      await writeSubtype(conn, type, r.insertId, f, true);
      after(() => img.commit());
      return r.insertId;
    });
    audit(req, 'create_content', { contentId: id });
    res.status(201).json({ id });
  } catch (e) { if (img) img.discard(); next(e); }
});

router.put('/admin/content/:id', imageField('image'), async (req, res, next) => {
  let img = null;
  try {
    const cid = vId(req.params.id); if (!cid) throw notFound();
    const cur = await one('SELECT LOWER(content_type) AS type FROM tourism_content WHERE content_id = ?', [cid]);
    if (!cur) throw notFound();
    const f = contentFields(req.body, cur.type); // content type itself cannot change (FR15.8)
    img = await processImage(req.file);
    await tx(async (conn, after) => {
      const [[c]] = await conn.query('SELECT * FROM tourism_content WHERE content_id = ? FOR UPDATE', [cid]);
      if (!c) throw notFound();
      if (f.cityId !== c.city_id) {
        const [[ci]] = await conn.query('SELECT city_id FROM cities WHERE city_id = ? AND deleted_at IS NULL FOR SHARE', [f.cityId]);
        if (!ci) throw fieldError('cityId', 'v_required');
      }
      await checkContentDup(conn, cur.type, f, cid);
      await conn.query(
        'UPDATE tourism_content SET city_id = ?, name = ?, description = ?, image_path = ?, location = ?, price_type = ?, map_embed_url = ? WHERE content_id = ?',
        [f.cityId, f.name, f.description, img ? img.publicPath : c.image_path, f.location, f.price, f.mapUrl, cid]);
      await writeSubtype(conn, cur.type, cid, f, false);
      if (img) { after(() => img.commit()); after(() => removeImage(c.image_path)); }
    });
    audit(req, 'edit_content', { contentId: cid });
    res.json({ ok: true });
  } catch (e) { if (img) img.discard(); next(e); }
});

// DELETE /api/admin/content/:id?confirm=1  (FR15.11, FR15.12)
router.delete('/admin/content/:id', async (req, res, next) => {
  try {
    if (req.query.confirm !== '1') throw badRequest('confirm_needed');
    const cid = vId(req.params.id); if (!cid) throw notFound();
    const users = await tx(async (conn, after) => {
      const [[c]] = await conn.query('SELECT content_id, name, LOWER(content_type) AS type, image_path FROM tourism_content WHERE content_id = ? FOR UPDATE', [cid]);
      if (!c) throw notFound();
      const [plans] = await conn.query(
        'SELECT DISTINCT p.plan_id, p.user_id FROM travel_plan_items i JOIN travel_plans p ON p.plan_id = i.plan_id WHERE i.content_id = ? ORDER BY p.plan_id', [cid]);
      for (const p of plans) await conn.query('SELECT plan_id FROM travel_plans WHERE plan_id = ? FOR UPDATE', [p.plan_id]);
      const [favs] = await conn.query('SELECT user_id FROM favorites WHERE content_id = ? ORDER BY user_id FOR UPDATE', [cid]);
      const favUsers = new Set(favs.map((f) => f.user_id));
      const planUsers = new Set(plans.map((p) => p.user_id));
      // CASCADE removes subtype row, favorites, plan items and ratings/reviews.
      await conn.query('DELETE FROM tourism_content WHERE content_id = ?', [cid]);
      for (const p of plans) {
        const [rows] = await conn.query('SELECT plan_item_id, visit_date FROM travel_plan_items WHERE plan_id = ? ORDER BY visit_date, display_order, plan_item_id', [p.plan_id]);
        let day = null; let n = 0;
        for (const r of rows) {
          if (r.visit_date !== day) { day = r.visit_date; n = 0; }
          await conn.query('UPDATE travel_plan_items SET display_order = ? WHERE plan_item_id = ?', [++n, r.plan_item_id]);
        }
      }
      // One notification per affected user, without a link to the deleted content.
      const affected = [...new Set([...favUsers, ...planUsers])].sort((a, b) => a - b);
      for (const u of affected) {
        const where = favUsers.has(u) && planUsers.has(u) ? 'w_both' : favUsers.has(u) ? 'w_fav' : 'w_plans';
        await notify(conn, u, 'n_content_deleted', { content: c.name, type: c.type, where });
      }
      after(() => removeImage(c.image_path));
      return affected.length;
    });
    audit(req, 'delete_content', { contentId: cid, notified: users });
    res.json({ ok: true, notified: users });
  } catch (e) { next(e); }
});

// ================= Review moderation (FR15.13 - FR15.15) =================
router.get('/admin/reviews', async (req, res, next) => {
  try {
    const q = keyword(req.query.q);
    const type = oneOf(req.query.type, ['destination', 'attraction', 'event']);
    const rating = oneOf(req.query.rating, ['1', '2', '3', '4', '5']);
    const w = ['1=1']; const p = [];
    if (q) { w.push('(a.username LIKE ? OR c.name LIKE ?)'); p.push(like(q), like(q)); }
    if (type !== 'all') { w.push('c.content_type = ?'); p.push(TYPES[type]); }
    if (rating !== 'all') { w.push('r.rating = ?'); p.push(Number(rating)); }
    if (req.query.withText === '1') w.push('r.review_text IS NOT NULL');
    const rows = await all(
      `SELECT r.review_id AS id, a.username, c.content_id AS contentId, c.name AS contentName, LOWER(c.content_type) AS contentType,
         r.rating, r.review_text AS text, r.created_at AS createdAt, r.updated_at AS updatedAt, (r.updated_at > r.created_at) AS edited
       FROM ratings_reviews r JOIN accounts a ON a.account_id = r.user_id JOIN tourism_content c ON c.content_id = r.content_id
       WHERE ${w.join(' AND ')} ORDER BY r.created_at DESC, r.review_id DESC`, p);
    res.json(rows.map((r) => ({ ...r, edited: !!r.edited })));
  } catch (e) { next(e); }
});

router.post('/admin/reviews/:id/remove-text', async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const rid = vId(req.params.id); if (!rid) throw notFound();
    const reason = text(req.body.reason, 'reason', 3, 500);
    await tx(async (conn) => {
      const [[r]] = await conn.query(
        `SELECT r.review_id, r.user_id, r.review_text, c.name, c.content_type FROM ratings_reviews r
         JOIN tourism_content c ON c.content_id = r.content_id WHERE r.review_id = ? FOR UPDATE`, [rid]);
      if (!r) throw notFound();
      if (!r.review_text) throw conflict('mod_no_text');
      // Stars, average, count, dates and updated_at stay unchanged (FR15.15).
      await conn.query('UPDATE ratings_reviews SET review_text = NULL, updated_at = updated_at WHERE review_id = ?', [rid]);
      const nid = await notify(conn, r.user_id, 'n_moderated', { content: r.name, reason });
      await conn.query(
        'INSERT INTO review_moderation (review_id, administrator_id, content_type, content_name, reason, notification_id) VALUES (?, ?, ?, ?, ?, ?)',
        [rid, req.user.id, r.content_type, r.name, reason, nid]);
    });
    log.info('review_moderated', { requestId: req.id, adminId: req.user.id, reviewId: rid });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/admin/moderation', async (_req, res, next) => {
  try {
    res.json(await all(
      `SELECT m.moderation_id AS id, m.review_id AS reviewId, a.username AS admin, LOWER(m.content_type) AS contentType,
         m.content_name AS contentName, m.reason, m.moderated_at AS at
       FROM review_moderation m JOIN accounts a ON a.account_id = m.administrator_id ORDER BY m.moderated_at DESC, m.moderation_id DESC`));
  } catch (e) { next(e); }
});

export { pool };
