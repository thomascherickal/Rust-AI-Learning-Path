const { test, mock, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { reset } = require('./rust-harness');
const load = async () => {
  const data = await import('../scripts/data.js');
  const scheduler = await import('../scripts/scheduler.js');
  if (!data.SYLLABUS.length) await data.loadData();
  return { ...data, ...scheduler };
};
const now = (iso) => {
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date', 'setInterval'], now: new Date(iso) });
};
beforeEach(reset);
afterEach(() => mock.timers.reset());

test('applyStartDate stamps weekdays only, from the default or a custom date', async () => {
  const m = await load();
  m.applyStartDate();
  assert.deepEqual([m.SYLLABUS[0].date, m.SYLLABUS[0].weekday], ['2026-08-03', 'Monday']);
  assert.deepEqual([m.SYLLABUS[5].date, m.SYLLABUS[5].weekday], ['2026-08-10', 'Monday']);
  assert.equal(m.SYLLABUS.every((d) => !['Saturday', 'Sunday'].includes(d.weekday)), true);
  m.applyStartDate('2026-09-02');
  assert.equal(m.SYLLABUS[0].date, '2026-09-02');
  localStorage.setItem('rust_ai_90day_start_date', JSON.stringify('2026-10-05'));
  m.applyStartDate();
  assert.equal(m.SYLLABUS[0].date, '2026-10-05');
});

test('today, current day and neighbours', async () => {
  const m = await load();
  m.applyStartDate();
  now('2026-08-05T10:00:00');
  assert.equal(m.getTodayLesson().day, 3);
  assert.equal(m.getCurrentDay().day, 3);
  assert.equal(m.getNextDay(3).day, 4);
  assert.equal(m.getPrevDay(3).day, 2);
  assert.equal(m.getPrevDay(1), null);
  assert.equal(m.getPrevDay(999), null);
  assert.equal(m.getNextDay(150), null);
  assert.equal(m.getNextDay(999), null);
});

test('on a weekend the current day is the last past lesson; before the course it is day 1', async () => {
  const m = await load();
  m.applyStartDate();
  now('2026-08-08T10:00:00');
  assert.equal(m.getTodayLesson(), null);
  assert.equal(m.getCurrentDay().day, 5);
  now('2026-07-01T10:00:00');
  assert.equal(m.getCurrentDay().day, 1);
});

test('days for a phase and this week', async () => {
  const m = await load();
  m.applyStartDate();
  assert.equal(m.getDaysForPhase(1).every((d) => d.phase === 1), true);
  now('2026-08-05T10:00:00');
  assert.deepEqual(m.getThisWeekDays().map((d) => d.day), [1, 2, 3, 4, 5]);
  now('2026-08-09T10:00:00');
  assert.deepEqual(m.getThisWeekDays().map((d) => d.day), [1, 2, 3, 4, 5], 'Sunday belongs to the week before');
  now('2026-07-01T10:00:00');
  assert.deepEqual(m.getThisWeekDays(), []);
});

test('noon check fires on weekdays at 12:00 only when there is a lesson', async () => {
  const m = await load();
  m.applyStartDate();
  const calls = [];
  const clock = mock.timers;
  now('2026-08-05T11:59:00');
  m.setupNoonCheck((lesson) => calls.push(lesson.day));
  assert.deepEqual(calls, []);
  clock.tick(60000);
  assert.deepEqual(calls, [3, 3], 'the 30-second checks at 12:00:00 fire');
  now('2026-08-08T12:00:00');
  m.setupNoonCheck((lesson) => calls.push(lesson.day));
  assert.equal(calls.length, 2, 'weekend');
  now('2028-01-04T12:00:00');
  m.setupNoonCheck((lesson) => calls.push(lesson.day));
  assert.equal(calls.length, 2, 'no lesson that day');
});
