// Schedule modal: pick a new start date for day 1 and re-stamp the whole syllabus.

import { SYLLABUS } from './data.js';
import { getStartDate, saveStartDate, clearStartDate } from './storage.js';
import { applyStartDate } from './scheduler.js';
import { nextWeekday, fmtDate, formatDate } from './dates.js';
import { showToast } from './ui.js';
import { updateProgressUI, updateStreakUI, updateTodayBadge } from './progress-ui.js';
import { updatePreview, copyCliCommand } from './schedule-preview.js';
import { handleHash } from './router.js';

const byId = (id) => document.getElementById(id);

/** Refreshes every view that shows dates after the schedule changed. */
function refreshAll() {
  byId('scheduleModal').setAttribute('hidden', '');
  updateProgressUI();
  updateStreakUI();
  updateTodayBadge();
  handleHash();
}

function applySchedule() {
  const value = byId('scheduleDate').value;
  if (!value) {
    showToast('⚠️ Please select a start date first.', 'error');
    return;
  }
  const base = nextWeekday(new Date(value + 'T00:00:00'));
  saveStartDate(formatDate(base));
  applyStartDate(formatDate(base));
  refreshAll();
  showToast(`📅 Schedule updated — Day 1 is now ${fmtDate(base)}`, 'success', 5000);
}

function resetSchedule() {
  clearStartDate();
  applyStartDate(null);
  refreshAll();
  showToast('🔄 Schedule reset to default start date.', 'info', 4000);
}

function openModal() {
  const input = byId('scheduleDate');
  input.value = getStartDate() || SYLLABUS[0].date;
  updatePreview(input.value);
  byId('scheduleModal').removeAttribute('hidden');
  input.focus();
}

export function setupScheduleModal() {
  const modal = byId('scheduleModal');
  const input = byId('scheduleDate');
  const close = () => modal.setAttribute('hidden', '');
  const on = (id, handler) => byId(id).addEventListener('click', handler);

  on('changeScheduleBtn', openModal);
  on('scheduleModalClose', close);
  on('scheduleCancel', close);
  on('scheduleApply', applySchedule);
  on('scheduleReset', resetSchedule);
  on('scheduleCliCopy', (e) => copyCliCommand(e.currentTarget, byId('scheduleCliCmd').textContent));
  modal.addEventListener('click', (e) => e.target === modal && close());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && close());
  ['input', 'change'].forEach((type) => input.addEventListener(type, () => updatePreview(input.value)));
}
