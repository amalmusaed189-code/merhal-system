// Module 4a - Favorites: FR06.
import { Router } from 'express';
import { all, tx } from '../../db.js';
import { requireRole } from '../../middleware/auth.js';
import { id as vId } from '../../lib/validate.js';
import { notFound, conflict } from '../../lib/errors.js';
import { eventStatus } from '../../lib/time.js';
import { CARD_SQL, card } from '../discovery/routes.js';

export const router = Router();
router.use('/favorites', requireRole('user'));

// GET /api/favorites  (FR06.4) - Ended events stay visible with their status.
router.get('/favorites', async (req, res, next) => {
  try {
    const rows = await all(`${CARD_SQL} JOIN favorites f ON f.content_id = c.content_id WHERE f.user_id = ? ORDER BY f.created_at DESC`, [req.user.id]);
    res.json(rows.map((r) => ({ ...card(r), favorite: true })));
  } catch (e) { next(e); }
});

// POST /api/favorites {contentId}  (FR06.3, FR06.6)
router.post('/favorites', async (req, res, next) => {
  try {
    const cid = vId(req.body.contentId); if (!cid) throw notFound();
    await tx(async (conn) => {
      const [[c]] = await conn.query(
        `SELECT c.content_id, e.start_date, e.end_date FROM tourism_content c LEFT JOIN events e ON e.content_id = c.content_id
         WHERE c.content_id = ? FOR SHARE`, [cid]);
      if (!c) throw notFound();
      if (c.start_date && eventStatus(c.start_date, c.end_date) === 'ended') throw conflict('e_fav_ended');
      const [dup] = await conn.query('SELECT 1 FROM favorites WHERE user_id = ? AND content_id = ? FOR UPDATE', [req.user.id, cid]);
      if (dup.length) throw conflict('fav_saved');
      await conn.query('INSERT INTO favorites (user_id, content_id) VALUES (?, ?)', [req.user.id, cid]);
    });
    res.status(201).json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return next(conflict('fav_saved'));
    next(e);
  }
});

// DELETE /api/favorites/:contentId  (FR06.5)
router.delete('/favorites/:contentId', async (req, res, next) => {
  try {
    const cid = vId(req.params.contentId); if (!cid) throw notFound();
    await tx(async (conn) => {
      const [r] = await conn.query('DELETE FROM favorites WHERE user_id = ? AND content_id = ?', [req.user.id, cid]);
      if (!r.affectedRows) throw notFound();
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});
