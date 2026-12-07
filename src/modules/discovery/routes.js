// Module 2 - Destination and Event Discovery: FR03 (browse and search) and FR04 (view details).
import { Router } from 'express';
import { all, one } from '../../db.js';
import { keyword, like, id as vId, oneOf } from '../../lib/validate.js';
import { notFound } from '../../lib/errors.js';
import { eventStatus } from '../../lib/time.js';

export const router = Router();

const TYPE_DB = { destination: 'Destination', attraction: 'Attraction', event: 'Event' };
const typeKey = (t) => t.toLowerCase();

// Shared SELECT for content cards (image, name, type, city, short description, price type, rating, event dates).
export const CARD_SQL = `
  SELECT c.content_id AS id, LOWER(c.content_type) AS type, c.city_id AS cityId, ci.name AS cityName, c.name,
         c.description, c.image_path AS image, LOWER(c.price_type) AS price, c.created_at AS createdAt,
         e.start_date AS startDate, e.end_date AS endDate,
         (SELECT ROUND(AVG(r.rating), 1) FROM ratings_reviews r WHERE r.content_id = c.content_id) AS avgRating,
         (SELECT COUNT(*) FROM ratings_reviews r WHERE r.content_id = c.content_id) AS ratingCount
  FROM tourism_content c
  JOIN cities ci ON ci.city_id = c.city_id
  LEFT JOIN events e ON e.content_id = c.content_id`;

export function card(row) {
  const out = { ...row, avgRating: row.avgRating == null ? null : Number(row.avgRating) };
  if (row.type === 'event') out.status = eventStatus(row.startDate, row.endDate);
  else { delete out.startDate; delete out.endDate; }
  return out;
}

async function favSet(user) {
  if (!user || user.role !== 'user') return new Set();
  const rows = await all('SELECT content_id FROM favorites WHERE user_id = ?', [user.id]);
  return new Set(rows.map((r) => r.content_id));
}

// GET /api/cities - non-deleted cities for filters and lists
router.get('/cities', async (_req, res, next) => {
  try {
    res.json(await all(
      `SELECT ci.city_id AS id, ci.name, ci.description, ci.image_path AS image,
        (SELECT COUNT(*) FROM tourism_content c LEFT JOIN events e ON e.content_id = c.content_id
          WHERE c.city_id = ci.city_id AND (e.content_id IS NULL OR e.end_date >= CURDATE())) AS places
       FROM cities ci WHERE ci.deleted_at IS NULL ORDER BY ci.name`));
  } catch (e) { next(e); }
});

// GET /api/search?q=&city=&type=&price=   (FR03.2 - FR03.7)
router.get('/search', async (req, res, next) => {
  try {
    const q = keyword(req.query.q);
    const type = oneOf(req.query.type, ['all', 'city', 'destination', 'attraction', 'event']);
    const price = oneOf(req.query.price, ['all', 'free', 'paid']);
    const cityId = req.query.city && req.query.city !== 'all' ? vId(req.query.city) : null;
    const results = [];
    // Cities have no price type: included for All or Free, excluded for Paid (FR03.5).
    if ((type === 'all' || type === 'city') && price !== 'paid') {
      const where = ['deleted_at IS NULL']; const p = [];
      if (q) { where.push('name LIKE ?'); p.push(like(q)); }
      if (cityId) { where.push('city_id = ?'); p.push(cityId); }
      const cities = await all(`SELECT city_id AS id, name, description, image_path AS image FROM cities WHERE ${where.join(' AND ')} ORDER BY name`, p);
      results.push(...cities.map((c) => ({ ...c, type: 'city' })));
    }
    if (type !== 'city') {
      const where = ['ci.deleted_at IS NULL', '(e.content_id IS NULL OR e.end_date >= CURDATE())']; // Ended events hidden (FR03.7)
      const p = [];
      if (q) { where.push('c.name LIKE ?'); p.push(like(q)); }
      if (cityId) { where.push('c.city_id = ?'); p.push(cityId); }
      if (type !== 'all') { where.push('c.content_type = ?'); p.push(TYPE_DB[type]); }
      if (price !== 'all') { where.push('c.price_type = ?'); p.push(price === 'free' ? 'Free' : 'Paid'); }
      const rows = await all(`${CARD_SQL} WHERE ${where.join(' AND ')} ORDER BY c.name`, p);
      const favs = await favSet(req.user);
      results.push(...rows.map((r) => ({ ...card(r), favorite: favs.has(r.id) })));
    }
    res.json({ results });
  } catch (e) { next(e); }
});

