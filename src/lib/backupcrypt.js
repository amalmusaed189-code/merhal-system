// Encryption for backup sets and the recovery change log (SDD 3.5.3: separate encrypted backup storage).
// AES-256-GCM with the key BACKUP_KEY from .env (64 hex characters, created by db/setup.js).
// Without this key the backups cannot be restored, so keep a copy of it in a safe place.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const BACKUP_DIR = path.resolve(process.env.BACKUP_DIR || '../merhal_backups');

function key() {
  const k = process.env.BACKUP_KEY || '';
  if (!/^[0-9a-f]{64}$/i.test(k)) throw new Error('BACKUP_KEY in .env is missing or invalid (run start.bat or db/setup.js once).');
  return Buffer.from(k, 'hex');
}
export function encrypt(buf) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]);
}
export function decrypt(buf) {
  const d = crypto.createDecipheriv('aes-256-gcm', key(), buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}

/**
 * Recovery change log (SDD 3.5.3 item 8): critical changes are written, encrypted, to the backup storage
 * so that after a restore the maintenance operator can re-apply them (deletions, deactivations,
 * password resets, request status changes, content deletion, moderation).
 */
export function recordChange(type, data) {
  try {
    if (!process.env.BACKUP_KEY) return;
    const dir = path.join(BACKUP_DIR, 'changes');
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString();
    const line = encrypt(Buffer.from(JSON.stringify({ time: stamp, type, ...data }))).toString('base64');
    fs.appendFileSync(path.join(dir, 'changes-' + stamp.slice(0, 10) + '.log'), line + '\n');
  } catch { /* the change log must never stop the main operation; failures show in the backup check */ }
}
export function readChanges(sinceIso) {
  const dir = path.join(BACKUP_DIR, 'changes');
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const f of fs.readdirSync(dir).sort()) {
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      if (!line) continue;
      try { const e = JSON.parse(decrypt(Buffer.from(line, 'base64')).toString()); if (!sinceIso || e.time >= sinceIso) out.push(e); }
      catch { out.push({ time: '?', type: 'unreadable_line', file: f }); }
    }
  }
  return out;
}
