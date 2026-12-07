// Module 5a - Browse and Search Tour Guides: FR08 (public).
import { Router } from 'express';
import { all, one } from '../../db.js';
import { keyword, like, id as vId, oneOf } from '../../lib/validate.js';
import { notFound } from '../../lib/errors.js';

export const router = Router();

export const SERVICE_TYPES = ['Historical Tours', 'Cultural Tours', 'Nature Tours', 'Adventure Tours', 'City Tours', 'Other'];
export const typeKey = (t) => ({ 'Historical Tours': 'historical', 'Cultural Tours': 'cultural', 'Nature Tours': 'nature',
  'Adventure Tours': 'adventure', 'City Tours': 'city', Other: 'other' })[t];
export const typeDb = (k) => SERVICE_TYPES.find((t) => typeKey(t) === k) || null;

// FR08.2: Active account + complete profile + at least one Active service in a non-deleted city.
export const ELIGIBLE = `a.status = 'Active' AND p.deleted_at IS NULL AND p.license_number IS NOT NULL
  AND EXISTS (SELECT 1 FROM tour_guide_services s JOIN cities ci ON ci.city_id = s.city_id
              WHERE s.guide_id = p.guide_id AND s.status = 'Active' AND ci.deleted_at IS NULL)`;

async function decorate(guides) {
  if (!guides.length) return guides;
  const ids = guides.map((g) => g.id);
  const langs = await all(
    `SELECT gl.guide_id, l.name FROM tour_guide_languages gl JOIN languages l ON l.language_id = gl.language_id
     WHERE gl.guide_id IN (?) ORDER BY l.language_id`, [ids]);
  const svcs = await all(
    `SELECT s.guide_id, s.city_id, ci.name AS city, s.service_type FROM tour_guide_services s JOIN cities ci ON ci.city_id = s.city_id
     WHERE s.guide_id IN (?) AND s.status = 'Active' AND ci.deleted_at IS NULL ORDER BY ci.name`, [ids]);
  for (const g of guides) {
    g.languages = langs.filter((l) => l.guide_id === g.id).map((l) => l.name);
    const mine = svcs.filter((x) => x.guide_id === g.id);
    g.locations = [...new Set(mine.map((x) => x.city))];
    g.serviceTypes = [...new Set(mine.map((x) => typeKey(x.service_type)))];
  }
  return guides;
}

// GET /api/languages
router.get('/languages', async (_req, res, next) => {
  try { res.json(await all('SELECT language_id AS id, name FROM languages ORDER BY language_id')); } catch (e) { next(e); }
});

// GET /api/guides?q=&city=&language=&type=   (FR08.3 - FR08.8)
router.get('/guides', async (req, res, next) => {
  try {
    const q = keyword(req.query.q);
    const cityId = req.query.city && req.query.city !== 'all' ? vId(req.query.city) : null;
    const langId = req.query.language && req.query.language !== 'all' ? vId(req.query.language) : null;
    const type = typeDb(oneOf(req.query.type, ['historical', 'cultural', 'nature', 'adventure', 'city', 'other']));
    const where = [ELIGIBLE]; const p = [];
    if (q) { where.push('p.display_name LIKE ?'); p.push(like(q)); }
    if (langId) { where.push('EXISTS (SELECT 1 FROM tour_guide_languages gl WHERE gl.guide_id = p.guide_id AND gl.language_id = ?)'); p.push(langId); }
    if (cityId || type) {
      // Location and Service Type must match the SAME active service (decision 9).
      const sw = ["s.guide_id = p.guide_id", "s.status = 'Active'"];
      if (cityId) { sw.push('s.city_id = ?'); p.push(cityId); }
      if (type) { sw.push('s.service_type = ?'); p.push(type); }
      where.push(`EXISTS (SELECT 1 FROM tour_guide_services s WHERE ${sw.join(' AND ')})`);
    }
    const guides = await all(
      `SELECT p.guide_id AS id, p.display_name AS displayName, p.image_path AS image FROM tour_guide_profiles p
       JOIN accounts a ON a.account_id = p.account_id WHERE ${where.join(' AND ')} ORDER BY p.display_name, p.guide_id`, p);
    res.json(await decorate(guides));
  } catch (e) { next(e); }
});

// GET /api/guides/:id  (FR08.9, FR08.10)
router.get('/guides/:id', async (req, res, next) => {
  try {
    const gid = vId(req.params.id);
    const g = gid && await one(
      `SELECT p.guide_id AS id, p.display_name AS displayName, p.biography, p.license_number AS licenseNumber,
         p.qualifications, p.image_path AS image FROM tour_guide_profiles p JOIN accounts a ON a.account_id = p.account_id
       WHERE p.guide_id = ? AND ${ELIGIBLE}`, [gid]);
    if (!g) throw notFound('guide_unavail_text');
    await decorate([g]);
    g.services = (await all(
      `SELECT s.service_id AS id, s.name, s.description, s.service_type AS type, ci.name AS city, s.duration_minutes AS duration, s.price
       FROM tour_guide_services s JOIN cities ci ON ci.city_id = s.city_id
       WHERE s.guide_id = ? AND s.status = 'Active' AND ci.deleted_at IS NULL ORDER BY s.name`, [gid]))
      .map((s) => ({ ...s, type: typeKey(s.type) }));
    // Upcoming availability and booked (Accepted) periods help users choose a time; no personal data is shown.
    g.availability = await all(
      `SELECT start_datetime AS start, end_datetime AS end FROM guide_availability WHERE guide_id = ? AND end_datetime > NOW() ORDER BY start_datetime`, [gid]);
    g.booked = await all(
      `SELECT start_datetime AS start, end_datetime AS end FROM service_requests WHERE guide_id = ? AND status = 'Accepted' AND end_datetime > NOW() ORDER BY start_datetime`, [gid]);
    res.json(g);
  } catch (e) { next(e); }
});
