// Technical logging (decision 34) with Node.js only: one JSON line per event in logs/app-YYYY-MM-DD.log.
// Passwords, hashes, session IDs and CSRF tokens are never passed to this logger.
import fs from 'node:fs';
import path from 'node:path';
import { recordChange } from './backupcrypt.js';

const DIR = path.resolve('logs');
fs.mkdirSync(DIR, { recursive: true });

// Critical changes also go to the encrypted recovery change log in the backup storage (SDD 3.5.3 item 8).
const CRITICAL = new Set(['admin_action', 'account_deactivated_self', 'account_deleted_self', 'account_reactivated_self',
  'review_moderated', 'request_accepted', 'request_rejected', 'request_cancelled', 'request_auto_rejected']);

function write(level, type, data = {}) {
  if (CRITICAL.has(type)) recordChange(type, data);
  const stamp = new Date().toISOString();
  const line = JSON.stringify({ time: stamp, level, type, ...data }) + '\n';
  try { fs.appendFileSync(path.join(DIR, 'app-' + stamp.slice(0, 10) + '.log'), line); } catch { /* ignore */ }
  if (level === 'error' && process.env.NODE_ENV !== 'test') console.error(`[${level}] ${type}`, data.message || '');
}

export const log = {
  info: (type, data) => write('info', type, data),
  warn: (type, data) => write('warn', type, data),
  error: (type, data) => write('error', type, data)
};

// Technical logs are kept for 30 days (decision 34).
export function cleanOldLogs(days = 30) {
  const limit = Date.now() - days * 864e5;
  for (const f of fs.readdirSync(DIR)) {
    const m = f.match(/^app-(\d{4}-\d{2}-\d{2})\.log$/);
    if (m && Date.parse(m[1]) < limit) fs.rmSync(path.join(DIR, f), { force: true });
  }
}
