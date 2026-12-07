// Module 4b - Ratings and Reviews: FR07 (one rating per user per content, optional text up to 500 characters).
import { Router } from 'express';
import { tx } from '../../db.js';
import { requireRole } from '../../middleware/auth.js';
import { id as vId, s } from '../../lib/validate.js';
import { notFound, fieldError } from '../../lib/errors.js';
import { accessibleContent } from '../discovery/routes.js';

export const router = Router();

async function lockContent(conn, user, cid) {
  // Content must still be accessible to this user (Ended events only through saved items, FR07.2 / FR04.6).
  if (!cid || !(await accessibleContent(user, cid))) throw notFound();
  const [[c]] = await conn.query('SELECT content_id FROM tourism_content WHERE content_id = ? FOR SHARE', [cid]);
  if (!c) throw notFound();
}

// PUT /api/content/:id/review {rating, text} - create or edit own rating (FR07.3 - FR07.6)
router.put('/content/:id/review', requireRole('user'), async (req, res, next) => {
  try {
    const cid = vId(req.params.id);
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw fieldError('rating', 'v_stars');
    const textValue = s(req.body.text);
    if (textValue.length > 500) throw fieldError('text', 'v_max', { max: 500 });
    const created = await tx(async (conn) => {
      await lockContent(conn, req.user, cid);
      const [[mine]] = await conn.query('SELECT review_id, rating, review_text FROM ratings_reviews WHERE user_id = ? AND content_id = ? FOR UPDATE', [req.user.id, cid]);
      if (!mine) {
        await conn.query('INSERT INTO ratings_reviews (user_id, content_id, rating, review_text) VALUES (?, ?, ?, ?)', [req.user.id, cid, rating, textValue || null]);
        return true;
      }
      if (mine.rating !== rating || (mine.review_text || '') !== textValue) {
        // updated_at changes only on the user's own edits (moderation keeps it unchanged).
        await conn.query('UPDATE ratings_reviews SET rating = ?, review_text = ?, updated_at = NOW() WHERE review_id = ?', [rating, textValue || null, mine.review_id]);
      }
      return false;
    });
    res.status(created ? 201 : 200).json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return next(fieldError('rating', 'e_dup_review', undefined, 409));
    next(e);
  }
});

// DELETE /api/content/:id/review/text - keep the stars, remove only the written text
router.delete('/content/:id/review/text', requireRole('user'), async (req, res, next) => {
  try {
    const cid = vId(req.params.id);
    await tx(async (conn) => {
      await lockContent(conn, req.user, cid);
      const [r] = await conn.query(
        'UPDATE ratings_reviews SET review_text = NULL, updated_at = NOW() WHERE user_id = ? AND content_id = ? AND review_text IS NOT NULL', [req.user.id, cid]);
      if (!r.affectedRows) throw notFound();
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/content/:id/review - remove the whole rating and review
router.delete('/content/:id/review', requireRole('user'), async (req, res, next) => {
  try {
    const cid = vId(req.params.id);
    await tx(async (conn) => {
      await lockContent(conn, req.user, cid);
      const [r] = await conn.query('DELETE FROM ratings_reviews WHERE user_id = ? AND content_id = ?', [req.user.id, cid]);
      if (!r.affectedRows) throw notFound();
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});
