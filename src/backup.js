// Daily coordinated backup (SDD 3.5.3, NFR-R02, NFR-R07):
//  - logical MySQL backup with mysqldump + all uploaded images, in ONE backup set,
//  - compressed and encrypted (AES-256-GCM, BACKUP_KEY) and written to BACKUP_DIR (separate from the app folder),
//  - checked after writing; the latest 7 successful sets are kept, older ones removed only after a new success,
//  - time, status and non-sensitive errors recorded in BACKUP_DIR/backup-log.jsonl.
// Runs every day at 02:00 Saudi time while the server is running, or by hand: backup-now.bat / npm run backup.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { config } from './config.js';
import { BACKUP_DIR, encrypt, decrypt } from './lib/backupcrypt.js';
import { IMAGES } from './lib/images.js';
import { log } from './lib/log.js';

export const KEEP = 7;
export const maintenance = { on: false }; // while true, changes through the API wait (HTTP 503) so the set stays consistent
const SETS = path.join(BACKUP_DIR, 'sets');

/** Finds mysqldump / mysql: MYSQL_BIN in .env, the default Windows install folder, or the PATH. */
export function mysqlTool(name) {
  const exe = process.platform === 'win32' ? name + '.exe' : name;
  const dirs = [process.env.MYSQL_BIN, 'C:\\Program Files\\MySQL\\MySQL Server 8.4\\bin', 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin'].filter(Boolean);
  for (const d of dirs) { const p = path.join(d, exe); if (fs.existsSync(p)) return p; }
  return exe;
}

function dump() {
  return new Promise((resolve, reject) => {
    const args = ['-h', config.db.host, '-P', String(config.db.port), '-u', config.db.user, '--single-transaction', '--routines', '--triggers',
      '--no-tablespaces', '--default-character-set=utf8mb4', config.db.database];
    const p = spawn(mysqlTool('mysqldump'), args, { env: { ...process.env, MYSQL_PWD: config.db.password } }); // password not on the command line
    const out = []; let err = '';
    p.stdout.on('data', (d) => out.push(d));
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', (e) => reject(new Error('mysqldump not found (' + e.code + '). Set MYSQL_BIN in .env to the MySQL bin folder.')));
    p.on('close', (code) => (code === 0 ? resolve(Buffer.concat(out)) : reject(new Error('mysqldump failed: ' + err.split('\n').filter((l) => !/password on the command line/i.test(l)).join(' ').slice(0, 300)))));
  });
}

/** Packs {manifest, files} into one buffer: [4-byte manifest length][manifest JSON][file bytes...] */
function pack(manifest, buffers) {
  const m = Buffer.from(JSON.stringify(manifest));
  const len = Buffer.alloc(4); len.writeUInt32BE(m.length);
  return Buffer.concat([len, m, ...buffers]);
}
export function unpack(buf) {
  const n = buf.readUInt32BE(0);
  const manifest = JSON.parse(buf.subarray(4, 4 + n).toString());
  let off = 4 + n; const files = {};
  for (const f of manifest.files) { files[f.name] = buf.subarray(off, off + f.size); off += f.size; }
  return { manifest, files };
}
export function readSet(file) { return unpack(zlib.gunzipSync(decrypt(fs.readFileSync(file)))); }

function record(entry) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  fs.appendFileSync(path.join(BACKUP_DIR, 'backup-log.jsonl'), JSON.stringify({ time: new Date().toISOString(), ...entry }) + '\n');
}
export function listSets() {
  if (!fs.existsSync(SETS)) return [];
  return fs.readdirSync(SETS).filter((f) => /^merhal-\d{8}-\d{6}\.mbk$/.test(f)).sort();
}

export async function runBackup() {
  const started = new Date();
  const stamp = new Date(started.getTime() + 3 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 14).replace(/^(\d{8})/, '$1-'); // Saudi time
  const file = path.join(SETS, `merhal-${stamp}.mbk`);
  try {
    fs.mkdirSync(SETS, { recursive: true });
    maintenance.on = true;
    let sql, images;
    try {
      sql = await dump();
      images = fs.existsSync(IMAGES) ? fs.readdirSync(IMAGES).filter((f) => /\.(jpg|png)$/.test(f)).map((f) => ({ name: 'images/' + f, data: fs.readFileSync(path.join(IMAGES, f)) })) : [];
    } finally { maintenance.on = false; }
    const files = [{ name: 'database.sql', data: sql }, ...images];
    const manifest = { app: 'merhal', version: 1, createdAt: started.toISOString(), database: config.db.database, files: files.map((f) => ({ name: f.name, size: f.data.length })) };
    const data = encrypt(zlib.gzipSync(pack(manifest, files.map((f) => f.data))));
    fs.writeFileSync(file + '.tmp', data);
    // integrity check before the set counts as successful
    const back = readSet(file + '.tmp');
    if (back.manifest.files.length !== files.length || !back.files['database.sql'].length) throw new Error('verification failed');
    fs.renameSync(file + '.tmp', file);
    // retention: keep the latest 7 successful sets
    const all = listSets();
    for (const old of all.slice(0, Math.max(0, all.length - KEEP))) fs.rmSync(path.join(SETS, old), { force: true });
    cleanChangeLogs();
    record({ status: 'success', file: path.basename(file), bytes: data.length, images: images.length, seconds: (Date.now() - started) / 1000 });
    log.info('backup_success', { file: path.basename(file) });
    return { ok: true, file };
  } catch (e) {
    fs.rmSync(file + '.tmp', { force: true });
    record({ status: 'failed', error: e.message });
    log.error('backup_failed', { message: e.message });
    return { ok: false, error: e.message };
  }
}

/** Change logs are kept as long as the oldest retained backup (SDD 3.5.3 item 8). */
function cleanChangeLogs() {
  const sets = listSets(); const dir = path.join(BACKUP_DIR, 'changes');
  if (sets.length < KEEP || !fs.existsSync(dir)) return;
  const oldest = sets[0].slice(7, 15); // YYYYMMDD of the oldest kept set
  const limit = `${oldest.slice(0, 4)}-${oldest.slice(4, 6)}-${oldest.slice(6, 8)}`;
  for (const f of fs.readdirSync(dir)) { const m = f.match(/^changes-(\d{4}-\d{2}-\d{2})\.log$/); if (m && m[1] < limit) fs.rmSync(path.join(dir, f), { force: true }); }
}

/** Milliseconds until the next 02:00 Saudi time (UTC+3 = 23:00 UTC). */
export function msUntil2am(now = Date.now()) {
  const d = new Date(now); const next = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 0, 0));
  if (next.getTime() <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next.getTime() - now;
}
export function scheduleBackups() {
  if (!process.env.BACKUP_KEY) { log.warn('backup_not_scheduled', { message: 'BACKUP_KEY missing' }); return; }
  const loop = () => { runBackup().finally(() => { setTimeout(loop, msUntil2am()); }); };
  setTimeout(loop, msUntil2am());
}
