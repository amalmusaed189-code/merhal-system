// All business dates and times use Saudi Arabia local time, UTC+3 (decision 1).
const OFFSET = 3 * 3600 * 1000;
const pad = (n) => String(n).padStart(2, '0');

function fmt(d) {
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' +
    pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
}
/** Current Saudi date and time as 'YYYY-MM-DD HH:MM:SS'. */
export const nowSA = () => fmt(new Date(Date.now() + OFFSET));
/** Current Saudi date as 'YYYY-MM-DD'. */
export const todaySA = () => nowSA().slice(0, 10);

export function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}
export function isTime(s) {
  return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(s);
}
/** Accepts 'YYYY-MM-DDTHH:MM' or 'YYYY-MM-DD HH:MM[:SS]' and returns 'YYYY-MM-DD HH:MM:SS' or null. */
export function normDateTime(s) {
  if (typeof s !== 'string') return null;
  const m = s.trim().match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2})?$/);
  if (!m || !isDate(m[1]) || !isTime(m[2])) return null;
  return m[1] + ' ' + m[2] + (m[3] || ':00');
}
export function addMinutes(dt, minutes) {
  const d = new Date(dt.replace(' ', 'T') + 'Z');
  return fmt(new Date(d.getTime() + minutes * 60000));
}
export function addDays(date, n) {
  const d = new Date(date + 'T00:00:00Z');
  return new Date(d.getTime() + n * 864e5).toISOString().slice(0, 10);
}
export function daysBetween(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
}
/** FR04.5: Upcoming / Ongoing / Ended by Saudi date only. */
export function eventStatus(startDate, endDate, today = todaySA()) {
  if (today < startDate) return 'upcoming';
  if (today > endDate) return 'ended';
  return 'ongoing';
}
/** FR05.4: Upcoming / Ongoing / Completed. */
export function planStatus(startDate, endDate, today = todaySA()) {
  if (today < startDate) return 'upcoming';
  if (today > endDate) return 'completed';
  return 'ongoing';
}
