// Module 5b - Submit and Manage Service Requests: FR09 (Registered User side).
import { Router } from 'express';
import { all, tx } from '../../db.js';
import { requireRole } from '../../middleware/auth.js';
import { id as vId, s } from '../../lib/validate.js';
import { notFound, conflict, fieldError, badRequest } from '../../lib/errors.js';
import { normDateTime, nowSA, addMinutes } from '../../lib/time.js';
import { notify } from '../../lib/notify.js';
import { log } from '../../lib/log.js';
import { lockAccounts } from '../accounts/lifecycle.js';
import { typeKey } from '../guides/routes.js';
import { availabilityOf, covered, acceptedOverlap } from './scheduling.js';

export const router = Router();

// POST /api/requests {serviceId, start, notes}  (FR09.2 - FR09.7, FR09.13)
router.post('/requests', requireRole('user'), async (req, res, next) => {
  try {
    const sid = vId(req.body.serviceId); if (!sid) throw notFound();
    const start = normDateTime(req.body.start);
    if (!start) throw fieldError('start', 'v_required');
    const notes = s(req.body.notes);
    if (notes.length > 500) throw fieldError('notes', 'v_max', { max: 500 });
    const id = await tx(async (conn) => {
      const [[pre]] = await conn.query(
        'SELECT s.guide_id, p.account_id FROM tour_guide_services s JOIN tour_guide_profiles p ON p.guide_id = s.guide_id WHERE s.service_id = ?', [sid]);
      if (!pre) throw notFound();
      const accs = await lockAccounts(conn, [req.user.id, pre.account_id]); // accounts first, ascending ID
      const guideAcc = accs[pre.account_id];
      const [[svc]] = await conn.query(
        `SELECT s.*, ci.name AS city_name, ci.deleted_at AS city_deleted, p.display_name, p.license_number, p.deleted_at AS profile_deleted
         FROM tour_guide_services s JOIN cities ci ON ci.city_id = s.city_id JOIN tour_guide_profiles p ON p.guide_id = s.guide_id
         WHERE s.service_id = ? FOR SHARE`, [sid]);
      // FR09.2: eligibility revalidated inside the transaction
      if (!guideAcc || guideAcc.status !== 'Active' || svc.profile_deleted || !svc.license_number) throw conflict('guide_unavail_text');
      if (svc.status !== 'Active' || svc.city_deleted) throw conflict('svc_unavail_text');
      const end = addMinutes(start, svc.duration_minutes);
      if (start <= nowSA()) throw fieldError('start', 'e_req_past');
      const periods = await availabilityOf(conn, svc.guide_id);
      if (!covered(periods, start, end)) throw fieldError('start', 'e_req_avail', undefined, 409);
      if (await acceptedOverlap(conn, svc.guide_id, start, end)) throw fieldError('start', 'e_req_overlap', undefined, 409);
      const [r] = await conn.query(
        `INSERT INTO service_requests (user_id, guide_id, service_id, service_name, service_description, service_type, city_name,
           service_price, duration_minutes, start_datetime, end_datetime, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, svc.guide_id, sid, svc.name, svc.description, svc.service_type, svc.city_name, svc.price,
          svc.duration_minutes, start, end, notes || null]);
      await notify(conn, pre.account_id, 'n_new_request', { user: req.user.username, service: svc.name, start }); // FR09.13
      return r.insertId;
    });
    res.status(201).json({ id });
  } catch (e) { next(e); }
});

// GET /api/my-requests  (FR09.9)
router.get('/my-requests', requireRole('user'), async (req, res, next) => {
  try {
    const rows = await all(
      `SELECT r.request_id AS id, r.guide_id AS guideId, p.display_name AS guideName, ga.status AS guideStatus,
         (ga.status = 'Active' AND p.deleted_at IS NULL) AS guideLink,
         r.service_name AS serviceName, r.service_description AS serviceDescription, r.service_type AS serviceType,
         r.city_name AS city, r.service_price AS price, r.duration_minutes AS duration, r.start_datetime AS start,
         r.end_datetime AS end, r.notes, r.submitted_at AS submittedAt, LOWER(r.status) AS status, r.rejection_reason AS reason,
         (r.status = 'Pending' AND r.start_datetime > NOW()) OR (r.status = 'Accepted' AND r.start_datetime >= NOW() + INTERVAL 24 HOUR) AS canCancel
       FROM service_requests r JOIN tour_guide_profiles p ON p.guide_id = r.guide_id JOIN accounts ga ON ga.account_id = p.account_id
       WHERE r.user_id = ? ORDER BY r.submitted_at DESC, r.request_id DESC`, [req.user.id]);
    res.json(rows.map((r) => ({ ...r, serviceType: typeKey(r.serviceType), guideLink: !!r.guideLink, canCancel: !!r.canCancel,
      guideDeleted: r.guideStatus === 'Deleted' })));
  } catch (e) { next(e); }
});

// POST /api/my-requests/:id/cancel {confirm:true}  (FR09.10, FR09.11)
router.post('/my-requests/:id/cancel', requireRole('user'), async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const rid = vId(req.params.id); if (!rid) throw notFound();
    await tx(async (conn) => {
      const [[pre]] = await conn.query(
        'SELECT p.account_id FROM service_requests r JOIN tour_guide_profiles p ON p.guide_id = r.guide_id WHERE r.request_id = ? AND r.user_id = ?',
        [rid, req.user.id]);
      if (!pre) throw notFound();
      await lockAccounts(conn, [req.user.id, pre.account_id]);
      const [[r]] = await conn.query(
        `SELECT *, start_datetime > NOW() AS future, start_datetime >= NOW() + INTERVAL 24 HOUR AS far
         FROM service_requests WHERE request_id = ? FOR UPDATE`, [rid]);
      if (r.status === 'Pending' && !r.future) throw conflict('e_start_passed');
      if (r.status === 'Accepted' && !r.far) throw conflict('e_cancel_late');
      if (r.status !== 'Pending' && r.status !== 'Accepted') throw conflict('e_not_pending');
      await conn.query("UPDATE service_requests SET status = 'Cancelled' WHERE request_id = ?", [rid]);
      await notify(conn, pre.account_id, 'n_cancelled', { user: req.user.username, service: r.service_name, start: r.start_datetime });
    });
    log.info('request_cancelled', { requestId: req.id, serviceRequestId: rid, userId: req.user.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});
