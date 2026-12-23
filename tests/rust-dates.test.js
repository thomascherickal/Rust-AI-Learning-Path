const { test, mock, afterEach } = require('node:test');
const assert = require('node:assert/strict');
require('./rust-harness');
const load = () => import('../scripts/dates.js');

const at = (iso) => mock.timers.enable({ apis: ['Date'], now: new Date(iso) });
afterEach(() => mock.timers.reset());

test('addDays moves by calendar days and resets to midnight', async () => {
  const { addDays } = await load();
  const next = addDays(new Date(2026, 7, 31, 15, 30), 1);
  assert.deepEqual([next.getMonth(), next.getDate(), next.getHours()], [8, 1, 0]);
});

test('nextWeekday keeps weekdays and skips weekends', async () => {
  const { nextWeekday } = await load();
  assert.equal(nextWeekday(new Date(2026, 7, 5)).getDate(), 5);
  assert.equal(nextWeekday(new Date(2026, 7, 1)).getDate(), 3);
  assert.equal(nextWeekday(new Date(2026, 7, 2)).getDate(), 3);
});

test('addWeekdays counts only weekdays', async () => {
  const { addWeekdays, formatDate } = await load();
  assert.equal(formatDate(addWeekdays(new Date(2026, 7, 3), 0)), '2026-08-03');
  assert.equal(formatDate(addWeekdays(new Date(2026, 7, 3), 5)), '2026-08-10');
  assert.equal(formatDate(addWeekdays(new Date(2026, 7, 7), 1)), '2026-08-10');
});

test('formatting helpers', async () => {
  const { formatDate, fmtDate, shortDate } = await load();
  assert.equal(formatDate(new Date(2026, 0, 9)), '2026-01-09');
  assert.equal(fmtDate(new Date(2026, 5, 8)), 'Mon, Jun 8, 2026');
  assert.equal(shortDate('2026-06-08'), 'Jun 8');
});

test('daysUntil, isToday and isInPast compare with today', async () => {
  const { daysUntil, isToday, isInPast } = await load();
  at('2026-08-05T10:00:00');
  assert.equal(daysUntil('2026-08-05'), 0);
  assert.equal(daysUntil('2026-08-08'), 3);
  assert.equal(isToday('2026-08-05'), true);
  assert.equal(isToday('2026-08-06'), false);
  assert.equal(isInPast('2026-08-04'), true);
  assert.equal(isInPast('2026-08-05'), false);
});

test('relativeDate words and day counts', async () => {
  const { relativeDate } = await load();
  at('2026-08-05T10:00:00');
  const cases = { '2026-08-05': 'Today', '2026-08-06': 'Tomorrow', '2026-08-04': 'Yesterday', '2026-08-01': '4 days ago', '2026-08-12': 'In 7 days' };
  for (const [date, text] of Object.entries(cases)) assert.equal(relativeDate(date), text);
});
