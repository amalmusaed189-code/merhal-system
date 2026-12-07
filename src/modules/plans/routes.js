// Module 3 - Travel Planning: FR05 (create, view, edit, delete plans and their items).
import { Router } from 'express';
import { all, tx, pool } from '../../db.js';
import { requireRole } from '../../middleware/auth.js';
import { text, id as vId, s } from '../../lib/validate.js';
import { notFound, conflict, fieldError, AppError } from '../../lib/errors.js';
import { isDate, todaySA, planStatus, eventStatus, daysBetween } from '../../lib/time.js';

export const router = Router();
router.use('/plans', requireRole('user'));

function planOut(p) {
  return { ...p, status: planStatus(p.startDate, p.endDate), days: daysBetween(p.startDate, p.endDate) + 1 };
}

const PLAN_COLS = 'plan_id AS id, name, description, start_date AS startDate, end_date AS endDate, created_at AS createdAt, updated_at AS updatedAt';

async function ownPlan(conn, userId, planId, lock = false) {
  const [rows] = await conn.query(`SELECT ${PLAN_COLS} FROM travel_plans WHERE plan_id = ? AND user_id = ?${lock ? ' FOR UPDATE' : ''}`, [planId, userId]);
  if (!rows.length) throw notFound();
  return rows[0];
}

async function loadItems(conn, planId) {
  const [rows] = await conn.query(
    `SELECT i.plan_item_id AS id, i.content_id AS contentId, i.visit_date AS visitDate, i.display_order AS displayOrder,
       c.name, LOWER(c.content_type) AS type, c.image_path AS image, ci.name AS cityName, LOWER(c.price_type) AS price,
       e.start_date AS eventStart, e.end_date AS eventEnd
     FROM travel_plan_items i JOIN tourism_content c ON c.content_id = i.content_id
     JOIN cities ci ON ci.city_id = c.city_id LEFT JOIN events e ON e.content_id = c.content_id
     WHERE i.plan_id = ? ORDER BY i.visit_date, i.display_order, i.plan_item_id`, [planId]);
  return rows;
}

function validPlanFields(body) {
  const name = text(body.name, 'name', 3, 100);
  const description = text(body.description, 'description', 0, 500, { required: false });
  const startDate = s(body.startDate); const endDate = s(body.endDate);
  if (!isDate(startDate)) throw fieldError('startDate', 'v_required');
  if (!isDate(endDate)) throw fieldError('endDate', 'v_required');
  if (endDate < startDate) throw fieldError('endDate', 'v_end_before');
  return { name, description, startDate, endDate };
}

/** Renumbers display_order 1..n inside each day. */
async function renumber(conn, planId) {
  const [rows] = await conn.query(
    'SELECT plan_item_id, visit_date FROM travel_plan_items WHERE plan_id = ? ORDER BY visit_date, display_order, plan_item_id', [planId]);
  let day = null; let n = 0;
  for (const r of rows) {
    if (r.visit_date !== day) { day = r.visit_date; n = 0; }
    await conn.query('UPDATE travel_plan_items SET display_order = ? WHERE plan_item_id = ?', [++n, r.plan_item_id]);
  }
}

// GET /api/plans
router.get('/plans', async (req, res, next) => {
  try {
    const rows = await all(
      `SELECT ${PLAN_COLS}, (SELECT COUNT(*) FROM travel_plan_items i WHERE i.plan_id = p.plan_id) AS itemCount
       FROM travel_plans p WHERE user_id = ? ORDER BY start_date DESC, plan_id DESC`, [req.user.id]);
    res.json(rows.map(planOut));
  } catch (e) { next(e); }
});

