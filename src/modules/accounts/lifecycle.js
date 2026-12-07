// Account lifecycle shared by FR02 (self) and FR14 (administrator):
// deactivation, reactivation and permanent deletion with their effects on service requests.
import { notify } from '../../lib/notify.js';

// Automatic rejection reasons are stored as text in service_requests.rejection_reason.
export const REASON = {
  startReached: 'The request was automatically rejected because its scheduled start time was reached before acceptance.',
  overlap: 'The request was automatically rejected because the tour guide accepted another request for an overlapping period.',
  availability: "The request was automatically rejected because the tour guide's availability no longer covers the requested period.",
  guideDeactivated: 'The request was automatically rejected because the tour guide account was deactivated.',
  guideDeleted: 'The request was automatically rejected because the tour guide account was deleted.'
};

/** Locks account rows in ascending ID order (decision 24 lock ordering) and returns them by ID. */
export async function lockAccounts(conn, ids) {
  const sorted = [...new Set(ids.filter(Boolean))].sort((a, b) => a - b);
  const map = {};
  for (const id of sorted) {
    const [rows] = await conn.query('SELECT * FROM accounts WHERE account_id = ? FOR UPDATE', [id]);
    if (rows[0]) map[id] = rows[0];
  }
  return map;
}

export async function guideIdOf(conn, accountId) {
  const [rows] = await conn.query('SELECT guide_id, display_name FROM tour_guide_profiles WHERE account_id = ?', [accountId]);
  return rows[0] || null;
}

/** Locks the account plus every other account whose requests will change, then returns the fresh account row. */
export async function lockForLifecycle(conn, accountId) {
  const [rows] = await conn.query('SELECT account_id, role FROM accounts WHERE account_id = ?', [accountId]);
  if (!rows.length) return null;
  const ids = [accountId];
  if (rows[0].role === 'registered_user') {
    const [g] = await conn.query(
      `SELECT DISTINCT p.account_id FROM service_requests r JOIN tour_guide_profiles p ON p.guide_id = r.guide_id
       WHERE r.user_id = ? AND (r.status = 'Pending' OR (r.status = 'Accepted' AND r.end_datetime > NOW()))`, [accountId]);
    ids.push(...g.map((x) => x.account_id));
  }
  const map = await lockAccounts(conn, ids);
  return map[accountId];
}

/** Number of Accepted requests that have not ended yet for this account (FR11.6 / FR02.10). */
export async function openAcceptedCount(conn, acc) {
  if (acc.role === 'registered_user') {
    const [r] = await conn.query(
      "SELECT COUNT(*) n FROM service_requests WHERE user_id = ? AND status = 'Accepted' AND end_datetime > NOW()", [acc.account_id]);
    return r[0].n;
  }
  if (acc.role === 'tour_guide') {
    const [r] = await conn.query(
      `SELECT COUNT(*) n FROM service_requests r JOIN tour_guide_profiles p ON p.guide_id = r.guide_id
       WHERE p.account_id = ? AND r.status = 'Accepted' AND r.end_datetime > NOW()`, [acc.account_id]);
    return r[0].n;
  }
  return 0;
}

/** Pending requests: Registered User -> Cancelled (guides notified); Tour Guide -> Rejected (users notified). */
async function closePending(conn, acc, deleted) {
  if (acc.role === 'registered_user') {
    const [reqs] = await conn.query(
      `SELECT r.request_id, r.service_name, r.start_datetime, p.account_id AS guide_account
       FROM service_requests r JOIN tour_guide_profiles p ON p.guide_id = r.guide_id
       WHERE r.user_id = ? AND r.status = 'Pending' ORDER BY r.request_id FOR UPDATE`, [acc.account_id]);
    for (const r of reqs) {
      await conn.query("UPDATE service_requests SET status = 'Cancelled' WHERE request_id = ?", [r.request_id]);
      await notify(conn, r.guide_account, 'n_cancelled_sys',
        { user: deleted ? null : acc.username, service: r.service_name, start: r.start_datetime, reasonKey: deleted ? 'r_deleted' : 'r_deactivated' });
    }
    return reqs.length;
  }
  if (acc.role === 'tour_guide') {
    const g = await guideIdOf(conn, acc.account_id);
    if (!g) return 0;
    const reason = deleted ? REASON.guideDeleted : REASON.guideDeactivated;
    const [reqs] = await conn.query(
      "SELECT request_id, user_id, service_name FROM service_requests WHERE guide_id = ? AND status = 'Pending' ORDER BY request_id FOR UPDATE",
      [g.guide_id]);
    for (const r of reqs) {
      await conn.query("UPDATE service_requests SET status = 'Rejected', rejection_reason = ? WHERE request_id = ?", [reason, r.request_id]);
      await notify(conn, r.user_id, 'n_rejected_sys',
        { service: r.service_name, guide: deleted ? null : g.display_name, reasonKey: deleted ? 'r_deleted' : 'r_deactivated' });
    }
    return reqs.length;
  }
  return 0;
}

