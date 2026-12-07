// Shared functionality - Notification Management (decision 18): each user sees only their own notifications.
import { Router } from 'express';
import { all, one, pool } from '../../db.js';
import { requireRole } from '../../middleware/auth.js';
import { id as vId } from '../../lib/validate.js';
import { notFound } from '../../lib/errors.js';

export const router = Router();
router.use('/notifications', requireRole('user', 'guide', 'admin'));

router.get('/notifications', async (req, res, next) => {
  try {
    const rows = await all(
      'SELECT notification_id AS id, message, is_read AS isRead, created_at AS createdAt FROM notifications WHERE recipient_id = ? ORDER BY created_at DESC, notification_id DESC LIMIT 200',
      [req.user.id]);
    res.json(rows.map((r) => {
      let m; try { m = JSON.parse(r.message); } catch { m = { text: r.message }; }
      return { id: r.id, ...m, isRead: !!r.isRead, createdAt: r.createdAt };
    }));
  } catch (e) { next(e); }
});

// Polled by the browser with X-Background: 1 so it does not extend the idle timeout.
router.get('/notifications/unread-count', async (req, res, next) => {
  try {
    const r = await one('SELECT COUNT(*) n FROM notifications WHERE recipient_id = ? AND is_read = 0', [req.user.id]);
    res.json({ unread: r.n });
  } catch (e) { next(e); }
});

router.post('/notifications/:id/read', async (req, res, next) => {
  try {
    const nid = vId(req.params.id); if (!nid) throw notFound();
    const [r] = await pool.query('UPDATE notifications SET is_read = 1 WHERE notification_id = ? AND recipient_id = ?', [nid, req.user.id]);
    if (!r.affectedRows) throw notFound();
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/notifications/read-all', async (req, res, next) => {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE recipient_id = ? AND is_read = 0', [req.user.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});
