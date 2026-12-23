const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, makeFetch } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

test('phase view shows progress and a card for every day', async () => {
  const { navigateToPhase } = await import('../scripts/view-phase.js');
  (await import('../scripts/storage.js')).markComplete(1);
  assert.equal(navigateToPhase(1), true);
  const cards = $('dayGrid').querySelectorAll('.day-card');
  assert.ok(cards.length > 5);
  assert.equal($('dayGrid').querySelectorAll('.day-card.completed').length, 1);
  assert.match($('phaseHeader').textContent, /\d+%/);
  assert.equal($('navPhase1').classList.contains('active'), true);
  assert.match($('dayGrid').textContent, /⚡ Today/);
  assert.match($('dayGrid').textContent, /Yesterday|days ago/);
  assert.match($('dayGrid').textContent, /\+\d+/);
});

test('phase view tolerates missing containers and unknown phases', async () => {
  const { navigateToPhase, renderPhaseView } = await import('../scripts/view-phase.js');
  assert.equal(navigateToPhase(99), false);
  assert.equal(navigateToPhase(NaN), false);
  $('phaseHeader').remove();
  $('dayGrid').remove();
  assert.doesNotThrow(() => renderPhaseView(2));
});

test('a day with few topics lists them all without a "+N" tag', async () => {
  const { renderPhaseView } = await import('../scripts/view-phase.js');
  const { SYLLABUS } = await import('../scripts/data.js');
  const saved = SYLLABUS[0].topics;
  SYLLABUS[0].topics = ['one', 'two'];
  renderPhaseView(1);
  assert.equal($('dayGrid').querySelector('.day-card').querySelectorAll('.topic-tag').length, 2);
  SYLLABUS[0].topics = saved;
});

test('an empty phase shows 0% progress', async () => {
  const { renderPhaseView } = await import('../scripts/view-phase.js');
  const { PHASES } = await import('../scripts/data.js');
  PHASES[77] = { icon: 'x', title: 'Empty', gradient: 'red', description: '' };
  renderPhaseView(77);
  assert.match($('phaseHeader').textContent, /0%/);
  delete PHASES[77];
});

test('day view loads the lesson with previous and next links', async () => {
  const { navigateToDay } = await import('../scripts/view-day.js');
  await navigateToDay(3);
  assert.match($('dayContentArea').textContent, /Day 2:[\s\S]*Day 4:/);
  assert.equal($('breadcrumb').children.length > 2, true);
  assert.equal($('navPhase1').classList.contains('active'), true);
  await navigateToDay(1);
  assert.equal($('dayContentArea').querySelectorAll('.day-nav-btn').length, 1);
  await navigateToDay(150);
  assert.equal($('dayContentArea').querySelectorAll('.day-nav-btn').length, 1);
  assert.equal((await import('../scripts/storage.js')).getLastVisit().day, 150);
});

test('day view for an unknown day warns and shows the dashboard', async () => {
  const { navigateToDay } = await import('../scripts/view-day.js');
  await navigateToDay(999);
  assert.match($('toastContainer').textContent, /Day 999 not found/);
  assert.equal($('view-dashboard').hasAttribute('hidden'), false);
});

test('day view copes with a lesson that cannot load and with a missing content area', async () => {
  const { navigateToDay } = await import('../scripts/view-day.js');
  const saved = globalThis.fetch;
  const warn = console.warn;
  console.warn = () => {};
  globalThis.fetch = makeFetch(['content/day-02.json']);
  try {
    await navigateToDay(2);
    assert.match($('dayContentArea').textContent, /Content Coming Soon/);
    $('dayContentArea').remove();
    await assert.doesNotReject(navigateToDay(3));
  } finally {
    globalThis.fetch = saved;
    console.warn = warn;
  }
});

test('content loader caches lessons and takes dates from the syllabus', async () => {
  const { loadDayContent } = await import('../scripts/content-loader.js');
  const first = await loadDayContent(10);
  assert.equal(first.date, '2026-08-14');
  assert.equal(first.weekday, 'Friday');
  assert.equal(await loadDayContent(10), first);
  const saved = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ day: 9999 }) });
  try {
    assert.deepEqual(await loadDayContent(9999), { day: 9999 }, 'a day outside the syllabus keeps its own fields');
  } finally {
    globalThis.fetch = saved;
  }
});
