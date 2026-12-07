// Module 1 - User Account Management: FR01 (registration) and FR02 (login, logout, sessions, self-deactivation/deletion).
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { body } from 'express-validator';
import { pool, tx, one } from '../../db.js';
import { config } from '../../config.js';
import { AppError, fieldError, badRequest, conflict, forbidden } from '../../lib/errors.js';
import { hashPassword, verifyPassword, fakeVerify, passwordProblem } from '../../lib/passwords.js';
import { checked, msg, username as vUsername } from '../../lib/validate.js';
import { log } from '../../lib/log.js';
import { newCsrf, requireRole, roleKey } from '../../middleware/auth.js';
import { lockForLifecycle, openAcceptedCount, deactivate, reactivate, deleteAccount } from './lifecycle.js';

export const router = Router();

/** Shared by registration (FR01) and administrator account creation (FR14.3). */
export async function createAccount({ role, username, password, confirmPassword }) {
  const name = vUsername(username);
  const p = passwordProblem(password, confirmPassword);
  if (p) throw fieldError(p.field, p.code);
  const dbRole = role === 'tour_guide' ? 'tour_guide' : role === 'registered_user' ? 'registered_user' : null;
  if (!dbRole) throw fieldError('accountType', 'v_required');
  const hash = await hashPassword(password);
  try {
    return await tx(async (conn) => {
      const [dup] = await conn.query('SELECT account_id FROM accounts WHERE username = ? FOR UPDATE', [name]);
      if (dup.length) throw fieldError('username', 'v_user_taken', undefined, 409);
      const [r] = await conn.query('INSERT INTO accounts (username, password_hash, role) VALUES (?, ?, ?)', [name, hash, dbRole]);
      return r.insertId;
    });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') throw fieldError('username', 'v_user_taken', undefined, 409);
    throw e;
  }
}

async function profileComplete(accountId) {
  const p = await one('SELECT guide_id, license_number FROM tour_guide_profiles WHERE account_id = ? AND deleted_at IS NULL', [accountId]);
  return !!(p && p.license_number);
}

async function sessionUser(user) {
  if (!user) return null;
  const out = { ...user };
  if (user.role === 'guide') out.profileComplete = await profileComplete(user.id);
  if (user.role !== 'admin') {
    const r = await one('SELECT COUNT(*) n FROM notifications WHERE recipient_id = ? AND is_read = 0', [user.id]);
    out.unread = r.n;
  }
  return out;
}

// GET /api/session - who am I + CSRF token (creates an anonymous 15-minute session for guests).
router.get('/session', async (req, res, next) => {
  try {
    if (!req.session.csrf || (!req.session.accountId && Date.now() - req.session.csrfAt > config.limits.anonymousMs)) newCsrf(req.session);
    res.json({ user: await sessionUser(req.user), csrf: req.session.csrf, sessionEnded: !!req.sessionEnded });
  } catch (e) { next(e); }
});

// POST /api/auth/register (FR01)
router.post('/auth/register',
  body('accountType').isIn(['registered_user', 'tour_guide']).withMessage(msg('v_required')),
  checked,
  async (req, res, next) => {
    try {
      const { accountType, username, password, confirmPassword } = req.body;
      const id = await createAccount({ role: accountType, username, password, confirmPassword });
      log.info('account_registered', { requestId: req.id, accountId: id });
      res.status(201).json({ ok: true }); // FR01.6: no automatic login
    } catch (e) { next(e); }
  });

// ---- Login protection (FR02.3) ----
const ipLimiter = rateLimit({
  windowMs: config.limits.loginWindowMs,
  limit: config.limits.ipLoginLimit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    log.warn('login_ip_limit', { requestId: req.id });
    res.status(429).json({ error: { code: 'e_ip_limit' } });
  }
});
// Unknown usernames get the same 5-attempt behaviour in memory, so messages never reveal whether an account exists.
const ghost = new Map();
function ghostAttempt(name) {
  const k = name.toLowerCase(); const now = Date.now();
  let g = ghost.get(k);
  if (g && g.lockUntil && g.lockUntil <= now) g = null;
  if (g && g.lockUntil > now) return 'e_locked';
  if (!g || now - g.first > config.limits.loginWindowMs) g = { first: now, n: 0, lockUntil: 0 };
  g.n++;
  if (g.n >= config.limits.maxFailed) g.lockUntil = now + config.limits.lockoutMs;
  ghost.set(k, g);
  if (ghost.size > 10000) ghost.clear();
  return 'e_login';
}

/**
 * Checks username + password with lockout rules. Returns the account row when the password is correct
 * (any status except Deleted). Throws the generic login error otherwise.
 */
