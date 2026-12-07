// Reads all settings from environment variables (.env file). No secrets are stored in the source code.
const env = process.env;

export const config = {
  port: Number(env.PORT) || 3000,
  host: env.HOST || '127.0.0.1',
  // HTTPS=true marks the session cookie as Secure (required on the HTTPS server).
  // On a local http://localhost demo it stays false, otherwise the browser would drop the cookie.
  https: env.HTTPS === 'true',
  // TRUST_PROXY=true only when the site is opened through a local proxy or tunnel (for example Cloudflare Tunnel):
  // the real visitor address is then read from X-Forwarded-For, so the login limit counts each visitor separately.
  // TRUST_PROXY=<number> on a hosting platform: number of proxies in front of the app (Railway: 1).
  trustProxy: env.TRUST_PROXY === 'true' ? 'loopback' : /^\d+$/.test(env.TRUST_PROXY || '') ? Number(env.TRUST_PROXY) : false,
  // true on a hosting platform whose MySQL is reached over its private network (see README "Deploy online")
  dbKeyRetrieval: env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
  sessionSecret: env.SESSION_SECRET || '',
  db: {
    host: env.DB_HOST || '127.0.0.1',
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD || '',
    database: env.DB_NAME || 'Merhal1'
  },
  // Fixed business values from the approved decisions
  limits: {
    idleMs: 30 * 60 * 1000,          // FR02.4: 30 minutes of inactivity
    absoluteMs: 8 * 60 * 60 * 1000,  // FR02.4: 8 hours from login
    anonymousMs: 15 * 60 * 1000,     // FR02.12: anonymous session 15 minutes
    loginWindowMs: 15 * 60 * 1000,   // FR02.3: 5 failed attempts in 15 minutes
    lockoutMs: 15 * 60 * 1000,       // FR02.3: 15-minute lockout
    maxFailed: 5,
    ipLoginLimit: 30                 // FR02.3: 30 login requests per IP per 15 minutes
  }
};
