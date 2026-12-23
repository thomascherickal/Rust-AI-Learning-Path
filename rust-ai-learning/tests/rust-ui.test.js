const { test, mock, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { reset, $, window } = require('./rust-harness');
const load = () => import('../scripts/ui.js');
beforeEach(() => { reset(); mock.timers.enable({ apis: ['setTimeout'] }); });
afterEach(() => mock.timers.reset());

test('showToast adds a toast with its icon, then fades and removes it', async () => {
  const { showToast } = await load();
  showToast('Hi', 'success');
  showToast('Plain');
  showToast('Odd', 'weird', 100);
  const toasts = [...document.querySelectorAll('.toast')];
  assert.deepEqual(toasts.map((t) => t.className), ['toast success', 'toast info', 'toast weird']);
  assert.equal(toasts[0].querySelector('.toast-icon').textContent, '✅');
  assert.equal(toasts[0].querySelector('.toast-msg').textContent, 'Hi');
  assert.equal(toasts[2].querySelector('.toast-icon').textContent, '💡');
  mock.timers.tick(100);
  assert.equal(toasts[2].style.opacity, '0');
  mock.timers.tick(350);
  assert.equal(document.querySelectorAll('.toast').length, 2);
  toasts[0].querySelector('.toast-close').click();
  assert.equal(document.querySelectorAll('.toast').length, 1);
});

test('showToast does nothing without a container', async () => {
  const { showToast } = await load();
  $('toastContainer').remove();
  assert.doesNotThrow(() => showToast('x'));
});

test('escHtml escapes the four HTML characters', async () => {
  const { escHtml } = await load();
  assert.equal(escHtml('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  assert.equal(escHtml(5), '5');
});

test('setBreadcrumb separates the parts and emphasises the last', async () => {
  const { setBreadcrumb } = await load();
  setBreadcrumb('A', '<b>');
  assert.equal($('breadcrumb').querySelectorAll('.breadcrumb-sep').length, 1);
  assert.match($('breadcrumb').innerHTML, /font-weight:600">&lt;b&gt;/);
  $('breadcrumb').remove();
  assert.doesNotThrow(() => setBreadcrumb('X'));
});

test('showView shows one view; setActiveNav marks one button; phaseNavId maps phases', async () => {
  const { showView, setActiveNav, phaseNavId } = await load();
  showView('notes');
  assert.deepEqual([...document.querySelectorAll('.view:not([hidden])')].map((v) => v.id), ['view-notes']);
  setActiveNav('navPhase2');
  setActiveNav('navPhase3');
  assert.deepEqual([...document.querySelectorAll('.phase-btn.active')].map((b) => b.id), ['navPhase3']);
  setActiveNav('missing');
  assert.equal(document.querySelectorAll('.phase-btn.active').length, 0);
  assert.deepEqual([1, 12, 0, 13, NaN].map(phaseNavId), ['navPhase1', 'navPhase12', 'navPhase1', 'navPhase1', 'navPhase1']);
});

test('theme toggle applies the saved theme and flips it on click', async () => {
  const { initThemeToggle } = await load();
  const saved = [];
  initThemeToggle(() => 'dark', (t) => saved.push(t));
  assert.equal(document.documentElement.getAttribute('data-theme'), 'dark');
  assert.equal($('themeIcon').textContent, '☀️');
  $('themeToggle').click();
  assert.deepEqual(saved, ['dark', 'light']);
  assert.equal($('themeIcon').textContent, '🌙');
  $('themeToggle').click();
  assert.equal(document.documentElement.getAttribute('data-theme'), 'dark');
});

test('theme toggle copes with a missing icon and a missing button', async () => {
  const { initThemeToggle } = await load();
  $('themeIcon').remove();
  initThemeToggle(() => 'light', () => {});
  assert.equal(document.documentElement.getAttribute('data-theme'), 'light');
  $('themeToggle').remove();
  assert.doesNotThrow(() => initThemeToggle(() => 'dark', () => {}));
});

test('scrollToTop scrolls the window smoothly', async () => {
  const { scrollToTop } = await load();
  const calls = [];
  window.scrollTo = (opts) => calls.push(opts);
  scrollToTop();
  assert.deepEqual(calls, [{ top: 0, behavior: 'smooth' }]);
});
