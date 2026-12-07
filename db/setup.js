// Database setup (run by start.bat / "npm run setup-db"):
//  1. creates SESSION_SECRET in .env if it is missing,
//  2. creates the Merhal database from db/schema.sql if it does not exist (team schema, unchanged),
//  3. creates the administrator account from ADMIN_USERNAME / ADMIN_PASSWORD (decision 35),
//  4. loads the demo data when the database has no accounts yet and SEED_DEMO=true.
// "node --env-file=.env db/setup.js --reset" drops and recreates the database (all data is lost).
import fs from 'node:fs';
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';
import { hashPassword, passwordProblem } from '../src/lib/passwords.js';
import { USERNAME_RE } from '../src/lib/validate.js';
import { seedDemo } from './seed-demo.js';

const env = process.env;
const DB = env.DB_NAME || 'Merhal1';
if (!/^[A-Za-z0-9_]+$/.test(DB)) throw new Error('Invalid DB_NAME');

// 1. secrets: SESSION_SECRET (sessions) and BACKUP_KEY (backup encryption), created once in .env
// On a hosting platform there is no .env file: secrets come from the platform's variables instead.
const HOSTED = !fs.existsSync('.env');
function ensureSecret(name, bytes, ok) {
  if (ok(env[name] || '')) return;
  if (HOSTED) {
    if (name === 'SESSION_SECRET') throw new Error('Set SESSION_SECRET (at least 32 characters) in the hosting variables.');
    console.log(`- ${name} not set: automatic backups are off on this server`);
    return;
  }
  const secret = crypto.randomBytes(bytes).toString('hex');
  let text = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';
  const re = new RegExp('^' + name + '=.*$', 'm');
  text = re.test(text) ? text.replace(re, name + '=' + secret) : text.trimEnd() + '\n' + name + '=' + secret + '\n';
  fs.writeFileSync('.env', text);
  env[name] = secret;
  console.log(`- ${name} created in .env`);
}
ensureSecret('SESSION_SECRET', 48, (v) => v.length >= 32);
ensureSecret('BACKUP_KEY', 32, (v) => /^[0-9a-f]{64}$/i.test(v));

if (env.DB_PASSWORD === 'your_mysql_password') throw new Error('Open .env and write your MySQL root password in DB_PASSWORD.');
if ((env.ADMIN_PASSWORD || '').startsWith('change_this')) throw new Error('Open .env and choose an administrator password in ADMIN_PASSWORD (12-64 characters).');

const conn = await mysql.createConnection({
  host: env.DB_HOST || '127.0.0.1', port: Number(env.DB_PORT) || 3306, user: env.DB_USER || 'root',
  password: env.DB_PASSWORD || '', multipleStatements: true, charset: 'utf8mb4', dateStrings: true,
  // local database, or the host's private network when DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
  allowPublicKeyRetrieval: env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' || ['127.0.0.1', 'localhost', '::1'].includes(env.DB_HOST || '127.0.0.1')
});
await conn.query("SET time_zone = '+03:00'");

if (process.argv.includes('--reset')) {
  await conn.query(`DROP DATABASE IF EXISTS \`${DB}\``);
  console.log(`- Database ${DB} dropped (reset)`);
}

// 2. schema
const [dbs] = await conn.query('SHOW DATABASES LIKE ?', [DB]);
if (!dbs.length) {
  let sql = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  sql = sql.replace(/Create database Merhal1;/i, `CREATE DATABASE \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;`).replace(/use Merhal1;/i, `USE \`${DB}\`;`);
  await conn.query(sql);
  console.log(`- Database ${DB} created from db/schema.sql (19 tables)`);
} else {
  console.log(`- Database ${DB} already exists`);
}
await conn.query(`USE \`${DB}\``);
let [[{ n: tables }]] = await conn.query('SELECT COUNT(*) n FROM information_schema.tables WHERE table_schema = ?', [DB]);
if (tables === 0) {
  // An empty database made by a hosting platform: create the 19 tables inside it (same team schema).
  const sql = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8').replace(/Create database Merhal1;/i, '').replace(/use Merhal1;/i, '');
  await conn.query(sql);
  tables = 19;
  console.log(`- 19 tables created in the empty database ${DB} from db/schema.sql`);
}
if (tables < 19) throw new Error(`Database ${DB} has only ${tables} tables; expected 19.`);

// 3 + 4. first run: admin + demo data
const [[{ n: accounts }]] = await conn.query('SELECT COUNT(*) n FROM accounts');
if (accounts === 0) {
  const user = (env.ADMIN_USERNAME || '').trim();
  const pass = env.ADMIN_PASSWORD || '';
  if (!user || user.length < 3 || user.length > 30 || !USERNAME_RE.test(user)) throw new Error('ADMIN_USERNAME in .env is missing or invalid (3-30 letters, digits, _).');
  const p = passwordProblem(pass, pass);
  if (p) throw new Error('ADMIN_PASSWORD in .env is not valid: ' + p.code + ' (12-64 characters, not a common password).');
  if (env.SEED_DEMO === 'true') {
    await seedDemo(conn, { adminUsername: user, adminHash: await hashPassword(pass) });
    console.log('- Demo data loaded (cities, places, events, guides, sample users)');
  } else {
    await conn.query("INSERT INTO accounts (username, password_hash, role) VALUES (?, ?, 'administrator')", [user, await hashPassword(pass)]);
  }
  console.log(`- Administrator account "${user}" created`);
} else {
  console.log(`- ${accounts} accounts already exist: nothing seeded`);
}
await conn.end();
console.log('Setup finished.');
