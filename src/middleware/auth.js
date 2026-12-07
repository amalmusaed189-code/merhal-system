// Authentication + authorization checked on every API request (FR02.1, FR02.4, decision 3).
import crypto from 'node:crypto';
import { one } from '../db.js';
import { config } from '../config.js';
import { unauthorized, forbidden, AppError } from '../lib/errors.js';
import { log } from '../lib/log.js';

const ROLE_KEY = { registered_user: 'user', tour_guide: 'guide', administrator: 'admin' };
export const roleKey = (r) => ROLE_KEY[r];

/** Loads req.user from the session after checking idle time, 8-hour limit, status and session_version. */
export async function loadUser(req, _res, next) {
  req.user = null;
  const s = req.session;
  if (!s || !s.accountId) return next();
  try {
    const now = Date.now();
    const expired = now - s.loginAt > config.limits.absoluteMs || now - s.lastSeen > config.limits.idleMs;
    const acc = expired ? null : await one(
      'SELECT account_id, username, role, status, session_version FROM accounts WHERE account_id = ?', [s.accountId]);
    if (!acc || acc.status !== 'Active' || acc.session_version !== s.sv) {
      // Session no longer valid: remove it completely.
      await new Promise((r) => s.destroy(() => r()));
      req.sessionEnded = true;
      return next();
    }
    // Automatic background requests (e.g. notification badge) do not extend the idle time.
    if (req.get('X-Background') !== '1') s.lastSeen = now;
    req.user = { id: acc.account_id, username: acc.username, role: roleKey(acc.role) };
    next();
  } catch (e) { next(e); }
}

/** Route guard: allow only the listed roles ('user', 'guide', 'admin'). */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized(req.sessionEnded ? 'session_expired' : 'login_required'));
    if (!roles.includes(req.user.role)) {
      log.warn('unauthorized_access', { requestId: req.id, path: req.path, role: req.user.role });
      return next(forbidden());
    }
    next();
  };
}

/** Creates a fresh CSRF token (Synchronizer Token Pattern, crypto.randomBytes(32)). */
export function newCsrf(session) {
  session.csrf = crypto.randomBytes(32).toString('hex');
  session.csrfAt = Date.now();
  return session.csrf;
}

/** Rejects POST/PUT/PATCH/DELETE without a valid token with HTTP 403 (decision 21). */
export function csrfCheck(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const sent = req.get('X-CSRF-Token') || '';
  const kept = req.session && req.session.csrf;
  const bad = () => next(new AppError(403, 'e_csrf'));
  if (!kept || !sent || sent.length !== kept.length) return bad();
  if (!crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(kept))) return bad();
  // Anonymous (not logged-in) sessions last at most 15 minutes.
  if (!req.session.accountId && Date.now() - req.session.csrfAt > config.limits.anonymousMs) return bad();
  next();
}
