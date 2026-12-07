// Module 6 - Tour Guide Management: FR10 profile, FR11 services, FR12 availability, FR13 received requests.
import { Router } from 'express';
import { all, one, tx, pool } from '../../db.js';
import { requireRole } from '../../middleware/auth.js';
import { text, id as vId, s, oneOf } from '../../lib/validate.js';
import { notFound, conflict, fieldError, badRequest, forbidden, AppError } from '../../lib/errors.js';
import { normDateTime, nowSA } from '../../lib/time.js';
import { imageField, processImage, removeImage } from '../../lib/images.js';
import { notify } from '../../lib/notify.js';
import { log } from '../../lib/log.js';
import { lockAccounts, REASON } from '../accounts/lifecycle.js';
import { SERVICE_TYPES, typeKey, typeDb } from '../guides/routes.js';
import { availabilityOf, covered, acceptedOverlap, autoReject, overlaps } from '../requests/scheduling.js';

export const router = Router();
router.use('/guide', requireRole('guide'));

async function myProfile(conn, accountId, lock = false) {
  const [rows] = await conn.query(`SELECT * FROM tour_guide_profiles WHERE account_id = ?${lock ? ' FOR UPDATE' : ''}`, [accountId]);
  return rows[0] || null;
}
/** FR10.7: services and availability need a complete profile. Locks the guide's account row first (guide-level lock). */
async function lockGuide(conn, accountId) {
  await lockAccounts(conn, [accountId]);
  const p = await myProfile(conn, accountId, true);
  if (!p || !p.license_number) throw forbidden('profile_required');
  return p;
}

// ================= FR10 Profile =================
router.get('/guide/profile', async (req, res, next) => {
  try {
    const p = await myProfile(pool, req.user.id);
    if (!p) return res.json({ exists: false, languages: [] });
    const langs = await all('SELECT language_id AS id, name FROM tour_guide_languages JOIN languages USING (language_id) WHERE guide_id = ? ORDER BY language_id', [p.guide_id]);
    res.json({ exists: true, guideId: p.guide_id, displayName: p.display_name, biography: p.biography, licenseNumber: p.license_number,
      qualifications: p.qualifications, image: p.image_path, languages: langs, complete: !!p.license_number });
  } catch (e) { next(e); }
});