async function checkCredentials(req, username, password) {
  const name = String(username || '').trim();
  if (!name || typeof password !== 'string' || !password) throw new AppError(400, 'e_login');
  const acc = await one("SELECT * FROM accounts WHERE username = ? AND status <> 'Deleted'", [name]);
  if (!acc) {
    await fakeVerify(password);
    log.warn('login_failed', { requestId: req.id });
    throw new AppError(401, ghostAttempt(name));
  }
  const ok = await verifyPassword(acc.password_hash, password); // slow hash is done before taking any lock
  return tx(async (conn) => {
    const [[a]] = await conn.query('SELECT * FROM accounts WHERE account_id = ? FOR UPDATE', [acc.account_id]);
    const [[{ now }]] = await conn.query('SELECT NOW() AS now');
    if (a.lockout_until && a.lockout_until > now) {
      log.warn('login_locked', { requestId: req.id, accountId: a.account_id });
      throw new AppError(401, 'e_locked'); // attempts during lockout do not extend it
    }
    if (!ok) {
      const fresh = !a.first_failed_attempt_at || a.lockout_until ||
        (await conn.query('SELECT ? < NOW() - INTERVAL 15 MINUTE AS old', [a.first_failed_attempt_at]))[0][0].old;
      const n = fresh ? 1 : a.failed_login_attempts + 1;
      const lock = n >= config.limits.maxFailed;
      await conn.query(
        `UPDATE accounts SET failed_login_attempts = ?, first_failed_attempt_at = ${fresh ? 'NOW()' : 'first_failed_attempt_at'},
         lockout_until = ${lock ? 'NOW() + INTERVAL 15 MINUTE' : 'NULL'} WHERE account_id = ?`, [n, a.account_id]);
      log.warn('login_failed', { requestId: req.id, accountId: a.account_id, locked: lock });
      return { failed: lock ? 'e_locked' : 'e_login' };
    }
    await conn.query(
      'UPDATE accounts SET failed_login_attempts = 0, first_failed_attempt_at = NULL, lockout_until = NULL WHERE account_id = ?',
      [a.account_id]);
    return { account: a };
  }).then((r) => {
    if (r.failed) throw new AppError(401, r.failed); // counters were committed before the error is sent
    return r.account;
  });
}

// POST /api/auth/login (FR02.1 - FR02.3)
router.post('/auth/login', ipLimiter, async (req, res, next) => {
  try {
    const acc = await checkCredentials(req, req.body.username, req.body.password);
    if (acc.status === 'Inactive') {
      // Shown only after a correct password.
      if (acc.deactivated_by === 'Self') return res.json({ reactivate: true });
      throw new AppError(403, 'e_admin_deact');
    }
    // Regenerate the session ID and CSRF token after login (FR02.4, decision 21).
    await new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())));
    const now = Date.now();
    Object.assign(req.session, { accountId: acc.account_id, sv: acc.session_version, loginAt: now, lastSeen: now });
    req.session.cookie.maxAge = config.limits.absoluteMs;
    newCsrf(req.session);
    const user = { id: acc.account_id, username: acc.username, role: roleKey(acc.role) };
    log.info('login_success', { requestId: req.id, accountId: acc.account_id });
    res.json({ user: await sessionUser(user), csrf: req.session.csrf });
  } catch (e) { next(e); }
});

// POST /api/auth/reactivate - self-deactivated owner reactivates with username + password + confirmation (FR02.7)
router.post('/auth/reactivate', ipLimiter, async (req, res, next) => {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const acc = await checkCredentials(req, req.body.username, req.body.password);
    if (acc.status !== 'Inactive' || acc.deactivated_by !== 'Self') {
      throw new AppError(acc.status === 'Inactive' ? 403 : 409, acc.status === 'Inactive' ? 'e_admin_deact' : 'reactivate_none');
    }
    await tx(async (conn) => {
      const a = await lockForLifecycle(conn, acc.account_id);
      if (a.status !== 'Inactive' || a.deactivated_by !== 'Self') throw conflict('reactivate_none');
      await reactivate(conn, a);
    });
    log.info('account_reactivated_self', { requestId: req.id, accountId: acc.account_id });
    res.json({ ok: true }); // a new login is required afterwards
  } catch (e) { next(e); }
});

// POST /api/auth/logout (FR02.5) - ends only this session.
router.post('/auth/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('merhal.sid', { path: '/' });
    res.json({ ok: true });
  });
});

// ---- Account settings (Registered User and Tour Guide) ----
router.get('/account', requireRole('user', 'guide'), async (req, res, next) => {
  try {
    const a = await one('SELECT account_id AS id, username, role, status, created_at AS createdAt FROM accounts WHERE account_id = ?', [req.user.id]);
    a.role = roleKey(a.role);
    a.openAccepted = await openAcceptedCount(pool, { account_id: req.user.id, role: req.user.role === 'user' ? 'registered_user' : 'tour_guide' });
    res.json(a);
  } catch (e) { next(e); }
});

async function selfLifecycle(req, res, next, action) {
  try {
    if (req.body.confirm !== true) throw badRequest('confirm_needed');
    const a0 = await one('SELECT password_hash FROM accounts WHERE account_id = ?', [req.user.id]);
    if (!(await verifyPassword(a0.password_hash, String(req.body.password || '')))) throw fieldError('password', 'e_wrong_pw');
    await tx(async (conn, after) => {
      const acc = await lockForLifecycle(conn, req.user.id);
      if (!acc || acc.status !== 'Active') throw forbidden();
      if (acc.role === 'administrator') throw forbidden();
      if (await openAcceptedCount(conn, acc)) throw conflict('e_has_accepted');
      if (action === 'deactivate') await deactivate(conn, acc, 'Self');
      else await deleteAccount(conn, acc, after);
    });
    log.info(action === 'deactivate' ? 'account_deactivated_self' : 'account_deleted_self', { requestId: req.id, accountId: req.user.id });
    req.session.destroy(() => {
      res.clearCookie('merhal.sid', { path: '/' });
      res.json({ ok: true });
    });
  } catch (e) { next(e); }
}
router.post('/account/deactivate', requireRole('user', 'guide'), (req, res, next) => selfLifecycle(req, res, next, 'deactivate'));
router.post('/account/delete', requireRole('user', 'guide'), (req, res, next) => selfLifecycle(req, res, next, 'delete'));
