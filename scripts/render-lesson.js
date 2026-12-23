// Lesson page sections: header, objectives, theory, AI code lab and exercises.

import { section } from './render-section.js';

const DIFFICULTY_ICONS = { beginner: '🟢', intermediate: '🟡', advanced: '🟠', expert: '🔴' };
const LESSON_BADGE = 'background:rgba(0,212,255,0.1);color:var(--clr-cyan-light);border:1px solid rgba(0,212,255,0.2)';

const difficultyBadge = (level) => `<span class="difficulty ${level}">${DIFFICULTY_ICONS[level] || ''} ${level}</span>`;

const typeBadge = (type) =>
  type === 'project'
    ? '<span class="meta-badge type-badge">🏗️ Project Day</span>'
    : `<span class="meta-badge" style="${LESSON_BADGE}">📖 Lesson Day</span>`;

export function renderHeader(content, isComplete) {
  const pills = (content.techPills || []).map((p) => `<span class="pill ${p}">${p}</span>`).join('');
  return `
    <div class="day-content-header">
      <div style="flex:1">
        <div class="day-content-meta">
          <span class="meta-badge phase-badge">⚡ Phase ${content.phase}</span>
          <span class="meta-badge week-badge">📅 Week ${content.week}</span>
          <span class="meta-badge time-badge">⏱ ${content.estimatedTime}</span>
          ${typeBadge(content.type)}
        </div>
        <h1 class="day-content-title">${content.title}</h1>
        <div class="pill-group">${pills}${difficultyBadge(content.difficulty)}</div>
        <p style="font-size:var(--fs-sm);color:var(--txt-secondary);margin-top:1rem;max-width:60ch">${content.description}</p>
      </div>
      <div class="day-content-actions">
        <button class="mark-complete-btn ${isComplete ? 'done' : ''}" id="markCompleteBtn"
          data-day="${content.day}" onclick="window.__toggleComplete(${content.day})">
          ${isComplete ? '✅ Completed' : '○ Mark Complete'}
        </button>
      </div>
    </div>`;
}

export function renderObjectives(content, checks) {
  const items = content.objectives.map(
    (obj, i) => `
      <li class="objective-check">
        <input type="checkbox" class="obj-checkbox" id="obj-${i}" ${checks[i] ? 'checked' : ''}
          onchange="window.__setObjCheck(${content.day}, ${i}, this.checked)" />
        <label class="obj-label" for="obj-${i}">${obj}</label>
      </li>`,
  );
  return section('🎯', 'Learning Objectives', `<ul class="objectives-list">${items.join('')}</ul>`);
}

export const renderTheory = (content) =>
  section('📚', content.type === 'project' ? 'Project Guide' : 'Theory & Concepts', content.theory);

export const renderAiCode = (aiCode) =>
  section('🤖', 'AI Code Reading Lab', `
    <div class="ai-code-analysis">
      <div class="ai-code-header">
        <span class="ai-code-badge">🧠 AI-Generated Code</span>
        <span style="color:var(--txt-muted);font-size:var(--fs-xs)">Analyze, understand, and modify this code</span>
      </div>
      ${aiCode}
    </div>`);

const renderExercise = (ex, i) => `
  <div class="exercise-card">
    <div class="exercise-number">Exercise ${i + 1}</div>
    <div class="exercise-title">${ex.title}</div>
    <div class="exercise-desc">${ex.description}</div>
    ${ex.hint ? `<div class="info-box tip" style="margin-top:1rem">💡 <strong>Hint:</strong> ${ex.hint}</div>` : ''}
  </div>`;

export const renderExercises = (exercises) => section('💪', 'Hands-On Exercises', exercises.map(renderExercise).join(''));
