const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, window } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

const type = (text) => {
  $('searchInput').value = text;
  $('searchInput').dispatchEvent(new window.Event('input'));
};
const key = (init) => document.dispatchEvent(new window.KeyboardEvent('keydown', init));

test('search opens from the button and the keyboard, closes on Escape and the backdrop', async () => {
  const { setupSearch } = await import('../scripts/search.js');
  setupSearch();
  const overlay = $('searchOverlay');
  $('searchBtn').click();
  assert.equal(overlay.hasAttribute('hidden'), false);
  key({ key: 'Escape' });
  assert.equal(overlay.hasAttribute('hidden'), true);
  key({ key: 'k', ctrlKey: true });
  assert.equal(overlay.hasAttribute('hidden'), false);
  $('searchBackdrop').click();
  assert.equal(overlay.hasAttribute('hidden'), true);
  key({ key: 'k', metaKey: true });
  assert.equal(overlay.hasAttribute('hidden'), false);
  key({ key: 'k' });
  key({ key: 'x', ctrlKey: true });
  assert.equal(overlay.hasAttribute('hidden'), false);
});

test('typing filters lessons by title, topic and description; clearing empties the list', async () => {
  const { setupSearch } = await import('../scripts/search.js');
  setupSearch();
  type('  OWNERSHIP ');
  const items = $('searchResults').querySelectorAll('.search-result-item');
  assert.ok(items.length > 0 && items.length <= 12);
  assert.match($('searchResults').textContent, /Day 2/);
  type('docker');
  assert.match($('searchResults').textContent, /PROJECT/);
  type('qqqqzzzz');
  assert.match($('searchResults').textContent, /No results found/);
  type('   ');
  assert.equal($('searchResults').innerHTML, '');
});

test('choosing a result closes the overlay and opens the lesson', async () => {
  const { setupSearch } = await import('../scripts/search.js');
  setupSearch();
  $('searchBtn').click();
  type('ownership');
  $('searchResults').querySelector('.search-result-item').click();
  assert.equal($('searchOverlay').hasAttribute('hidden'), true);
  assert.match(window.location.hash, /^#\/day\/\d+$/);
});

test('search is skipped when the overlay is not on the page', async () => {
  const { setupSearch } = await import('../scripts/search.js');
  $('searchOverlay').remove();
  assert.doesNotThrow(setupSearch);
});
