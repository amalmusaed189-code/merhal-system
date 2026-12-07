// Input validation helpers built on express-validator (decision 20) plus small shared checks.
import { validationResult } from 'express-validator';
import { AppError, fieldError } from './errors.js';

/** Middleware: turns express-validator errors into one 400 response with a message key per field. */
export function checked(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const fields = {};
  for (const e of result.array()) {
    const key = e.path || e.param;
    if (fields[key]) continue;
    fields[key] = typeof e.msg === 'object' ? e.msg : { code: e.msg };
  }
  const first = Object.values(fields)[0];
  next(new AppError(400, first.code, { params: first.params, fields }));
}

export const msg = (code, params) => ({ code, params });

/** Trimmed string or '' */
export const s = (v) => (v == null ? '' : String(v).trim());

/** Required text with length limits (trimmed). Throws a field error. */
export function text(value, field, min, max, { required = true } = {}) {
  const v = s(value);
  if (!v) {
    if (required) throw fieldError(field, 'v_required');
    return null;
  }
  if (v.length < min || v.length > max) {
    throw min > 1 ? fieldError(field, 'v_len', { min, max }) : fieldError(field, 'v_max', { max });
  }
  return v;
}

export const USERNAME_RE = /^[A-Za-z0-9_]+$/;
export function username(value, field = 'username') {
  const v = s(value);
  if (!v) throw fieldError(field, 'v_required');
  if (v.length < 3 || v.length > 30) throw fieldError(field, 'v_user_len');
  if (!USERNAME_RE.test(v)) throw fieldError(field, 'v_user_chars');
  return v;
}

/** Search keyword: trimmed, at most 100 characters (FR03.2, FR08.3, FR14.2, FR15.2). */
export function keyword(value) {
  const v = s(value);
  if (v.length > 100) throw fieldError('q', 'v_max', { max: 100 });
  return v;
}

/** Escapes % and _ so the keyword is matched literally inside LIKE. */
export const like = (q) => '%' + q.replace(/[\\%_]/g, (c) => '\\' + c) + '%';

export function id(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 4294967296 ? n : null;
}

export function oneOf(value, list, fallback = 'all') {
  const v = s(value);
  return list.includes(v) ? v : fallback;
}
