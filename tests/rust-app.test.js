const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, window, makeFetch } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(() => boot(['Date', 'setTimeout', 'setInterval']));
afterEach(() => mock.timers.reset());

const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };

test('init loads the curriculum, registers globals and shows the dashboard', async () => {
  const { init } = await import('../scripts/app.js');
  await init();
  await settle();
  assert.equal($('techGrid').querySelectorAll('.tech-card').length, 23);
  assert.equal($('totalDays').textContent, '150');
  assert.equal($('todayTitle').textContent.startsWith('Day 3: '), true);
  assert.equal(typeof window.__toggleComplete, 'function');
  assert.equal(typeof window.navigateToCategory, 'function');
  assert.equal(typeof window.storage.saveGlobalNote, 'function');
  mock.timers.tick(500);
  assert.match($('toastContainer').textContent, /Welcome to your 150-Day/);
});

test('a returning visitor gets no welcome toast; hash changes switch views', async () => {
  const { init } = await import('../scripts/app.js');
  (await import('../scripts/storage.js')).logPageVisit(1);
  await init();
  mock.timers.tick(500);
  assert.equal($('toastContainer').querySelectorAll('.toast').length, 0);
  window.location.hash = '/notes';
  window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  assert.equal($('view-notes').hasAttribute('hidden'), false);
});

test('the noon digest announces the day lesson', async () => {
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: new Date('2026-08-05T12:00:00') });
  const { init } = await import('../scripts/app.js');
  await init();
  assert.match($('toastContainer').textContent, /Noon Digest: Today's lesson/);
});

test('lesson buttons work through the registered globals', async () => {
  const { init } = await import('../scripts/app.js');
  window.location.hash = '/day/2';
  await init();
  await settle();
  $('markCompleteBtn').click();
  assert.equal($('markCompleteBtn').textContent, '✅ Completed');
  const box = $('obj-0');
  box.checked = true;
  box.dispatchEvent(new window.Event('change'));
  assert.equal((await import('../scripts/storage.js')).getObjChecks(2)[0], true);
  $('dayNoteTextarea').value = 'note';
  $('dayNoteTextarea').dispatchEvent(new window.Event('change'));
  assert.equal((await import('../scripts/storage.js')).getNotes(2), 'note');
  document.querySelector('.day-nav-btn').click();
  await settle();
  assert.match($('breadcrumb').textContent, /Day 1/);
});

test('the DOMContentLoaded listener starts the app', async () => {
  await import('../scripts/app.js');
  document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await settle();
  assert.equal($('techGrid').querySelectorAll('.tech-card').length, 23);
});

test('a failed curriculum load is reported and the app stays idle', async () => {
  const { init } = await import('../scripts/app.js');
  const { SYLLABUS } = await import('../scripts/data.js');
  const saved = globalThis.fetch;
  const error = console.error;
  const errors = [];
  console.error = (...args) => errors.push(args);
  globalThis.fetch = makeFetch(['data/syllabus.json']);
  try {
    await init();
  } finally {
    globalThis.fetch = saved;
    console.error = error;
  }
  assert.equal(errors.length, 1);
  assert.match($('toastContainer').textContent, /Could not load the curriculum/);
  assert.equal($('techGrid').children.length, 0);
  assert.equal(SYLLABUS.length, 150);
});
