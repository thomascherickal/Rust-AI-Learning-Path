// Pure date helpers. Dates are handled as local-time "YYYY-MM-DD" strings.

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const isWeekend = (date) => date.getDay() === 0 || date.getDay() === 6;

/** Local-time midnight, a day count away from the given date. */
export function addDays(date, count) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  next.setDate(next.getDate() + count);
  return next;
}

/** The given date, or the next Monday when it falls on a weekend. */
export function nextWeekday(date) {
  let next = addDays(date, 0);
  while (isWeekend(next)) next = addDays(next, 1);
  return next;
}

/** The date that is `count` weekdays after `start` (weekends skipped). */
export function addWeekdays(start, count) {
  let next = addDays(start, 0);
  for (let added = 0; added < count; ) {
    next = addDays(next, 1);
    if (!isWeekend(next)) added++;
  }
  return next;
}

/** "YYYY-MM-DD" in local time. */
export function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** "Mon, Jun 8, 2026". */
export function fmtDate(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

/** "Jun 8" for a "YYYY-MM-DD" string. */
export function shortDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Whole days from today until the date (negative when it is in the past). */
export function daysUntil(dateStr) {
  const today = addDays(new Date(), 0);
  return Math.ceil((new Date(dateStr + 'T00:00:00') - today) / 86400000);
}

export const isInPast = (dateStr) => daysUntil(dateStr) < 0;
export const isToday = (dateStr) => daysUntil(dateStr) === 0;

/** "Today", "Tomorrow", "Yesterday", "3 days ago" or "In 3 days". */
export function relativeDate(dateStr) {
  const days = daysUntil(dateStr);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return days < 0 ? `${Math.abs(days)} days ago` : `In ${days} days`;
}
