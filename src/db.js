// Database access (shared functionality): one connection pool + a transaction helper.
import mysql from 'mysql2/promise';
import { config } from './config.js';
import { log } from './lib/log.js';

export const pool = mysql.createPool({
  ...config.db,
  charset: 'utf8mb4',
  connectionLimit: 10,      // decision 23: pool of 10 connections
  dateStrings: true,        // DATE / DATETIME come back as plain Saudi-time strings
  timezone: '+03:00',
  decimalNumbers: true,
  // After a MySQL restart the caching_sha2_password login needs the server's RSA key.
  // Allowed for a database on this same computer, or on the host's private network when DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true.
  allowPublicKeyRetrieval: config.dbKeyRetrieval || ['127.0.0.1', 'localhost', '::1'].includes(config.db.host)
});

// Every new connection uses Saudi time (UTC+3) and READ COMMITTED (decision 23).
pool.pool.on('connection', (conn) => {
  conn.query("SET time_zone = '+03:00'");
  conn.query('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED');
});

const RETRY_ERRORS = new Set([1213, 1205]); // deadlock, lock wait timeout

/**
 * Runs fn(conn, afterCommit) inside one transaction.
 * - COMMIT if fn succeeds, ROLLBACK if it throws (old data stays unchanged).
 * - On a deadlock it retries up to 2 more times (decision 24).
 * - afterCommit(cb) registers work (e.g. deleting old image files) that runs only after a successful COMMIT.
 */
export async function tx(fn) {
  for (let attempt = 0; ; attempt++) {
    const conn = await pool.getConnection();
    const after = [];
    try {
      await conn.beginTransaction();
      const result = await fn(conn, (cb) => after.push(cb));
      await conn.commit();
      conn.release();
      for (const cb of after) {
        try { await cb(); } catch (e) { log.error('after_commit_failed', { message: e.message }); }
      }
      return result;
    } catch (err) {
      try { await conn.rollback(); } catch { /* ignore */ }
      conn.release();
      if (RETRY_ERRORS.has(err.errno) && attempt < 2) continue;
      if (err.errno) log.error('db_transaction_failed', { errno: err.errno, code: err.code });
      throw err;
    }
  }
}

export async function one(sql, params, conn = pool) {
  const [rows] = await conn.query(sql, params);
  return rows[0] || null;
}

export async function all(sql, params, conn = pool) {
  const [rows] = await conn.query(sql, params);
  return rows;
}