router.put('/guide/profile', imageField('photo'), async (req, res, next) => {
  let img = null;
  try {
    const b = req.body;
    const displayName = text(b.displayName, 'displayName', 3, 100);
    const biography = text(b.biography, 'biography', 10, 1000);
    const licenseNumber = text(b.licenseNumber, 'licenseNumber', 3, 50);
    if (!/^[A-Za-z0-9-]+$/.test(licenseNumber)) throw fieldError('licenseNumber', 'v_license_chars');
    const qualifications = text(b.qualifications, 'qualifications', 0, 500, { required: false });
    let langIds = [];
    try { langIds = JSON.parse(b.languages || '[]').map(Number).filter((n) => Number.isInteger(n) && n > 0); } catch { langIds = []; }
    const other = s(b.otherLanguage);
    if (other && other.length > 50) throw fieldError('otherLanguage', 'v_max', { max: 50 });
    if (!langIds.length && !other) throw fieldError('languages', 'v_langs');
    img = await processImage(req.file, 'photo'); // validated before any lock (FR10.10)
    const result = await tx(async (conn, after) => {
      await lockAccounts(conn, [req.user.id]);
      const old = await myProfile(conn, req.user.id, true);
      const [dupLic] = await conn.query('SELECT guide_id FROM tour_guide_profiles WHERE license_number = ? AND account_id <> ?', [licenseNumber, req.user.id]);
      if (dupLic.length) throw fieldError('licenseNumber', 'v_license_taken', undefined, 409);
      const ids = new Set(langIds);
      const [valid] = ids.size ? await conn.query('SELECT language_id FROM languages WHERE language_id IN (?)', [[...ids]]) : [[]];
      const finalIds = new Set(valid.map((v) => v.language_id));
      if (other) {
        // "Other": a new language is added once and becomes a search option (FR10.3).
        const [ex] = await conn.query('SELECT language_id FROM languages WHERE name = ?', [other]);
        if (ex.length) {
          if (finalIds.has(ex[0].language_id)) throw fieldError('otherLanguage', 'v_lang_dup');
          finalIds.add(ex[0].language_id);
        } else {
          const [ins] = await conn.query('INSERT INTO languages (name) VALUES (?)', [other]);
          finalIds.add(ins.insertId);
        }
      }
      if (!finalIds.size) throw fieldError('languages', 'v_langs');
      let imagePath = old ? old.image_path : null;
      if (img) imagePath = img.publicPath;
      else if (b.removePhoto === 'true') imagePath = null;
      let guideId;
      if (old) {
        guideId = old.guide_id;
        await conn.query(
          'UPDATE tour_guide_profiles SET display_name = ?, biography = ?, license_number = ?, qualifications = ?, image_path = ? WHERE guide_id = ?',
          [displayName, biography, licenseNumber, qualifications, imagePath, guideId]);
        await conn.query('DELETE FROM tour_guide_languages WHERE guide_id = ?', [guideId]);
      } else {
        const [ins] = await conn.query(
          'INSERT INTO tour_guide_profiles (account_id, display_name, biography, license_number, qualifications, image_path) VALUES (?, ?, ?, ?, ?, ?)',
          [req.user.id, displayName, biography, licenseNumber, qualifications, imagePath]);
        guideId = ins.insertId;
      }
      for (const lid of [...finalIds].sort((a, c) => a - c)) await conn.query('INSERT INTO tour_guide_languages (guide_id, language_id) VALUES (?, ?)', [guideId, lid]);
      if (img) after(() => img.commit());
      if (old && old.image_path && old.image_path !== imagePath) after(() => removeImage(old.image_path)); // old image removed only after COMMIT
      return { created: !old };
    });
    res.status(result.created ? 201 : 200).json({ ok: true });
  } catch (e) {
    if (img) img.discard();
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('licenseNumber', 'v_license_taken', undefined, 409));
    next(e);
  }
});

// ================= FR11 Services =================
function serviceFields(b) {
  const name = text(b.name, 'name', 3, 100);
  const description = text(b.description, 'description', 10, 1000);
  const type = typeDb(s(b.type));
  if (!type) throw fieldError('type', 'v_required');
  const duration = Number(b.duration);
  if (!Number.isInteger(duration) || duration < 15 || duration > 10080) throw fieldError('duration', 'v_duration');
  const price = Number(b.price);
  if (s(b.price) === '' || !Number.isFinite(price) || price < 0 || price > 99999999.99 || Math.round(price * 100) !== price * 100) throw fieldError('price', 'v_price');
  const cityId = vId(b.cityId);
  if (!cityId) throw fieldError('cityId', 'v_required');
  return { name, description, type, duration, price, cityId };
}
async function checkCity(conn, cityId) {
  const [[c]] = await conn.query('SELECT city_id FROM cities WHERE city_id = ? AND deleted_at IS NULL FOR SHARE', [cityId]);
  if (!c) throw fieldError('cityId', 'v_required');
}
/** FR11.6: a service linked to a Pending or non-ended Accepted request is locked for type/city/duration and deletion. */
async function serviceLocked(conn, serviceId) {
  const [[r]] = await conn.query(
    "SELECT COUNT(*) n FROM service_requests WHERE service_id = ? AND (status = 'Pending' OR (status = 'Accepted' AND end_datetime > NOW()))", [serviceId]);
  return r.n > 0;
}