// GET /api/cities/:id  (FR04.2)
router.get('/cities/:id', async (req, res, next) => {
  try {
    const cid = vId(req.params.id);
    const city = cid && await one('SELECT city_id AS id, name, description, image_path AS image FROM cities WHERE city_id = ? AND deleted_at IS NULL', [cid]);
    if (!city) throw notFound();
    const rows = await all(`${CARD_SQL} WHERE c.city_id = ? AND (e.content_id IS NULL OR e.end_date >= CURDATE()) ORDER BY c.name`, [cid]);
    const favs = await favSet(req.user);
    city.content = rows.map((r) => ({ ...card(r), favorite: favs.has(r.id) }));
    res.json(city);
  } catch (e) { next(e); }
});

/** True when a Registered User has an Ended event saved in favorites or a plan (FR04.6). */
async function savedByUser(user, contentId) {
  if (!user || user.role !== 'user') return false;
  const r = await one(
    `SELECT (EXISTS(SELECT 1 FROM favorites WHERE user_id = ? AND content_id = ?)
      OR EXISTS(SELECT 1 FROM travel_plan_items i JOIN travel_plans p ON p.plan_id = i.plan_id WHERE p.user_id = ? AND i.content_id = ?)) AS saved`,
    [user.id, contentId, user.id, contentId]);
  return !!r.saved;
}

/** Loads content details if the current actor may see them; returns null otherwise. */
export async function accessibleContent(user, contentId) {
  const c = await one(
    `SELECT c.content_id AS id, LOWER(c.content_type) AS type, c.city_id AS cityId, ci.name AS cityName, c.name, c.description,
       c.image_path AS image, c.location, LOWER(c.price_type) AS price, c.map_embed_url AS mapUrl,
       COALESCE(d.opening_hours, a.opening_hours) AS openingHours,
       e.start_date AS startDate, e.end_date AS endDate, TIME_FORMAT(e.start_time, '%H:%i') AS startTime, TIME_FORMAT(e.end_time, '%H:%i') AS endTime
     FROM tourism_content c JOIN cities ci ON ci.city_id = c.city_id
     LEFT JOIN destinations d ON d.content_id = c.content_id
     LEFT JOIN attractions a ON a.content_id = c.content_id
     LEFT JOIN events e ON e.content_id = c.content_id
     WHERE c.content_id = ?`, [contentId]);
  if (!c) return null;
  if (c.type === 'event') {
    c.status = eventStatus(c.startDate, c.endDate);
    if (c.status === 'ended' && !(await savedByUser(user, contentId))) return null;
  } else { delete c.startDate; delete c.endDate; delete c.startTime; delete c.endTime; }
  if (c.type === 'event') delete c.openingHours;
  return c;
}

// GET /api/content/:id  (FR04.3 - FR04.8)
router.get('/content/:id', async (req, res, next) => {
  try {
    const cid = vId(req.params.id);
    const c = cid && await accessibleContent(req.user, cid);
    if (!c) throw notFound();
    const stats = await one('SELECT ROUND(AVG(rating), 1) AS avg, COUNT(*) AS n FROM ratings_reviews WHERE content_id = ?', [cid]);
    c.avgRating = stats.avg == null ? null : Number(stats.avg);
    c.ratingCount = stats.n;
    // Newest first by original publication date (decision 8).
    c.reviews = await all(
      `SELECT r.review_id AS id, a.username, r.user_id AS userId, r.rating, r.review_text AS text,
         r.created_at AS createdAt, r.updated_at AS updatedAt, (r.updated_at > r.created_at) AS edited
       FROM ratings_reviews r JOIN accounts a ON a.account_id = r.user_id
       WHERE r.content_id = ? ORDER BY r.created_at DESC, r.review_id DESC`, [cid]);
    c.reviews.forEach((r) => { r.edited = !!r.edited; });
    if (req.user && req.user.role === 'user') {
      c.favorite = !!(await one('SELECT 1 AS x FROM favorites WHERE user_id = ? AND content_id = ?', [req.user.id, cid]));
      c.myReview = c.reviews.find((r) => r.userId === req.user.id) || null;
    }
    c.reviews.forEach((r) => { delete r.userId; });
    res.json(c);
  } catch (e) { next(e); }
});

export { typeKey };
