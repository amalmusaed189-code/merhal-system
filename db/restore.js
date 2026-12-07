// Restores a backup set (SDD 3.5.3: recovery). Usage: node --env-file=.env db/restore.js [file name | latest]
// 1. decrypts and checks the set, 2. replaces the database and the uploaded images,
// 3. clears ALL sessions (everybody must log in again), 4. lists the critical changes recorded after the
//    backup so the maintenance operator can re-apply them by hand (manual reconciliation).
// Stop the website (Ctrl+C) before restoring.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import mysql from 'mysql2/promise';
import { config } from '../src/config.js';
import { BACKUP_DIR, readChanges } from '../src/lib/backupcrypt.js';
import { readSet, listSets } from '../src/backup.js';
import { IMAGES } from '../src/lib/images.js';

const sets = listSets();
if (!sets.length) { console.error('No backup sets found in ' + path.join(BACKUP_DIR, 'sets')); process.exit(1); }
const arg = process.argv[2] && process.argv[2] !== 'latest' ? path.basename(process.argv[2]) : sets[sets.length - 1];
if (!sets.includes(arg)) { console.error('Backup not found: ' + arg + '\nAvailable:\n  ' + sets.join('\n  ')); process.exit(1); }
const started = Date.now();
const { manifest, files } = readSet(path.join(BACKUP_DIR, 'sets', arg)); // fails if the key is wrong or the file is damaged
console.log(`Backup ${arg}: created ${manifest.createdAt}, database ${manifest.database}, ${manifest.files.length - 1} images.`);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ans = await rl.question(`This REPLACES the database "${config.db.database}" and all uploaded images. Type YES to continue: `);
rl.close();
if (ans.trim() !== 'YES') { console.log('Cancelled.'); process.exit(0); }

const db = config.db.database;
const conn = await mysql.createConnection({ host: config.db.host, port: config.db.port, user: config.db.user, password: config.db.password,
  multipleStatements: true, charset: 'utf8mb4', allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(config.db.host) });
await conn.query(`DROP DATABASE IF EXISTS \`${db}\``);
await conn.query(`CREATE DATABASE \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
await conn.query(`USE \`${db}\``);
await conn.query(files['database.sql'].toString('utf8'));
await conn.query('DELETE FROM sessions'); // restored sessions are never valid again
const [[{ n }]] = await conn.query("SELECT COUNT(*) n FROM information_schema.tables WHERE table_schema = ?", [db]);
await conn.end();

fs.mkdirSync(IMAGES, { recursive: true });
for (const f of fs.readdirSync(IMAGES)) if (/\.(jpg|png)$/.test(f)) fs.rmSync(path.join(IMAGES, f), { force: true });
for (const name of Object.keys(files)) if (name.startsWith('images/')) fs.writeFileSync(path.join(IMAGES, path.basename(name)), files[name]);

const changes = readChanges(manifest.createdAt);
const minutes = ((Date.now() - started) / 60000).toFixed(1);
console.log(`\nRestored: ${n} tables, ${Object.keys(files).length - 1} images, all sessions cleared, in ${minutes} min.`);
console.log(`Backup age (data loss window): from ${manifest.createdAt} until the failure.`);
if (changes.length) {
  const out = path.join(BACKUP_DIR, `reconciliation-${Date.now()}.json`);
  fs.writeFileSync(out, JSON.stringify(changes, null, 2));
  console.log(`\n${changes.length} critical change(s) were recorded AFTER this backup. Re-apply them before opening the site:`);
  for (const c of changes) console.log(`  ${c.time}  ${c.type}  ${JSON.stringify({ ...c, time: undefined, type: undefined })}`);
  console.log('Saved to ' + out);
} else console.log('\nNo critical changes were recorded after this backup.');
console.log('\nNext: start the website (start.bat), log in and check the data, images and logins (SDD 3.5.3).');
process.exit(0);