// POST /api/plans  (FR05.2, FR05.3)
router.post('/plans', async (req, res, next) => {
  try {
    const f = validPlanFields(req.body);
    if (f.startDate < todaySA()) throw fieldError('startDate', 'v_past_date');
    const planId = await tx(async (conn) => {
      await conn.query('SELECT account_id FROM accounts WHERE account_id = ? FOR UPDATE', [req.user.id]);
      const [r] = await conn.query('INSERT INTO travel_plans (user_id, name, description, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, f.name, f.description, f.startDate, f.endDate]);
      return r.insertId;
    });
    res.status(201).json({ id: planId });
  } catch (e) { next(e); }
});

// GET /api/plans/:id  - plan with items and warnings (FR05.7)
router.get('/plans/:id', async (req, res, next) => {
  try {
    const pid = vId(req.params.id); if (!pid) throw notFound();
    const p = planOut(await ownPlan(pool, req.user.id, pid));
    const items = await loadItems(pool, pid);
    const today = todaySA();
    p.items = items.map((i) => {
      const it = { ...i };
      if (i.type === 'event') {
        it.eventStatus = eventStatus(i.eventStart, i.eventEnd, today);
        if (i.visitDate < i.eventStart || i.visitDate > i.eventEnd) it.warning = 'plan_event_warn';
      }
      if (i.visitDate < p.startDate || i.visitDate > p.endDate) it.warning = 'item_date_warn';
      it.past = i.visitDate < today;
      return it;
    });
    res.json(p);
  } catch (e) { next(e); }
});

/** Checks that a content item may be placed on a given visit date in this plan. */
function checkVisit(plan, content, date, today, field = 'visitDate') {
  if (!isDate(date)) throw fieldError(field, 'v_required');
  if (date < plan.startDate || date > plan.endDate) throw fieldError(field, 'v_visit_range');
  if (date < today) throw fieldError(field, 'v_visit_past');
  if (content.type === 'event') {
    if (eventStatus(content.eventStart, content.eventEnd, today) === 'ended') throw fieldError(field, 'v_event_ended');
    if (date < content.eventStart || date > content.eventEnd) throw fieldError(field, 'v_visit_event');
  }
}

async function contentForPlan(conn, contentId) {
  const [rows] = await conn.query(
    `SELECT c.content_id AS id, LOWER(c.content_type) AS type, e.start_date AS eventStart, e.end_date AS eventEnd
     FROM tourism_content c LEFT JOIN events e ON e.content_id = c.content_id WHERE c.content_id = ? FOR SHARE`, [contentId]);
  return rows[0] || null;
}

// POST /api/plans/:id/items  {contentId, visitDate}  (FR05.5, FR05.6, FR05.7)
router.post('/plans/:id/items', async (req, res, next) => {
  try {
    const pid = vId(req.params.id); const cid = vId(req.body.contentId);
    if (!pid) throw notFound();
    const visitDate = s(req.body.visitDate);
    await tx(async (conn) => {
      const content = cid && await contentForPlan(conn, cid);   // lock order: content before plan
      if (!content) throw notFound();
      const plan = await ownPlan(conn, req.user.id, pid, true);
      const today = todaySA();
      if (planStatus(plan.startDate, plan.endDate, today) === 'completed') throw conflict('plan_completed_note');
      checkVisit(plan, content, visitDate, today);
      const [dup] = await conn.query('SELECT 1 FROM travel_plan_items WHERE plan_id = ? AND content_id = ? AND visit_date = ?', [pid, cid, visitDate]);
      if (dup.length) throw conflict('e_dup_item');
      const [[{ m }]] = await conn.query('SELECT COALESCE(MAX(display_order), 0) AS m FROM travel_plan_items WHERE plan_id = ? AND visit_date = ?', [pid, visitDate]);
      await conn.query('INSERT INTO travel_plan_items (plan_id, content_id, visit_date, display_order) VALUES (?, ?, ?, ?)', [pid, cid, visitDate, m + 1]);
      await conn.query('UPDATE travel_plans SET updated_at = NOW() WHERE plan_id = ?', [pid]);
    });
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

// PATCH /api/plans/:id/items/:itemId  {move:'up'|'down'} or {visitDate}  - reorder or move to another day
router.patch('/plans/:id/items/:itemId', async (req, res, next) => {
  try {
    const pid = vId(req.params.id); const iid = vId(req.params.itemId);
    if (!pid || !iid) throw notFound();
    await tx(async (conn) => {
      const [[pre]] = await conn.query('SELECT content_id FROM travel_plan_items WHERE plan_item_id = ? AND plan_id = ?', [iid, pid]);
      if (!pre) throw notFound();
      const content = await contentForPlan(conn, pre.content_id);
      const plan = await ownPlan(conn, req.user.id, pid, true);
      const [[item]] = await conn.query('SELECT * FROM travel_plan_items WHERE plan_item_id = ? AND plan_id = ? FOR UPDATE', [iid, pid]);
      if (!item) throw notFound();
      const today = todaySA();
      if (planStatus(plan.startDate, plan.endDate, today) === 'completed') throw conflict('plan_completed_note');
      if (item.visit_date < today) throw conflict('v_visit_past');  // past days cannot be rearranged
      if (req.body.move === 'up' || req.body.move === 'down') {
        const [[nb]] = await conn.query(
          `SELECT plan_item_id, display_order FROM travel_plan_items WHERE plan_id = ? AND visit_date = ? AND display_order ${req.body.move === 'up' ? '<' : '>'} ?
           ORDER BY display_order ${req.body.move === 'up' ? 'DESC' : 'ASC'} LIMIT 1 FOR UPDATE`, [pid, item.visit_date, item.display_order]);
        if (nb) {
          await conn.query('UPDATE travel_plan_items SET display_order = ? WHERE plan_item_id = ?', [nb.display_order, item.plan_item_id]);
          await conn.query('UPDATE travel_plan_items SET display_order = ? WHERE plan_item_id = ?', [item.display_order, nb.plan_item_id]);
        }
      } else {
        const date = s(req.body.visitDate);
        checkVisit(plan, content, date, today);
        if (date !== item.visit_date) {
          const [dup] = await conn.query('SELECT 1 FROM travel_plan_items WHERE plan_id = ? AND content_id = ? AND visit_date = ?', [pid, item.content_id, date]);
          if (dup.length) throw conflict('e_dup_item');
          const [[{ m }]] = await conn.query('SELECT COALESCE(MAX(display_order), 0) AS m FROM travel_plan_items WHERE plan_id = ? AND visit_date = ?', [pid, date]);
          await conn.query('UPDATE travel_plan_items SET visit_date = ?, display_order = ? WHERE plan_item_id = ?', [date, m + 1, iid]);
          await renumber(conn, pid);
        }
      }
      await conn.query('UPDATE travel_plans SET updated_at = NOW() WHERE plan_id = ?', [pid]);
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/plans/:id/items/:itemId  (FR05.10) - allowed for any plan status
router.delete('/plans/:id/items/:itemId', async (req, res, next) => {
  try {
    const pid = vId(req.params.id); const iid = vId(req.params.itemId);
    if (!pid || !iid) throw notFound();
    await tx(async (conn) => {
      await ownPlan(conn, req.user.id, pid, true);
      const [r] = await conn.query('DELETE FROM travel_plan_items WHERE plan_item_id = ? AND plan_id = ?', [iid, pid]);
      if (!r.affectedRows) throw notFound();
      await renumber(conn, pid);
      await conn.query('UPDATE travel_plans SET updated_at = NOW() WHERE plan_id = ?', [pid]);
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// PUT /api/plans/:id  {name, description, startDate, endDate, items:[{id, visitDate}|{id, remove:true}]}  (FR05.8, FR05.9)
router.put('/plans/:id', async (req, res, next) => {
  try {
    const pid = vId(req.params.id); if (!pid) throw notFound();
    const f = validPlanFields(req.body);
    const changes = Array.isArray(req.body.items) ? req.body.items : [];
    await tx(async (conn) => {
      const plan = await ownPlan(conn, req.user.id, pid, true);
      const today = todaySA();
      const status = planStatus(plan.startDate, plan.endDate, today);
      const startChanged = f.startDate !== plan.startDate;
      const datesChanged = startChanged || f.endDate !== plan.endDate;
      // A changed start (or reusing a completed plan) must begin today or later.
      if ((startChanged || (status === 'completed' && datesChanged)) && f.startDate < today) throw fieldError('startDate', 'v_reuse_date');
      const items = await loadItems(conn, pid);
      const byId = new Map(items.map((i) => [i.id, { ...i, newDate: i.visitDate }]));
      for (const ch of changes) {
        const it = byId.get(Number(ch.id));
        if (!it) continue;
        if (ch.remove === true) { it.remove = true; continue; }
        if (ch.visitDate && ch.visitDate !== it.visitDate) it.newDate = s(ch.visitDate);
      }
      const problems = [];
      const seen = new Set();
      for (const it of byId.values()) {
        if (it.remove) continue;
        const moved = it.newDate !== it.visitDate;
        let reason = null;
        if (!isDate(it.newDate)) reason = 'v_required';
        else if (moved && it.type === 'event' && eventStatus(it.eventStart, it.eventEnd, today) === 'ended') reason = 'incomp_ended';
        else if (it.newDate < f.startDate || it.newDate > f.endDate) reason = 'v_visit_range';
        else if (moved && it.newDate < today) reason = 'v_visit_past';
        else if (moved && it.type === 'event' && (it.newDate < it.eventStart || it.newDate > it.eventEnd)) reason = 'v_visit_event';
        const key = it.contentId + '|' + it.newDate;
        if (!reason && seen.has(key)) reason = 'e_dup_item';
        seen.add(key);
        if (reason) problems.push({ id: it.id, code: reason });
      }
      if (problems.length) throw new AppError(409, 'incomp_title', { extra: { items: problems } });
      await conn.query('UPDATE travel_plans SET name = ?, description = ?, start_date = ?, end_date = ? WHERE plan_id = ?',
        [f.name, f.description, f.startDate, f.endDate, pid]);
      for (const it of byId.values()) {
        if (it.remove) await conn.query('DELETE FROM travel_plan_items WHERE plan_item_id = ?', [it.id]);
        else if (it.newDate !== it.visitDate) await conn.query('UPDATE travel_plan_items SET visit_date = ?, display_order = 1000 + display_order WHERE plan_item_id = ?', [it.newDate, it.id]);
      }
      await renumber(conn, pid);
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE /api/plans/:id  (FR05.10)
router.delete('/plans/:id', async (req, res, next) => {
  try {
    const pid = vId(req.params.id); if (!pid) throw notFound();
    await tx(async (conn) => {
      await ownPlan(conn, req.user.id, pid, true);
      await conn.query('DELETE FROM travel_plans WHERE plan_id = ?', [pid]);
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});
