// NFR-R02 / NFR-R07 (SDD 3.5.3): encrypted daily backup set, retention of 7, restore readability, schedule at 02:00.
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { test, before } from 'node:test';
import assert from 'node:assert/strict';

process.env.BACKUP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'merhal-bk-'));
if (!/^[0-9a-f]{64}$/i.test(process.env.BACKUP_KEY || '')) process.env.BACKUP_KEY = crypto.randomBytes(32).toString('hex');
const { start, as, ADMIN } = await import('./helper.js');
const B = await import('../src/backup.js');
const C = await import('../src/lib/backupcrypt.js');
before(start);

test('encryption round trip; wrong data is rejected', () => {
  const enc = C.encrypt(Buffer.from('سرّي'));
  assert.equal(C.decrypt(enc).toString(), 'سرّي');
  enc[enc.length - 1] ^= 1;
  assert.throws(() => C.decrypt(enc));
});

test('next run is 02:00 Saudi time (23:00 UTC)', () => {
  assert.equal(B.msUntil2am(Date.UTC(2030, 0, 1, 20, 0)), 3 * 3600e3);
  assert.equal(B.msUntil2am(Date.UTC(2030, 0, 1, 23, 30)), 23.5 * 3600e3);
});

test('a backup set holds the database dump and images, encrypted, and critical changes are logged', async () => {
  const r = await B.runBackup();
  assert.equal(r.ok, true, r.error);
  const raw = fs.readFileSync(r.file);
  assert.ok(!raw.includes(Buffer.from('CREATE TABLE')), 'stored encrypted');
  const set = B.readSet(r.file);
  assert.match(set.files['database.sql'].toString(), /CREATE TABLE `accounts`/);
  const log = fs.readFileSync(path.join(process.env.BACKUP_DIR, 'backup-log.jsonl'), 'utf8');
  assert.match(log, /"status":"success"/);
  // a critical change after the backup appears in the encrypted recovery change log
  const a = await as(ADMIN.username, ADMIN.password);
  const acc = (await a.get('/admin/accounts?q=fahad_traveler')).body[0];
  await a.post(`/admin/accounts/${acc.id}/deactivate`, { confirm: true });
  const ch = C.readChanges(set.manifest.createdAt);
  assert.ok(ch.some((c) => c.action === 'deactivate_account' && c.accountId === acc.id));
});

test('only the latest 7 successful sets are kept', async () => {
  for (let i = 0; i < 8; i++) { await B.runBackup(); await new Promise((r) => setTimeout(r, 1050)); }
  assert.equal(B.listSets().length, 7);
});
