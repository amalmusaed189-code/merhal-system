// Scheduling rules shared by FR09, FR12 and FR13.
import { notify } from '../../lib/notify.js';
import { REASON } from '../accounts/lifecycle.js';
import { pool, tx } from '../../db.js';
import { log } from '../../lib/log.js';

/** Two periods overlap when Start A < End B AND End A > Start B (adjacent periods do not overlap). */
export const overlaps = (s1, e1, s2, e2) => s1 < e2 && e1 > s2;

/**
 * FR09.5 / FR12.5: the whole period must be covered by one availability period
 * or by several consecutive periods without gaps.
 */
export function covered(periods, start, end) {
  const list = [...periods].sort((a, b) => (a.start < b.start ? -1 : 1));
  let cur = start;
  for (const p of list) {
    if (p.start <= cur && p.end > cur) cur = p.end;
    if (cur >= end) return true;
  }
  return cur >= end;
}

export async function availabilityOf(conn, guideId, excludeId = null) {
  const [rows] = await conn.query(
    'SELECT availability_id AS id, start_datetime AS start, end_datetime AS end FROM guide_availability WHERE guide_id = ? AND availability_id <> ? ORDER BY start_datetime',
    [guideId, excludeId || 0]);
  return rows;
}

export async function acceptedOverlap(conn, guideId, start, end, exceptId = 0) {
  const [rows] = await conn.query(
    `SELECT request_id FROM service_requests WHERE guide_id = ? AND status = 'Accepted' AND request_id <> ?
     AND start_datetime < ? AND end_datetime > ? LIMIT 1`, [guideId, exceptId, end, start]);
  return rows.length > 0;
}

/** Rejects one Pending request automatically and notifies its owner. */
export async function autoReject(conn, r, reason, reasonKey, guideName) {
  await conn.query("UPDATE service_requests SET status = 'Rejected', rejection_reason = ? WHERE request_id = ? AND status = 'Pending'", [reason, r.request_id]);
  await notify(conn, r.user_id, 'n_rejected_sys', { service: r.service_name, guide: guideName, reasonKey });
  log.info('request_auto_rejected', { serviceRequestId: r.request_id, reason: reasonKey }); // logged inside the transaction
}

/**
 * FR13.10: Pending requests whose start time has been reached become Rejected.
 * Runs every 60 seconds and once at start-up; a second run never starts while one is running.
 */
let running = false;
export async function rejectStartedRequests() {
  if (running) return 0;
  running = true;
  let count = 0;
  try {
    const [guides] = await pool.query(
      `SELECT DISTINCT p.account_id FROM service_requests r JOIN tour_guide_profiles p ON p.guide_id = r.guide_id
       WHERE r.status = 'Pending' AND r.start_datetime <= NOW()`);
    for (const g of guides) {
      count += await tx(async (conn) => {
        await conn.query('SELECT account_id FROM accounts WHERE account_id = ? FOR UPDATE', [g.account_id]); // guide-level lock
        const [rows] = await conn.query(
          `SELECT r.request_id, r.user_id, r.service_name, p.display_name FROM service_requests r
           JOIN tour_guide_profiles p ON p.guide_id = r.guide_id
           WHERE p.account_id = ? AND r.status = 'Pending' AND r.start_datetime <= NOW() ORDER BY r.request_id FOR UPDATE`, [g.account_id]);
        for (const r of rows) await autoReject(conn, r, REASON.startReached, 'r_start_reached', r.display_name);
        return rows.length;
      });
    }
  } catch (e) {
    log.error('background_task_failed', { task: 'auto_reject', message: e.message });
  } finally { running = false; }
  return count;
}
