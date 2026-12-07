// Server-side sessions stored in the MySQL "sessions" table (FR02.4) via express-session + express-mysql-session.
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import { pool } from '../db.js';
import { config } from '../config.js';

const MySQLStore = MySQLStoreFactory(session);

export const store = new MySQLStore({
  createDatabaseTable: false,            // the team's schema already has the table
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000, // expired sessions removed every 15 minutes
  expiration: config.limits.absoluteMs,
  endConnectionOnClose: false,
  schema: { tableName: 'sessions', columnNames: { session_id: 'session_id', expires: 'expires', data: 'data' } }
}, pool);

export const sessionMiddleware = session({
  name: 'merhal.sid',
  secret: config.sessionSecret,
  store,
  resave: false,
  saveUninitialized: false,   // no session until one is needed (CSRF token / login)
  rolling: false,
  cookie: {
    httpOnly: true,
    secure: config.https,
    sameSite: 'lax',
    path: '/',
    maxAge: config.limits.anonymousMs
  }
});
