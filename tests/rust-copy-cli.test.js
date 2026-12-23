const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, window } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(() => boot(['Date', 'setTimeout']));
afterEach(() => mock.timers.reset());

const clipboard = (writeText) =>
  Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText } });

test('copyCliCommand copies with the clipboard API and resets the label', async () => {
  const { copyCliCommand } = await import('../scripts/schedule-preview.js');
  const written = [];
  clipboard(async (text) => written.push(text));
  await copyCliCommand($('scheduleCliCopy'), 'python3 update_dates.py');
  assert.deepEqual(written, ['python3 update_dates.py']);
  assert.equal($('scheduleCliCopy').textContent, '✅ Copied!');
  mock.timers.tick(2000);
  assert.equal($('scheduleCliCopy').textContent, '📋 Copy');
});

test('copyCliCommand falls back to execCommand when the clipboard is unavailable', async () => {
  const { copyCliCommand } = await import('../scripts/schedule-preview.js');
  clipboard(async () => { throw new Error('denied'); });
  const commands = [];
  document.execCommand = (name) => commands.push(name);
  await copyCliCommand($('scheduleCliCopy'), 'cmd');
  assert.deepEqual(commands, ['copy']);
  assert.equal(document.querySelector('body > textarea'), null);
  assert.equal($('scheduleCliCopy').textContent, '✅ Copied!');
});

test('the Copy button copies the command shown in the modal', async () => {
  (await import('../scripts/schedule-modal.js')).setupScheduleModal();
  const written = [];
  clipboard(async (text) => written.push(text));
  $('scheduleCliCopy').click();
  await Promise.resolve();
  assert.deepEqual(written, ['python3 update_dates.py --start YYYY-MM-DD']);
});
