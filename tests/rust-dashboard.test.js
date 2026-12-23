const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $ } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

test('dashboard shows tech cards, the week and an empty activity feed', async () => {
  const { navigateToDashboard } = await import('../scripts/view-dashboard.js');
  navigateToDashboard();
  assert.equal($('techGrid').querySelectorAll('.tech-card').length, 23);
  const chips = $('weekCalendar').querySelectorAll('.day-chip');
  assert.equal(chips.length, 5);
  assert.equal(chips[2].classList.contains('today'), true);
  assert.equal(chips[0].classList.contains('project'), true);
  assert.match($('activityFeed').textContent, /No activity yet/);
  assert.equal($('view-dashboard').hasAttribute('hidden'), false);
  assert.equal($('breadcrumb').textContent.trim(), 'Dashboard');
});

test('completed days get a tick; missing weekdays show "No lesson"', async () => {
  const storage = await import('../scripts/storage.js');
  const { renderDashboard } = await import('../scripts/view-dashboard.js');
  const { SYLLABUS } = await import('../scripts/data.js');
  storage.markComplete(2);
  SYLLABUS[1].type = 'lesson';
  SYLLABUS[2].type = 'lesson';
  SYLLABUS.find((d) => d.day === 4).weekday = 'Sunday';
  renderDashboard();
  assert.equal($('weekCalendar').querySelectorAll('.done-badge').length, 1);
  assert.equal($('weekCalendar').querySelectorAll('.project-badge').length, 1);
  assert.equal($('weekCalendar').querySelectorAll('.day-chip[style]').length, 1);
  assert.match($('weekCalendar').textContent, /No lesson/);
  assert.match($('activityFeed').textContent, /Completed Day 2/);
  assert.equal($('completedCount').textContent, '1');
});

test('a week without lessons shows an encouraging message', async () => {
  const { SYLLABUS } = await import('../scripts/data.js');
  const { renderDashboard } = await import('../scripts/view-dashboard.js');
  const saved = SYLLABUS.map((d) => d.date);
  SYLLABUS.forEach((d) => { d.date = '2030-01-01'; });
  renderDashboard();
  assert.match($('weekCalendar').textContent, /No lessons this week/);
  SYLLABUS.forEach((d, i) => { d.date = saved[i]; });
});

test('dashboard renders without its containers', async () => {
  const { renderDashboard } = await import('../scripts/view-dashboard.js');
  ['techGrid', 'weekCalendar', 'activityFeed'].forEach((id) => $(id).remove());
  assert.doesNotThrow(renderDashboard);
});

test('activity feed titles each kind of entry and formats ages', async () => {
  const { renderActivityFeed, formatTimeAgo } = await import('../scripts/view-activity.js');
  const now = Date.now();
  localStorage.setItem('rust_ai_90day_activity', JSON.stringify([
    { type: 'visit', day: 2, ts: now - 5 * 60000 }, { type: 'quiz', day: 3, ts: now - 3 * 3600000 },
    { type: 'complete', day: 999, ts: now - 2 * 86400000 }, { type: 'other', day: 1, ts: now },
  ]));
  renderActivityFeed();
  const titles = [...$('activityFeed').querySelectorAll('.activity-title')].map((t) => t.textContent);
  assert.match(titles[0], /^Visited Day 2: /);
  assert.equal(titles[1], 'Took quiz for Day 3');
  assert.equal(titles[2], 'Completed Day 999: ');
  assert.deepEqual([...$('activityFeed').querySelectorAll('.activity-time')].map((t) => t.textContent), ['5m ago', '3h ago', '2d ago', 'Just now']);
  assert.match($('activityFeed').textContent, /📖/);
  assert.equal(formatTimeAgo(now), 'Just now');
  $('activityFeed').remove();
  assert.doesNotThrow(renderActivityFeed);
});
