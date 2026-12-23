const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, makeFetch } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

test('resources view reports a failed load and shows nothing', async () => {
  const { renderResources } = await import('../scripts/view-resources.js');
  const saved = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  try {
    await renderResources();
  } finally {
    globalThis.fetch = saved;
  }
  assert.match($('toastContainer').textContent, /Could not load the resource library/);
  assert.equal($('resourcesContainer').children.length, 0);
});

test('notes view lists day notes in order, escapes them and links to lessons', async () => {
  const storage = await import('../scripts/storage.js');
  const { navigateToNotes } = await import('../scripts/view-notes.js');
  navigateToNotes();
  assert.match($('notesContainer').textContent, /No day notes yet/);
  storage.saveNote(12, '<b>twelve</b>');
  storage.saveNote(2, 'two');
  storage.saveNote(5, '   ');
  storage.saveNote(999, 'unknown day');
  storage.saveGlobalNote('general');
  navigateToNotes();
  const titles = [...$('notesContainer').querySelectorAll('.content-section-title')].map((t) => t.textContent);
  assert.deepEqual(titles.slice(1).map((t) => t.split(':')[0]), ['Day 2', 'Day 12', 'Day 999']);
  assert.match($('notesContainer').innerHTML, /&lt;b&gt;twelve/);
  assert.equal($('notesContainer').querySelector('textarea').value, 'general');
  $('notesContainer').remove();
  assert.doesNotThrow(() => navigateToNotes());
});

test('resources view loads the library once and reuses it', async () => {
  const { navigateToResources, renderResources } = await import('../scripts/view-resources.js');
  await navigateToResources();
  assert.equal($('resourcesContainer').querySelectorAll('.resource-category').length, 16);
  assert.equal($('resourcesContainer').querySelectorAll('.resource-link').length, 125);
  const saved = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  try {
    await renderResources();
    assert.equal($('resourcesContainer').querySelectorAll('.resource-category').length, 16, 'cached copy is reused');
  } finally {
    globalThis.fetch = saved;
  }
  $('resourcesContainer').remove();
  await assert.doesNotReject(renderResources());
});
