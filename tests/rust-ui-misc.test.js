const { test, mock, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { reset, $, window } = require('./rust-harness');
const load = () => import('../scripts/ui.js');
beforeEach(() => { reset(); mock.timers.enable({ apis: ['setTimeout'] }); });
afterEach(() => mock.timers.reset());

const clipboard = (written) => {
  Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => written.push(t) } });
};

test('copy buttons are added once and copy the code text, then reset their label', async () => {
  const { initCopyButtons } = await load();
  const written = [];
  clipboard(written);
  $('dayContentArea').innerHTML = '<pre><code>let x = 1;</code></pre><pre>plain</pre>';
  initCopyButtons();
  initCopyButtons();
  const buttons = document.querySelectorAll('.copy-btn');
  assert.equal(buttons.length, 2);
  buttons[0].click();
  buttons[1].click();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(buttons[0].textContent, '✅ Copied!');
  assert.deepEqual(written.map((t) => t.replace(/[^\w ;=]/g, '')), ['let x = 1;', 'plain']);
  mock.timers.tick(2000);
  assert.equal(buttons[0].textContent, '📋 Copy');
});

test('celebrateComplete shows a banner for five seconds', async () => {
  const { celebrateComplete } = await load();
  celebrateComplete();
  assert.equal($('dayContentArea').firstChild.className, 'celebrate-banner anim-scale-in');
  mock.timers.tick(5000);
  assert.equal($('dayContentArea').querySelector('.celebrate-banner'), null);
  $('dayContentArea').remove();
  assert.doesNotThrow(() => celebrateComplete());
});

test('mobile sidebar toggles, closes on outside click and on nav click when narrow', async () => {
  const { initMobileSidebar } = await load();
  initMobileSidebar();
  const sidebar = $('sidebar');
  $('mobileMenuBtn').click();
  assert.equal(sidebar.classList.contains('open'), true);
  document.body.click();
  assert.equal(sidebar.classList.contains('open'), false);
  $('sidebarToggle').click();
  sidebar.click();
  assert.equal(sidebar.classList.contains('open'), true, 'clicks inside keep it open');
  $('sidebarToggle').click();
  assert.equal(sidebar.classList.contains('open'), false);
  window.innerWidth = 500;
  $('mobileMenuBtn').click();
  $('navPhase1').click();
  assert.equal(sidebar.classList.contains('open'), false);
  window.innerWidth = 1200;
  $('mobileMenuBtn').click();
  $('navPhase1').click();
  assert.equal(sidebar.classList.contains('open'), true);
});

test('mobile sidebar tolerates a page without the sidebar', async () => {
  const { initMobileSidebar } = await load();
  [...['sidebarToggle', 'sidebar', 'mobileMenuBtn'].map($)].forEach((el) => el.remove());
  assert.doesNotThrow(() => { initMobileSidebar(); document.body.click(); });
});
