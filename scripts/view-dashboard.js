// Dashboard view: technology grid, this week's calendar and recent activity.

import { TECH_CARDS } from './data.js';
import * as storage from './storage.js';
import { getThisWeekDays } from './scheduler.js';
import { isToday } from './dates.js';
import { showView, setActiveNav, setBreadcrumb } from './ui.js';
import { updateProgressUI } from './progress-ui.js';
import { renderActivityFeed } from './view-activity.js';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function renderTechGrid() {
  const grid = document.getElementById('techGrid');
  if (!grid) return;
  grid.innerHTML = TECH_CARDS.map(
    (card, i) => `
    <div class="tech-card anim-fade-up delay-${(i % 4) * 100}" style="--card-accent:${card.accent}"
         onclick="navigateToCategory('${card.pill}')">
      <span class="tech-icon">${card.icon}</span>
      <div class="tech-name">${card.name}</div>
      <div class="tech-desc">${card.desc}</div>
    </div>`,
  ).join('');
}

const emptyChip = (name) => `<div class="day-chip" style="opacity:0.4">
        <div class="chip-day">${name}</div>
        <div class="chip-num">—</div>
        <div class="chip-type" style="color:var(--txt-muted)">No lesson</div>
      </div>`;

function lessonChip(lesson) {
  const done = storage.isCompleted(lesson.day);
  const isProject = lesson.type === 'project';
  const badge = done
    ? '<span class="chip-badge done-badge">✓</span>'
    : isProject ? '<span class="chip-badge project-badge">P</span>' : '';
  const classes = [isToday(lesson.date) && 'today', done && 'completed', isProject && 'project'];
  return `<div class="day-chip ${classes.filter(Boolean).join(' ')}"
      onclick="window.location.hash='/day/${lesson.day}'">
      ${badge}
      <div class="chip-day">${lesson.weekday.slice(0, 3)}</div>
      <div class="chip-num">${lesson.day}</div>
      <div class="chip-type">${isProject ? '🏗️ Project' : '📖 Lesson'}</div>
    </div>`;
}

function renderWeekCalendar() {
  const container = document.getElementById('weekCalendar');
  if (!container) return;
  const days = getThisWeekDays();
  container.innerHTML = days.length
    ? WEEK_DAYS.map((name) => {
        const lesson = days.find((d) => d.weekday.startsWith(name));
        return lesson ? lessonChip(lesson) : emptyChip(name);
      }).join('')
    : '<p class="empty-state">No lessons this week. Check back Monday!</p>';
}

export function renderDashboard() {
  renderTechGrid();
  renderWeekCalendar();
  renderActivityFeed();
  updateProgressUI();
}

export function navigateToDashboard() {
  showView('dashboard');
  setActiveNav('navDashboard');
  setBreadcrumb('Dashboard');
  renderDashboard();
}
