const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, window } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

const load = () => import('../scripts/router.js');
const settle = () => new Promise((resolve) => setImmediate(resolve));
const visible = () => [...document.querySelectorAll('.view:not([hidden])')].map((v) => v.id);
const route = async (hash) => {
  const { handleHash } = await load();
  window.location.hash = hash;
  handleHash();
  await settle();
  return visible();
};

test('hash routes pick the right view', async () => {
  assert.deepEqual(await route('/phase/2'), ['view-phase']);
  assert.deepEqual(await route('/day/3'), ['view-day']);
  assert.deepEqual(await route('/resources'), ['view-resources']);
  assert.deepEqual(await route('/notes'), ['view-notes']);
  assert.deepEqual(await route('/dashboard'), ['view-dashboard']);
});

test('empty, unknown and incomplete routes fall back to the dashboard', async () => {
  for (const hash of ['', '/', '/nothing', '/phase', '/day', '/phase/99', '/constructor']) {
    await route('/notes');
    assert.deepEqual(await route(hash), ['view-dashboard'], hash || '(empty)');
  }
});

test('navigation buttons set the hash', async () => {
  const { setupNavigation } = await load();
  setupNavigation();
  const clicks = { navDashboard: '/dashboard', navPhase1: '/phase/1', navPhase12: '/phase/12', navResources: '/resources', navNotes: '/notes', viewSyllabusBtn: '/phase/1' };
  for (const [id, hash] of Object.entries(clicks)) {
    $(id).click();
    assert.equal(window.location.hash, '#' + hash, id);
  }
  $('startTodayBtn').click();
  assert.equal(window.location.hash, '#/day/3');
  window.location.hash = '';
  $('goTodayBtn').click();
  assert.equal(window.location.hash, '#/day/3');
});

test('start-today falls back to the current day; without any lesson it does nothing', async () => {
  const { setupNavigation } = await load();
  const { SYLLABUS } = await import('../scripts/data.js');
  setupNavigation();
  const saved = SYLLABUS.map((d) => d.date);
  SYLLABUS.forEach((d) => { d.date = '2031-01-01'; });
  $('startTodayBtn').click();
  assert.equal(window.location.hash, '#/day/1');
  SYLLABUS.splice(0, SYLLABUS.length);
  window.location.hash = '';
  $('startTodayBtn').click();
  assert.equal(window.location.hash, '');
  await (await import('../scripts/data.js')).loadData();
  SYLLABUS.forEach((d, i) => { d.date = saved[i]; });
});

test('setupNavigation ignores buttons that are not on the page', async () => {
  const { setupNavigation } = await load();
  $('sidebar').remove();
  assert.doesNotThrow(setupNavigation);
});

test('technology cards open the phase that teaches them', async () => {
  const { navigateToCategory } = await load();
  const cases = { rust: '1', pytorch: '2', gcp: '3', security: '4', llm: '5', slm: '6', 'local-llm': '7', career: '8', golang: '11', unknown: '1' };
  for (const [pill, phase] of Object.entries(cases)) {
    navigateToCategory(pill);
    assert.equal(window.location.hash, `#/phase/${phase}`, pill);
  }
});
