// Builds the Express application: security headers, sessions, API modules, static files, error handling.
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { sessionMiddleware } from './middleware/session.js';
import { loadUser, csrfCheck } from './middleware/auth.js';
import { errorHandler, notFoundApi } from './middleware/errors.js';
import { router as accounts } from './modules/accounts/routes.js';
import { router as discovery } from './modules/discovery/routes.js';
import { router as plans } from './modules/plans/routes.js';
import { router as favorites } from './modules/favorites/routes.js';
import { router as reviews } from './modules/reviews/routes.js';
import { router as guides } from './modules/guides/routes.js';
import { router as requests } from './modules/requests/routes.js';
import { router as guide } from './modules/guide/routes.js';
import { router as admin } from './modules/admin/routes.js';
import { router as notifications } from './modules/notifications/routes.js';
import { maintenance } from './backup.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  // Trust only a proxy running on this computer (127.0.0.1 / ::1), never addresses sent by remote clients.
  app.set('trust proxy', config.trustProxy ? 'loopback' : false);

  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
        'img-src': ["'self'", 'data:'],
        'frame-src': ['https://www.google.com', 'https://maps.google.com'],
        'upgrade-insecure-requests': config.https ? [] : null
      }
    },
    strictTransportSecurity: config.https,
    crossOriginEmbedderPolicy: false
  }));

  // Request ID for technical logs
  app.use((req, _res, next) => { req.id = crypto.randomUUID(); next(); });

  // ---- API ----
  const api = express.Router();
  api.use(express.json({ limit: '100kb' }));
  api.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }); // FR02.4: no-store
  api.use(sessionMiddleware);
  api.use(loadUser);
  api.use(csrfCheck);
  // During the few seconds of a backup, changes wait so database and images stay consistent (SDD 3.5.3).
  api.use((req, res, next) => (maintenance.on && req.method !== 'GET' ? res.status(503).json({ error: { code: 'e_maintenance' } }) : next()));
  for (const r of [accounts, discovery, plans, favorites, reviews, guides, requests, guide, admin, notifications]) api.use(r);
  api.use(notFoundApi);
  app.use('/api', api);

  // ---- Static files (uploaded images are served as plain files, never executed) ----
  app.use('/uploads', express.static(path.resolve('uploads/images'), { fallthrough: false, index: false, dotfiles: 'deny' }));
  app.use(express.static(path.resolve('public'), { index: 'index.html' }));
  app.use(errorHandler);
  return app;
}