router.get('/guide/services', async (req, res, next) => {
  try {
    const p = await myProfile(pool, req.user.id);
    if (!p || !p.license_number) throw forbidden('profile_required');
    const rows = await all(
      `SELECT s.service_id AS id, s.name, s.description, s.service_type AS type, s.city_id AS cityId, ci.name AS city,
         s.duration_minutes AS duration, s.price, s.created_at AS createdAt,
         (SELECT COUNT(*) FROM service_requests r WHERE r.service_id = s.service_id AND (r.status = 'Pending' OR (r.status = 'Accepted' AND r.end_datetime > NOW()))) > 0 AS locked
       FROM tour_guide_services s JOIN cities ci ON ci.city_id = s.city_id WHERE s.guide_id = ? AND s.status = 'Active' ORDER BY s.created_at DESC`, [p.guide_id]);
    res.json(rows.map((r) => ({ ...r, type: typeKey(r.type), locked: !!r.locked })));
  } catch (e) { next(e); }
});

router.post('/guide/services', async (req, res, next) => {
  try {
    const f = serviceFields(req.body);
    const id = await tx(async (conn) => {
      const p = await lockGuide(conn, req.user.id);
      await checkCity(conn, f.cityId);
      const [dup] = await conn.query("SELECT 1 FROM tour_guide_services WHERE guide_id = ? AND name = ? AND status = 'Active'", [p.guide_id, f.name]);
      if (dup.length) throw fieldError('name', 'v_svc_dup', undefined, 409);
      const [r] = await conn.query(
        'INSERT INTO tour_guide_services (guide_id, city_id, name, description, service_type, duration_minutes, price) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [p.guide_id, f.cityId, f.name, f.description, f.type, f.duration, f.price]);
      return r.insertId;
    });
    res.status(201).json({ id });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('name', 'v_svc_dup', undefined, 409));
    next(e);
  }
});

router.put('/guide/services/:id', async (req, res, next) => {
  try {
    const sid = vId(req.params.id); if (!sid) throw notFound();
    const f = serviceFields(req.body);
    await tx(async (conn) => {
      const p = await lockGuide(conn, req.user.id);
      const [[svc]] = await conn.query("SELECT * FROM tour_guide_services WHERE service_id = ? AND guide_id = ? AND status = 'Active' FOR UPDATE", [sid, p.guide_id]);
      if (!svc) throw notFound();
      if (f.cityId !== svc.city_id) await checkCity(conn, f.cityId);
      const lockedChange = f.type !== svc.service_type || f.cityId !== svc.city_id || f.duration !== svc.duration_minutes;
      if (lockedChange && await serviceLocked(conn, sid)) throw conflict('svc_locked_fields');
      const [dup] = await conn.query("SELECT 1 FROM tour_guide_services WHERE guide_id = ? AND name = ? AND status = 'Active' AND service_id <> ?", [p.guide_id, f.name, sid]);
      if (dup.length) throw fieldError('name', 'v_svc_dup', undefined, 409);
      // Existing request snapshots are never changed (FR11.7).
      await conn.query('UPDATE tour_guide_services SET name = ?, description = ?, service_type = ?, city_id = ?, duration_minutes = ?, price = ? WHERE service_id = ?',
        [f.name, f.description, f.type, f.cityId, f.duration, f.price, sid]);
    });
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('name', 'v_svc_dup', undefined, 409));
    next(e);
  }
});

