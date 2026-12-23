// Phase view: a progress header and a card for each lesson day.

import { PHASES } from './data.js';
import * as storage from './storage.js';
import { getDaysForPhase } from './scheduler.js';
import { isToday, relativeDate, shortDate } from './dates.js';
import { showView, setActiveNav, setBreadcrumb, phaseNavId } from './ui.js';

function renderHeader(phase, days) {
  const header = document.getElementById('phaseHeader');
  if (!header) return;
  const completed = days.filter((d) => storage.isCompleted(d.day)).length;
  const pct = days.length ? Math.round((completed / days.length) * 100) : 0;
  header.innerHTML = `
    <div class="phase-progress-bar">
      <span class="phase-prog-label">${phase.icon} ${phase.title}</span>
      <div class="phase-prog-track"><div class="phase-prog-fill" style="width:${pct}%"></div></div>
      <span class="phase-prog-pct">${pct}%</span>
    </div>
    <h2 class="phase-title" style="background:${phase.gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
      ${phase.title}
    </h2>
    <p class="phase-description">${phase.description}</p>`;
}

function renderDayCard(day, i, phase) {
  const done = storage.isCompleted(day.day);
  const today = isToday(day.date);
  const isProject = day.type === 'project';
  const extra = day.topics.length > 4 ? `<span class="topic-tag">+${day.topics.length - 4}</span>` : '';
  return `
    <div class="day-card ${done ? 'completed' : ''} ${isProject ? 'project-day' : ''} anim-fade-up delay-${(i % 5) * 100}"
         style="--card-accent:${phase.gradient};cursor:pointer"
         onclick="window.location.hash='/day/${day.day}'" role="button" tabindex="0"
         aria-label="Day ${day.day}: ${day.title}">
      <div class="day-card-header">
        <span class="day-num">Day ${day.day} · ${day.weekday.slice(0, 3)} ${shortDate(day.date)}</span>
        <span class="day-type-badge ${day.type}">${isProject ? '🏗️ Project' : '📖 Lesson'}</span>
      </div>
      <div class="day-card-title">${day.title}</div>
      <div class="day-card-topics">
        ${day.topics.slice(0, 4).map((t) => `<span class="topic-tag">${t}</span>`).join('')}${extra}
      </div>
      <div class="day-card-footer">
        <span class="day-date ${today ? 'neon-rust' : ''}" style="${today ? 'color:var(--clr-rust-light)' : ''}">
          ${today ? '⚡ Today' : relativeDate(day.date)}
        </span>
        <span class="day-time">⏱ ${day.estimatedTime}</span>
        <span class="day-status">${done ? '✅' : today ? '🔥' : '○'}</span>
      </div>
    </div>`;
}

export function renderPhaseView(phaseNum) {
  const phase = PHASES[phaseNum];
  const days = getDaysForPhase(phaseNum);
  renderHeader(phase, days);
  const grid = document.getElementById('dayGrid');
  if (grid) grid.innerHTML = days.map((day, i) => renderDayCard(day, i, phase)).join('');
}

/** Shows a phase. Returns false (and shows nothing) for a phase that does not exist. */
export function navigateToPhase(phaseNum) {
  if (!PHASES[phaseNum]) return false;
  showView('phase');
  setActiveNav(phaseNavId(phaseNum));
  setBreadcrumb('Curriculum', `Phase ${phaseNum}`);
  renderPhaseView(phaseNum);
  return true;
}
