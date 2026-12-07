// Background tasks (Node.js setInterval): automatic rejection every 60 s, daily clean-up jobs.
import fs from 'node:fs';
import path from 'node:path';
import { pool } from './db.js';
import { log, cleanOldLogs } from './lib/log.js';
import { TEMP, IMAGES } from './lib/images.js';
import { rejectStartedRequests } from './modules/requests/scheduling.js';
import { scheduleBackups } from './backup.js';

/** Removes temporary uploads older than one day and permanent uploads no table refers to (decision 22). */
export async function cleanImages() {
  try {
    const dayAgo = Date.now() - 864e5;
    for (const f of fs.readdirSync(TEMP)) {
      const p = path.join(TEMP, f);
      if (fs.statSync(p).mtimeMs < dayAgo) fs.rmSync(p, { force: true });
    }
    const [rows] = await pool.query(
      `SELECT image_path p FROM cities UNION SELECT image_path FROM tourism_content UNION SELECT image_path FROM tour_guide_profiles WHERE image_path IS NOT NULL`);
    const used = new Set(rows.map((r) => r.p && path.basename(r.p)));
    for (const f of fs.readdirSync(IMAGES)) {
      const p = path.join(IMAGES, f);
      if (!used.has(f) && fs.statSync(p).mtimeMs < dayAgo) fs.rmSync(p, { force: true });
    }
  } catch (e) { log.error('image_cleanup_failed', { message: e.message }); }
}

/** Moderation history is kept for 365 days (decision 17). */
export async function cleanModeration() {
  try { await pool.query('DELETE FROM review_moderation WHERE moderated_at < NOW() - INTERVAL 365 DAY'); }
  catch (e) { log.error('background_task_failed', { task: 'moderation_retention', message: e.message }); }
}

export function startTasks() {
  rejectStartedRequests(); // also checked at start-up (after a stop)
  const timers = [
    setInterval(rejectStartedRequests, 60 * 1000),
    setInterval(() => { cleanImages(); cleanModeration(); cleanOldLogs(); }, 24 * 3600 * 1000)
  ];
  cleanImages(); cleanModeration(); cleanOldLogs();
  scheduleBackups(); // daily backup at 02:00 Saudi time (NFR-R02)
  return () => timers.forEach(clearInterval);
}
