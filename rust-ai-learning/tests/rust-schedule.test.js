const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, window } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

const setup = async () => {
  (await import('../scripts/schedule-modal.js')).setupScheduleModal();
  return import('../scripts/data.js');
};
const input = (value) => {
  $('scheduleDate').value = value;
  $('scheduleDate').dispatchEvent(new window.Event('input'));
};

test('opening the modal shows the current start date and a preview', async () => {
  await setup();
  $('changeScheduleBtn').click();
  assert.equal($('scheduleModal').hasAttribute('hidden'), false);
  assert.equal($('scheduleDate').value, '2026-08-03');
  assert.match($('prevDay1').textContent, /Aug 3, 2026/);
  assert.equal($('prevDay30').textContent.length > 0 && $('prevDay150').textContent.length > 0, true);
  assert.equal($('scheduleCliCmd').textContent, 'python3 update_dates.py --start 2026-08-03');
  localStorage.setItem('rust_ai_90day_start_date', JSON.stringify('2026-09-07'));
  $('changeScheduleBtn').click();
  assert.equal($('scheduleDate').value, '2026-09-07');
});

test('the preview follows the date, skips weekends and hides when empty', async () => {
  await setup();
  input('2026-09-05');
  assert.equal($('scheduleCliCmd').textContent, 'python3 update_dates.py --start 2026-09-07');
  assert.equal($('schedulePreview').hasAttribute('hidden'), false);
  input('');
  assert.equal($('schedulePreview').hasAttribute('hidden'), true);
});

test('applying a date re-stamps the syllabus, saves it and closes the modal', async () => {
  const { SYLLABUS } = await setup();
  $('changeScheduleBtn').click();
  input('2026-09-05');
  $('scheduleApply').click();
  assert.equal(SYLLABUS[0].date, '2026-09-07');
  assert.equal(JSON.parse(localStorage.getItem('rust_ai_90day_start_date')), '2026-09-07');
  assert.equal($('scheduleModal').hasAttribute('hidden'), true);
  assert.match($('toastContainer').textContent, /Day 1 is now Mon, Sep 7, 2026/);
});

test('applying without a date warns and keeps the modal open', async () => {
  await setup();
  $('changeScheduleBtn').click();
  input('');
  $('scheduleApply').click();
  assert.match($('toastContainer').textContent, /select a start date/);
  assert.equal($('scheduleModal').hasAttribute('hidden'), false);
});

test('reset returns to the default start date', async () => {
  const { SYLLABUS } = await setup();
  localStorage.setItem('rust_ai_90day_start_date', JSON.stringify('2026-09-07'));
  (await import('../scripts/scheduler.js')).applyStartDate();
  $('scheduleReset').click();
  assert.equal(localStorage.getItem('rust_ai_90day_start_date'), null);
  assert.equal(SYLLABUS[0].date, '2026-08-03');
  assert.match($('toastContainer').textContent, /reset to default/);
});

test('the modal closes on Cancel, ×, Escape and a backdrop click only', async () => {
  await setup();
  const open = () => $('changeScheduleBtn').click();
  const closed = () => $('scheduleModal').hasAttribute('hidden');
  for (const id of ['scheduleCancel', 'scheduleModalClose']) {
    open();
    $(id).click();
    assert.equal(closed(), true, id);
  }
  open();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter' }));
  $('scheduleDate').click();
  assert.equal(closed(), false);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(closed(), true);
  open();
  $('scheduleModal').click();
  assert.equal(closed(), true);
});
