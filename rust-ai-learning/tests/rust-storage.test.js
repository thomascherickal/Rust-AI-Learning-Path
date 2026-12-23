const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { reset, window } = require('./rust-harness');
const load = () => import('../scripts/storage.js');
beforeEach(reset);

test('completion tracking logs activity, a streak and is idempotent', async () => {
  const s = await load();
  assert.deepEqual(s.getCompleted(), []);
  s.markComplete(3);
  s.markComplete(3);
  assert.deepEqual(s.getCompleted(), [3]);
  assert.equal(s.isCompleted(3), true);
  assert.equal(s.getActivity().length, 1);
  assert.equal(s.getStreak().current, 1);
  s.markIncomplete(3);
  assert.equal(s.isCompleted(3), false);
});

test('streak continues from yesterday, restarts after a gap and ignores same-day repeats', async () => {
  const s = await load();
  const key = 'rust_ai_90day_streak';
  const put = (lastDate, current) => localStorage.setItem(key, JSON.stringify({ current, longest: 5, lastDate }));
  put(new Date(Date.now() - 86400000).toDateString(), 2);
  s.markComplete(1);
  assert.equal(s.getStreak().current, 3);
  put(new Date(Date.now() - 5 * 86400000).toDateString(), 4);
  s.markComplete(2);
  assert.equal(s.getStreak().current, 1);
  assert.equal(s.getStreak().longest, 5);
  s.markComplete(3);
  assert.equal(s.getStreak().current, 1);
});

test('activity keeps the newest 50 entries and page visits are remembered', async () => {
  const s = await load();
  assert.equal(s.getLastVisit(), null);
  for (let day = 1; day <= 55; day++) s.logPageVisit(day);
  assert.equal(s.getActivity().length, 50);
  assert.equal(s.getActivity()[0].day, 55);
  assert.equal(s.getLastVisit().day, 55);
});

test('notes: per day, all, and the general note', async () => {
  const s = await load();
  assert.equal(s.getNotes(4), '');
  s.saveNote(4, 'hello');
  s.saveNote(5, 'world');
  assert.equal(s.getNotes(4), 'hello');
  assert.deepEqual({ ...s.getNotes() }, { 4: 'hello', 5: 'world' });
  assert.equal(s.getGlobalNote(), '');
  s.saveGlobalNote('general');
  assert.equal(s.getGlobalNote(), 'general');
});

test('quiz scores and objective checks', async () => {
  const s = await load();
  assert.equal(s.getQuizScore(2), null);
  s.saveQuizScore(2, 3, 4);
  assert.equal(s.getQuizScore(2).pct, 75);
  assert.deepEqual(s.getObjChecks(2), {});
  s.setObjCheck(2, 0, true);
  s.setObjCheck(2, 1, false);
  assert.deepEqual({ ...s.getObjChecks(2) }, { 0: true, 1: false });
});

test('theme and start date preferences', async () => {
  const s = await load();
  assert.equal(s.getTheme(), 'dark');
  s.saveTheme('light');
  assert.equal(s.getTheme(), 'light');
  assert.equal(s.getStartDate(), null);
  s.saveStartDate('2026-09-01');
  assert.equal(s.getStartDate(), '2026-09-01');
  s.clearStartDate();
  assert.equal(s.getStartDate(), null);
});

test('unreadable or unwritable storage falls back quietly', async () => {
  const { get, set } = await import('../scripts/store.js');
  localStorage.setItem('bad', '{not json');
  assert.equal(get('bad', 'fallback'), 'fallback');
  const { Storage } = window;
  const original = Storage.prototype.setItem;
  const warn = console.warn;
  const warnings = [];
  console.warn = (...args) => warnings.push(args);
  Storage.prototype.setItem = () => { throw new Error('full'); };
  try { set('k', 1); } finally { Storage.prototype.setItem = original; console.warn = warn; }
  assert.equal(warnings.length, 1);
});