router.delete('/guide/services/:id', async (req, res, next) => {
  try {
    const sid = vId(req.params.id); if (!sid) throw notFound();
    await tx(async (conn) => {
      const p = await lockGuide(conn, req.user.id);
      const [[svc]] = await conn.query("SELECT * FROM tour_guide_services WHERE service_id = ? AND guide_id = ? AND status = 'Active' FOR UPDATE", [sid, p.guide_id]);
      if (!svc) throw notFound();
      if (await serviceLocked(conn, sid)) throw conflict('svc_locked');
      await conn.query("UPDATE tour_guide_services SET status = 'Deleted', deleted_at = NOW() WHERE service_id = ?", [sid]); // soft delete
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ================= FR12 Availability =================
router.get('/guide/availability', async (req, res, next) => {
  try {
    const p = await myProfile(pool, req.user.id);
    if (!p || !p.license_number) throw forbidden('profile_required');
    const periods = await all(
      `SELECT a.availability_id AS id, a.start_datetime AS start, a.end_datetime AS end, a.end_datetime <= NOW() AS past
       FROM guide_availability a WHERE a.guide_id = ? ORDER BY a.start_datetime`, [p.guide_id]);
    const booked = await all(
      `SELECT request_id AS id, service_name AS service, start_datetime AS start, end_datetime AS end FROM service_requests
       WHERE guide_id = ? AND status = 'Accepted' AND end_datetime > NOW() ORDER BY start_datetime`, [p.guide_id]);
    res.json({ periods: periods.map((x) => ({ ...x, past: !!x.past })), booked });
  } catch (e) { next(e); }
});

/**
 * Applies a change to the guide's availability (add / edit / delete) with FR12.4, FR12.7 and FR12.8.
 * newPeriod = {start, end} or null for deletion. With dryRun the effects are reported but nothing is saved.
 */
async function changeAvailability(accountId, periodId, newPeriod, dryRun) {
  const out = await tx(async (conn) => {
    const p = await lockGuide(conn, accountId);
    let old = null;
    if (periodId) {
      [[old]] = await conn.query('SELECT * FROM guide_availability WHERE availability_id = ? AND guide_id = ? FOR UPDATE', [periodId, p.guide_id]);
      if (!old) throw notFound();
    }
    const now = nowSA();
    if (newPeriod) {
      const startChanged = !old || old.start_datetime !== newPeriod.start;
      if (startChanged && newPeriod.start < now) throw fieldError('start', 'v_period_past');
      if (newPeriod.end <= newPeriod.start) throw fieldError('end', 'v_period_end');
      const others = await availabilityOf(conn, p.guide_id, periodId);
      if (others.some((o) => overlaps(newPeriod.start, newPeriod.end, o.start, o.end))) throw fieldError('start', 'v_period_overlap', undefined, 409);
    }
    const remaining = (await availabilityOf(conn, p.guide_id, periodId)).concat(newPeriod ? [newPeriod] : []);
    // Non-ended Accepted requests must stay fully covered.
    const [accepted] = await conn.query(
      "SELECT start_datetime AS start, end_datetime AS end FROM service_requests WHERE guide_id = ? AND status = 'Accepted' AND end_datetime > NOW()", [p.guide_id]);
    const uncovered = accepted.filter((r) => !covered(remaining, r.start, r.end)).length;
    if (uncovered) throw conflict('e_avail_accepted', { params: { n: uncovered } });
    // Pending requests that lose coverage are rejected automatically.
    const [pending] = await conn.query(
      "SELECT request_id, user_id, service_name, start_datetime AS start, end_datetime AS end FROM service_requests WHERE guide_id = ? AND status = 'Pending' ORDER BY request_id FOR UPDATE",
      [p.guide_id]);
    const lost = pending.filter((r) => !covered(remaining, r.start, r.end));
    if (dryRun) return { affected: lost.length, dry: true };
    if (!newPeriod) await conn.query('DELETE FROM guide_availability WHERE availability_id = ?', [periodId]);
    else if (old) await conn.query('UPDATE guide_availability SET start_datetime = ?, end_datetime = ? WHERE availability_id = ?', [newPeriod.start, newPeriod.end, periodId]);
    else await conn.query('INSERT INTO guide_availability (guide_id, start_datetime, end_datetime) VALUES (?, ?, ?)', [p.guide_id, newPeriod.start, newPeriod.end]);
    for (const r of lost) await autoReject(conn, r, REASON.availability, 'r_avail_changed', p.display_name);
    return { affected: lost.length };
  });
  return out;
}
function periodFromBody(b) {
  const start = normDateTime(b.start); const end = normDateTime(b.end);
  if (!start) throw fieldError('start', 'v_required');
  if (!end) throw fieldError('end', 'v_required');
  return { start, end };
}
router.post('/guide/availability', async (req, res, next) => {
  try { res.status(201).json(await changeAvailability(req.user.id, null, periodFromBody(req.body), false)); } catch (e) { next(e); }
});
router.put('/guide/availability/:id', async (req, res, next) => {
  try {
    const id = vId(req.params.id); if (!id) throw notFound();
    res.json(await changeAvailability(req.user.id, id, periodFromBody(req.body), req.body.dryRun === true));
  } catch (e) { next(e); }
});
router.delete('/guide/availability/:id', async (req, res, next) => {
  try {
    const id = vId(req.params.id); if (!id) throw notFound();
    res.json(await changeAvailability(req.user.id, id, null, req.query.dryRun === '1'));
  } catch (e) { next(e); }
});

// ================= FR13 Received requests =================
router.get('/guide/requests', async (req, res, next) => {
  try {
    const p = await myProfile(pool, req.user.id);
    if (!p) return res.json([]);
    const status = oneOf(req.query.status, ['pending', 'accepted', 'rejected', 'cancelled']);
    const rows = await all(
      `SELECT r.request_id AS id, IF(u.status = 'Deleted', NULL, u.username) AS username, r.service_name AS serviceName,
         r.service_description AS serviceDescription, r.service_type AS serviceType, r.city_name AS city, r.service_price AS price,
         r.duration_minutes AS duration, r.start_datetime AS start, r.end_datetime AS end, r.notes, r.submitted_at AS submittedAt,
         LOWER(r.status) AS status, r.rejection_reason AS reason, (r.status = 'Pending' AND r.start_datetime > NOW()) AS actionable
       FROM service_requests r JOIN accounts u ON u.account_id = r.user_id
       WHERE r.guide_id = ? ${status !== 'all' ? 'AND r.status = ?' : ''} ORDER BY r.submitted_at DESC, r.request_id DESC`,
      status !== 'all' ? [p.guide_id, status[0].toUpperCase() + status.slice(1)] : [p.guide_id]);
    res.json(rows.map((r) => ({ ...r, serviceType: typeKey(r.serviceType), actionable: !!r.actionable })));
  } catch (e) { next(e); }
});

router.post('/guide/requests/:id/accept', async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const rid = vId(req.params.id); if (!rid) throw notFound();
    const result = await tx(async (conn) => {
      const [[pre]] = await conn.query('SELECT user_id FROM service_requests WHERE request_id = ?', [rid]);
      if (!pre) throw notFound();
      const accs = await lockAccounts(conn, [req.user.id, pre.user_id]);
      const p = await myProfile(conn, req.user.id, true);
      const [[r]] = await conn.query('SELECT *, start_datetime <= NOW() AS started FROM service_requests WHERE request_id = ? FOR UPDATE', [rid]);
      if (!p || !r || r.guide_id !== p.guide_id) throw notFound();
      if (r.status !== 'Pending') throw conflict('e_not_pending');
      if (r.started) {
        // FR13.10: start time reached -> automatic rejection is committed, then the error is returned.
        await autoReject(conn, r, REASON.startReached, 'r_start_reached', p.display_name);
        return { error: 'e_start_passed' };
      }
      if (!accs[pre.user_id] || accs[pre.user_id].status !== 'Active') throw conflict('e_user_inactive');
      const [[svc]] = await conn.query('SELECT status FROM tour_guide_services WHERE service_id = ? FOR SHARE', [r.service_id]);
      if (!svc || svc.status !== 'Active') throw conflict('e_service_inactive');
      const periods = await availabilityOf(conn, p.guide_id);
      if (!covered(periods, r.start_datetime, r.end_datetime)) throw conflict('e_not_covered');
      if (await acceptedOverlap(conn, p.guide_id, r.start_datetime, r.end_datetime, rid)) throw conflict('e_overlap_accepted');
      await conn.query("UPDATE service_requests SET status = 'Accepted' WHERE request_id = ?", [rid]);
      await notify(conn, r.user_id, 'n_accepted', { service: r.service_name, guide: p.display_name, start: r.start_datetime });
      // FR13.6: overlapping Pending requests of this guide are rejected in the same transaction.
      const [others] = await conn.query(
        `SELECT request_id, user_id, service_name FROM service_requests WHERE guide_id = ? AND status = 'Pending' AND request_id <> ?
         AND start_datetime < ? AND end_datetime > ? ORDER BY request_id FOR UPDATE`, [p.guide_id, rid, r.end_datetime, r.start_datetime]);
      for (const o of others) await autoReject(conn, o, REASON.overlap, 'r_overlap', p.display_name);
      return { auto: others.length };
    });
    if (result.error) throw conflict(result.error);
    log.info('request_accepted', { requestId: req.id, serviceRequestId: rid, guideAccountId: req.user.id, autoRejected: result.auto });
    res.json(result);
  } catch (e) { next(e); }
});

router.post('/guide/requests/:id/reject', async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const rid = vId(req.params.id); if (!rid) throw notFound();
    const reason = s(req.body.reason);
    if (reason.length > 500) throw fieldError('reason', 'v_max', { max: 500 });
    await tx(async (conn) => {
      await lockAccounts(conn, [req.user.id]);
      const p = await myProfile(conn, req.user.id, true);
      const [[r]] = await conn.query('SELECT * FROM service_requests WHERE request_id = ? FOR UPDATE', [rid]);
      if (!p || !r || r.guide_id !== p.guide_id) throw notFound();
      if (r.status !== 'Pending') throw conflict('e_not_pending');
      await conn.query("UPDATE service_requests SET status = 'Rejected', rejection_reason = ? WHERE request_id = ?", [reason || null, rid]);
      await notify(conn, r.user_id, 'n_rejected', { service: r.service_name, guide: p.display_name, reason: reason || null });
    });
    log.info('request_rejected', { requestId: req.id, serviceRequestId: rid, guideAccountId: req.user.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Dashboard summary
router.get('/guide/dashboard', async (req, res, next) => {
  try {
    const p = await myProfile(pool, req.user.id);
    if (!p || !p.license_number) return res.json({ complete: false });
    const k = await one(
      `SELECT (SELECT COUNT(*) FROM service_requests WHERE guide_id = ? AND status = 'Pending') AS pending,
        (SELECT COUNT(*) FROM service_requests WHERE guide_id = ? AND status = 'Accepted' AND end_datetime > NOW()) AS upcoming,
        (SELECT COUNT(*) FROM tour_guide_services WHERE guide_id = ? AND status = 'Active') AS services,
        (SELECT COUNT(*) FROM guide_availability WHERE guide_id = ? AND end_datetime > NOW()) AS periods`,
      [p.guide_id, p.guide_id, p.guide_id, p.guide_id]);
    const next5 = await all(
      `SELECT r.request_id AS id, IF(u.status = 'Deleted', NULL, u.username) AS username, r.service_name AS serviceName, r.start_datetime AS start, r.end_datetime AS end
       FROM service_requests r JOIN accounts u ON u.account_id = r.user_id
       WHERE r.guide_id = ? AND r.status = 'Accepted' AND r.end_datetime > NOW() ORDER BY r.start_datetime LIMIT 5`, [p.guide_id]);
    const visible = await one(
      `SELECT EXISTS(SELECT 1 FROM tour_guide_services s JOIN cities ci ON ci.city_id = s.city_id WHERE s.guide_id = ? AND s.status = 'Active' AND ci.deleted_at IS NULL) AS v`, [p.guide_id]);
    res.json({ complete: true, displayName: p.display_name, guideId: p.guide_id, ...k, next: next5, visible: !!visible.v });
  } catch (e) { next(e); }
});

export { SERVICE_TYPES, AppError };
