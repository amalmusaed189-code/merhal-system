// Centralized error handler (decision 33): clear messages, no SQL errors or stack traces sent to the browser.
import { AppError } from '../lib/errors.js';
import { log } from '../lib/log.js';

export function notFoundApi(_req, _res, next) {
  next(new AppError(404, 'nf_text'));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, params: err.params, fields: err.fields, ...err.extra } });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'e_bad_request' } });
  }
  log.error('server_error', { requestId: req.id, path: req.path, message: err && err.message, code: err && err.code });
  res.status(500).json({ error: { code: 'e_server' } });
}
