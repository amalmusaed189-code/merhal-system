/* ===== Merhal front end – core: language, formatting, API calls, session, router =====
   Presentation layer (HTML5, CSS3, Vanilla JavaScript). All rules are checked again on the server. */
'use strict';
const pad = (n) => String(n).padStart(2, '0');

/* ---- language (interface only: content is stored in Arabic) ---- */
let lang = 'ar';
try { const l = localStorage.getItem('merhal-lang'); if (l === 'en' || l === 'ar') lang = l; } catch (e) { /* ignore */ }
function t(k, p) {
  const e = I18N[k]; let s = e ? (lang === 'en' ? e[0] : e[1]) : k;
  if (p) for (const x in p) s = s.split('{' + x + '}').join(p[x]);
  return s;
}
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const loc = () => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');
function fmtDate(s, opt) {
  if (!s) return '';
  const d = new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12));
  return new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', ...opt }).format(d);
}
const fmtDay = (s) => fmtDate(s, { weekday: 'short', day: 'numeric', month: 'short', year: undefined });
function fmtTime(hm) {
  if (!hm) return '';
  const [h, m] = hm.split(':').map(Number);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' }).format(new Date(Date.UTC(2020, 0, 1, h, m)));
}
const fmtDT = (s) => (s ? fmtDate(s.slice(0, 10)) + (lang === 'ar' ? '، ' : ', ') + fmtTime(s.slice(11, 16)) : '');
function arUnit(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : (n >= 3 && n <= 10) ? n + ' ' + few : n + ' ' + many; }
function fmtDuration(min) {
  const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60; const parts = [];
  if (lang === 'en') { if (d) parts.push(d + (d === 1 ? ' day' : ' days')); if (h) parts.push(h + ' h'); if (m) parts.push(m + ' min'); return parts.join(' '); }
  if (d) parts.push(arUnit(d, 'يوم', 'يومان', 'أيام', 'يومًا')); if (h) parts.push(arUnit(h, 'ساعة', 'ساعتان', 'ساعات', 'ساعة')); if (m) parts.push(arUnit(m, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'));
  return parts.join(' و');
}
const nf = (n) => (+n).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US');
const fmtPrice = (p) => (+p === 0 ? t('free') : t('sar', { n: (+p).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { maximumFractionDigits: 2 }) }));
/* Saudi local date/time (UTC+3) for form limits */
const saNow = () => { const d = new Date(Date.now() + 3 * 3600e3); return d.toISOString().slice(0, 16); };
const todayStr = () => saNow().slice(0, 10);
const addDays = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const trim = (s) => String(s == null ? '' : s).trim();

/* Known automatic rejection reasons stored by the server -> translated label */
const REASON_KEYS = {
  'The request was automatically rejected because its scheduled start time was reached before acceptance.': 'r_start_reached',
  'The request was automatically rejected because the tour guide accepted another request for an overlapping period.': 'r_overlap',
  "The request was automatically rejected because the tour guide's availability no longer covers the requested period.": 'r_avail_changed',
  'The request was automatically rejected because the tour guide account was deactivated.': 'r_deactivated',
  'The request was automatically rejected because the tour guide account was deleted.': 'r_deleted'
};
const reasonText = (r) => (r ? (REASON_KEYS[r] ? t(REASON_KEYS[r]) : r) : '');

/* ---- API ---- */
const session = { user: null, csrf: '' };
class ApiError extends Error {
  constructor(status, body) { super((body && body.error && body.error.code) || 'e_server'); this.status = status; this.body = (body && body.error) || {}; }
  get text() { return t(this.body.code || 'e_server', this.body.params); }
}
async function api(method, url, data, opts = {}) {
  const headers = { Accept: 'application/json' };
  let body;
  if (data instanceof FormData) body = data;
  else if (data !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(data); }
  if (method !== 'GET') headers['X-CSRF-Token'] = session.csrf;
  if (opts.background) headers['X-Background'] = '1';
  let res;
  try { res = await fetch('/api' + url, { method, headers, body, credentials: 'same-origin' }); }
  catch (e) { throw new ApiError(0, { error: { code: 'e_network' } }); }
  let json = null;
  try { json = await res.json(); } catch (e) { /* empty */ }
  if (!res.ok) {
    const err = new ApiError(res.status, json);
    // Expired CSRF token / session: refresh once and retry the same request.
    if (res.status === 403 && err.body.code === 'e_csrf' && !opts.retried) { await loadSession(); return api(method, url, data, { ...opts, retried: true }); }
    if (res.status === 401 && session.user && !opts.background) { await loadSession(); toast(t('session_expired'), 'info'); afterLoginHash = location.hash.slice(1); go('login'); }
    throw err;
  }
  return json;
}
const GET = (u, o) => api('GET', u, undefined, o);
const POST = (u, d) => api('POST', u, d || {});
const PUT = (u, d) => api('PUT', u, d || {});
const PATCH = (u, d) => api('PATCH', u, d || {});
const DEL = (u) => api('DELETE', u);

async function loadSession() {
  const s = await GET('/session');
  session.user = s.user; session.csrf = s.csrf;
  return s;
}
const me = () => session.user;
const role = () => (session.user ? session.user.role : 'guest');
/** Shows a server error: field messages next to inputs, otherwise a toast. */
function showApiError(err, root) {
  if (!(err instanceof ApiError)) { console.error(err); toast(t('e_server'), 'err'); return; }
  const f = err.body.fields;
  if (root && f) {
    const errs = {}; let mapped = false;
    for (const k in f) { const id = (root.dataset && root.dataset.map && JSON.parse(root.dataset.map)[k]) || k; if (root.querySelector('[data-f="' + id + '"]')) { errs[id] = t(f[k].code, f[k].params); mapped = true; } }
    if (mapped) { showErrors(root, errs); return; }
  }
  toast(err.text, 'err', 6000);
}

/* ---- router ---- */
const ROUTES = [];
function route(re, access, fn) { ROUTES.push({ re, access, fn }); }
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
let afterLoginHash = '';
let renderSeq = 0;
function homeFor(u) { if (!u) return 'home'; if (u.role === 'admin') return 'admin'; if (u.role === 'guide') return u.profileComplete ? 'dashboard' : 'profile'; return 'home'; }
async function render() {
  const seq = ++renderSeq;
  const h = location.hash.slice(1) || 'home';
  const main = document.getElementById('main');
  const r = role();
  for (const R of ROUTES) {
    const m = h.match(R.re); if (!m) continue;
    if (R.access !== 'any') {
      const ok = R.access.split(',').includes(r);
      if (!ok) {
        if (r === 'guest') { afterLoginHash = h; toast(t('login_required'), 'info'); go('login'); return; }
        if (R.access === 'guest') { go(homeFor(me())); return; }
        renderShell(); main.innerHTML = `<div class="view">${viewDenied()}</div>`; window.scrollTo(0, 0); return;
      }
    }
    if (r === 'guide' && !me().profileComplete && !['profile', 'my-account', 'notifications', 'credits'].includes(h)) { go('profile'); return; }
    renderShell();
    if (!render.keep) main.innerHTML = `<div class="view"><section class="sec"><div class="wrap"><div class="grid">${'<div class="sk"></div>'.repeat(4)}</div></div></section></div>`;
    let v;
    try { v = await R.fn(...m.slice(1)); }
    catch (e) {
      if (seq !== renderSeq) return;
      if (e instanceof ApiError && e.status === 404) v = viewNotFound(e.body.code);
      else if (e instanceof ApiError && e.status === 401) return;
      else v = `<section class="sec"><div class="wrap"><div class="alert err">${ic('alert')}<div><b>${t('e_load_title')}</b><p style="margin:0">${esc(e instanceof ApiError ? e.text : t('e_server'))}</p><button class="btn b-sec sm" data-retry style="margin-top:8px">${t('retry')}</button></div></div></div></section>`;
    }
    if (seq !== renderSeq) return; // a newer page was opened meanwhile
    if (typeof v === 'string') v = { html: v };
    main.innerHTML = `<div class="view">${v.html}</div>`;
    const rb = main.querySelector('[data-retry]'); if (rb) rb.onclick = () => render();
    bindCommon(main);
    if (v.after) v.after(main);
    if (!render.keep) window.scrollTo(0, 0);
    render.keep = false;
    return;
  }
  renderShell(); main.innerHTML = `<div class="view">${viewNotFound()}</div>`;
}
/* Re-render the current page without scrolling to the top */
function refresh() { render.keep = true; return render(); }