/**
 * Deactivates an account. by = 'Self' | 'Administrator'.
 * - Admin over an existing Self deactivation: only source + timestamp change (no repeated effects, FR14.6).
 * - Admin on an already admin-deactivated account: nothing happens.
 */
export async function deactivate(conn, acc, by) {
  if (acc.status === 'Inactive') {
    if (by === 'Administrator' && acc.deactivated_by === 'Self') {
      await conn.query(
        "UPDATE accounts SET deactivated_by = 'Administrator', deactivated_at = NOW(), session_version = session_version + 1 WHERE account_id = ?",
        [acc.account_id]);
      return { converted: true };
    }
    return { unchanged: true };
  }
  await conn.query(
    "UPDATE accounts SET status = 'Inactive', deactivated_by = ?, deactivated_at = NOW(), session_version = session_version + 1 WHERE account_id = ?",
    [by, acc.account_id]);
  const changed = await closePending(conn, acc, false);
  // FR14.7: administrator deactivation keeps non-ended Accepted requests and informs the other party.
  if (by === 'Administrator') {
    if (acc.role === 'registered_user') {
      const [rows] = await conn.query(
        `SELECT r.service_name, r.start_datetime, p.account_id AS other FROM service_requests r
         JOIN tour_guide_profiles p ON p.guide_id = r.guide_id
         WHERE r.user_id = ? AND r.status = 'Accepted' AND r.end_datetime > NOW()`, [acc.account_id]);
      for (const r of rows) await notify(conn, r.other, 'n_acc_deact_user', { user: acc.username, service: r.service_name, start: r.start_datetime });
    } else if (acc.role === 'tour_guide') {
      const g = await guideIdOf(conn, acc.account_id);
      if (g) {
        const [rows] = await conn.query(
          "SELECT user_id AS other, service_name, start_datetime FROM service_requests WHERE guide_id = ? AND status = 'Accepted' AND end_datetime > NOW()",
          [g.guide_id]);
        for (const r of rows) await notify(conn, r.other, 'n_acc_deact_guide', { guide: g.display_name, service: r.service_name, start: r.start_datetime });
      }
    }
  }
  return { changed };
}

export async function reactivate(conn, acc) {
  await conn.query(
    "UPDATE accounts SET status = 'Active', deactivated_by = NULL, deactivated_at = NULL WHERE account_id = ?", [acc.account_id]);
}

/** Permanent deletion (FR02.8, FR02.9, FR14.10, FR14.11). Caller checks there are no open Accepted requests. */
export async function deleteAccount(conn, acc, afterCommit) {
  await closePending(conn, acc, true);
  const id = acc.account_id;
  if (acc.role === 'registered_user') {
    await conn.query('DELETE FROM travel_plans WHERE user_id = ?', [id]); // items removed by CASCADE
    await conn.query('DELETE FROM favorites WHERE user_id = ?', [id]);
    await conn.query('DELETE FROM ratings_reviews WHERE user_id = ?', [id]); // moderation review_id -> NULL
  }
  if (acc.role === 'tour_guide') {
    const [p] = await conn.query('SELECT guide_id, image_path FROM tour_guide_profiles WHERE account_id = ? FOR UPDATE', [id]);
    if (p.length) {
      const g = p[0];
      await conn.query(
        `UPDATE tour_guide_profiles SET display_name = 'Deleted Tour Guide', biography = NULL, license_number = NULL,
         qualifications = NULL, image_path = NULL, deleted_at = NOW() WHERE guide_id = ?`, [g.guide_id]);
      await conn.query('DELETE FROM tour_guide_languages WHERE guide_id = ?', [g.guide_id]);
      await conn.query(
        "UPDATE tour_guide_services SET status = 'Deleted', deleted_at = NOW() WHERE guide_id = ? AND status = 'Active'", [g.guide_id]);
      await conn.query('DELETE FROM guide_availability WHERE guide_id = ?', [g.guide_id]);
      if (g.image_path && afterCommit) {
        const { removeImage } = await import('../../lib/images.js');
        afterCommit(() => removeImage(g.image_path));
      }
    }
  }
  await conn.query('DELETE FROM notifications WHERE recipient_id = ?', [id]);
  // '#' can never appear in a normal username, so the internal identifier never clashes (decision 37).
  await conn.query(
    `UPDATE accounts SET username = ?, password_hash = NULL, status = 'Deleted', deactivated_by = NULL, deactivated_at = NULL,
     deleted_at = NOW(), failed_login_attempts = 0, first_failed_attempt_at = NULL, lockout_until = NULL,
     session_version = session_version + 1 WHERE account_id = ?`, ['deleted#' + id, id]);
}
