// One error type for the whole application (decision 33: centralized error handling).
// code = a message key the browser translates (Arabic / English); params fill the message.
export class AppError extends Error {
  constructor(status, code, { params, fields, extra } = {}) {
    super(code);
    this.status = status;
    this.code = code;
    this.params = params;
    this.fields = fields;   // { fieldName: { code, params } }
    this.extra = extra;
  }
}
export const badRequest = (code, opts) => new AppError(400, code, opts);
export const unauthorized = (code = 'login_required') => new AppError(401, code);
export const forbidden = (code = 'denied_text') => new AppError(403, code);
export const notFound = (code = 'nf_text') => new AppError(404, code);
export const conflict = (code, opts) => new AppError(409, code, opts);

/** A validation error for one form field. */
export const fieldError = (field, code, params, status = 400) =>
  new AppError(status, code, { params, fields: { [field]: { code, params } } });
