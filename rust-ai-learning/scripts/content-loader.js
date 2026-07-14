// ═══════════════════════════════════════════════════════════════
// CONTENT LOADER — Dynamic import of day content modules
// ═══════════════════════════════════════════════════════════════

import { SYLLABUS } from '../data/syllabus.js';

// Cache loaded modules to avoid re-fetching
const cache = new Map();

/**
 * Load a day's content module by day number.
 * Returns the default export (content object) or null on failure.
 */
export async function loadDayContent(dayNum) {
  const num = String(dayNum).padStart(2, '0');
  const key = `day-${num}`;

  if (cache.has(key)) return cache.get(key);

  try {
    const module = await import(`../content/day-${num}.js`);
    const content = module.default;

    // Override date and weekday dynamically to match syllabus schedule
    const syllabusDay = SYLLABUS.find(d => d.day === dayNum);
    if (syllabusDay) {
      content.date = syllabusDay.date;
      content.weekday = syllabusDay.weekday;
    }

    cache.set(key, content);
    return content;
  } catch (err) {
    console.warn(`Content for day ${dayNum} not yet available:`, err.message);
    return null;
  }
}

/**
 * Render the full day content into the given container.
 * content: the loaded content object from day-XX.js
 * storage: storage module reference
 */
export function renderDayContent(content, container, storage) {
  if (!content) {
    container.innerHTML = `
      <div class="empty-state" style="padding:4rem;text-align:center">
        <div style="font-size:3rem;margin-bottom:1rem">🚧</div>
        <h3 style="color:var(--txt-primary);margin-bottom:0.5rem">Content Coming Soon</h3>
        <p style="color:var(--txt-muted)">This day's content is being prepared. Check back soon!</p>
      </div>`;
    return;
  }

  const isComplete = storage.isCompleted(content.day);
  const objChecks = storage.getObjChecks(content.day);
  const note = storage.getNotes(content.day);
  const quizScore = storage.getQuizScore(content.day);

  container.innerHTML = `
    ${isComplete ? `<div class="celebrate-banner anim-scale-in">
      <div style="font-size:var(--fs-xl);font-weight:800;color:var(--clr-green-light)">🎉 Day ${content.day} Completed!</div>
      <p style="font-size:var(--fs-sm);color:var(--txt-secondary);margin-top:0.5rem">You're on fire. Keep going!</p>
    </div>` : ''}

    <!-- Day Header -->
    <div class="day-content-header">
      <div style="flex:1">
        <div class="day-content-meta">
          <span class="meta-badge phase-badge">⚡ Phase ${content.phase}</span>
          <span class="meta-badge week-badge">📅 Week ${content.week}</span>
          <span class="meta-badge time-badge">⏱ ${content.estimatedTime}</span>
          ${content.type === 'project'
            ? '<span class="meta-badge type-badge">🏗️ Project Day</span>'
            : '<span class="meta-badge" style="background:rgba(0,212,255,0.1);color:var(--clr-cyan-light);border:1px solid rgba(0,212,255,0.2)">📖 Lesson Day</span>'}
        </div>
        <h1 class="day-content-title">${content.title}</h1>
        <div class="pill-group">
          ${(content.techPills || []).map(p => `<span class="pill ${p}">${p}</span>`).join('')}
          ${renderDifficultyBadge(content.difficulty)}
        </div>
        <p style="font-size:var(--fs-sm);color:var(--txt-secondary);margin-top:1rem;max-width:60ch">${content.description}</p>
      </div>
      <div class="day-content-actions">
        <button class="mark-complete-btn ${isComplete ? 'done' : ''}"
          id="markCompleteBtn"
          data-day="${content.day}"
          onclick="window.__toggleComplete(${content.day})">
          ${isComplete ? '✅ Completed' : '○ Mark Complete'}
        </button>
      </div>
    </div>

    <!-- Learning Objectives -->
    ${content.objectives?.length ? `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">🎯</span>
        <span class="content-section-title">Learning Objectives</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">
        <ul class="objectives-list">
          ${content.objectives.map((obj, i) => `
            <li class="objective-check">
              <input type="checkbox" class="obj-checkbox" id="obj-${i}"
                ${objChecks[i] ? 'checked' : ''}
                onchange="window.__setObjCheck(${content.day}, ${i}, this.checked)" />
              <label class="obj-label" for="obj-${i}">${obj}</label>
            </li>`).join('')}
        </ul>
      </div>
    </div>` : ''}

    <!-- Main Theory Content -->
    ${content.theory ? `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">📚</span>
        <span class="content-section-title">${content.type === 'project' ? 'Project Guide' : 'Theory & Concepts'}</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">${content.theory}</div>
    </div>` : ''}

    <!-- Project Spec (for project days) -->
    ${content.project ? renderProjectSpec(content.project) : ''}

    <!-- AI Code Analysis Lab -->
    ${content.aiCode ? `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">🤖</span>
        <span class="content-section-title">AI Code Reading Lab</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">
        <div class="ai-code-analysis">
          <div class="ai-code-header">
            <span class="ai-code-badge">🧠 AI-Generated Code</span>
            <span style="color:var(--txt-muted);font-size:var(--fs-xs)">Analyze, understand, and modify this code</span>
          </div>
          ${content.aiCode}
        </div>
      </div>
    </div>` : ''}

    <!-- Exercises -->
    ${content.exercises?.length ? `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">💪</span>
        <span class="content-section-title">Hands-On Exercises</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">
        ${content.exercises.map((ex, i) => `
          <div class="exercise-card">
            <div class="exercise-number">Exercise ${i + 1}</div>
            <div class="exercise-title">${ex.title}</div>
            <div class="exercise-desc">${ex.description}</div>
            ${ex.hint ? `<div class="info-box tip" style="margin-top:1rem">💡 <strong>Hint:</strong> ${ex.hint}</div>` : ''}
          </div>`).join('')}
      </div>
    </div>` : ''}

    <!-- Resources -->
    ${content.resources?.length ? `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">🔗</span>
        <span class="content-section-title">Resources & References</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">
        <div class="resource-grid">
          ${content.resources.map(r => `
            <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="resource-link">
              <span class="resource-type ${r.type || 'article'}">${r.type || 'link'}</span>
              <span>${r.title}</span>
              <span style="margin-left:auto;color:var(--txt-muted);font-size:0.7rem">↗</span>
            </a>`).join('')}
        </div>
      </div>
    </div>` : ''}

    <!-- Quiz -->
    ${content.quiz?.length ? `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">🧩</span>
        <span class="content-section-title">Knowledge Check Quiz
          ${quizScore ? `<span style="font-size:var(--fs-xs);color:var(--clr-green-light);margin-left:0.5rem">(Last score: ${quizScore.pct}%)</span>` : ''}
        </span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">
        <div id="quizContainer-${content.day}">
          ${renderQuiz(content.quiz, content.day)}
        </div>
      </div>
    </div>` : ''}

    <!-- Notes -->
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">📝</span>
        <span class="content-section-title">My Notes for Day ${content.day}</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">
        <textarea class="notes-textarea"
          placeholder="Write your notes, insights, and questions here..."
          rows="8"
          id="dayNoteTextarea"
          onchange="window.__saveNote(${content.day}, this.value)">${note}</textarea>
        <p style="font-size:var(--fs-xs);color:var(--txt-muted);margin-top:0.5rem">Auto-saved locally in your browser.</p>
      </div>
    </div>

    <!-- Day Navigation -->
    <div class="day-nav">
      ${content.prevDay ? `
        <button class="day-nav-btn" onclick="window.__navToDay(${content.prevDay.day})">
          ← Day ${content.prevDay.day}: ${content.prevDay.shortTitle}
        </button>` : '<div></div>'}
      <div style="text-align:center">
        <div style="font-size:var(--fs-xs);color:var(--txt-muted)">Day ${content.day} of 150</div>
      </div>
      ${content.nextDay ? `
        <button class="day-nav-btn" onclick="window.__navToDay(${content.nextDay.day})">
          Day ${content.nextDay.day}: ${content.nextDay.shortTitle} →
        </button>` : '<div></div>'}
    </div>
  `;

  // Init copy buttons on code blocks
  import('./ui.js').then(({ initCopyButtons }) => initCopyButtons());
}

function renderDifficultyBadge(level) {
  const map = { beginner: '🟢', intermediate: '🟡', advanced: '🟠', expert: '🔴' };
  return `<span class="difficulty ${level}">${map[level] || ''} ${level}</span>`;
}

function renderProjectSpec(project) {
  if (!project) return '';
  return `
    <div class="project-spec anim-fade-up">
      <div class="project-spec-header">
        <span class="project-spec-icon">${project.icon || '🏗️'}</span>
        <div>
          <div class="project-num">Project ${project.num}</div>
          <div class="project-spec-title">${project.title}</div>
        </div>
      </div>
      <div class="project-spec-body">
        <div class="project-requirements">
          <h4>Requirements</h4>
          <ul>${(project.requirements || []).map(r => `<li>${r}</li>`).join('')}</ul>
        </div>
        <div class="project-deliverables">
          <h4>Deliverables</h4>
          <ul>${(project.deliverables || []).map(d => `<li>${d}</li>`).join('')}</ul>
        </div>
      </div>
      ${project.steps ? `
        <div style="margin-top:1.5rem">
          <h4 style="color:var(--clr-gold-light);margin-bottom:1rem;text-transform:uppercase;font-size:var(--fs-xs);letter-spacing:0.06em">Step-by-Step Guide</h4>
          ${project.steps.map((step, i) => `
            <div style="display:flex;gap:1rem;margin-bottom:1rem;padding:0.75rem;background:rgba(255,255,255,0.03);border-radius:8px;border:1px solid rgba(255,255,255,0.05)">
              <div style="width:28px;height:28px;border-radius:50%;background:rgba(245,158,11,0.2);color:var(--clr-gold-light);display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;flex-shrink:0">${i+1}</div>
              <div style="font-size:var(--fs-sm);color:var(--txt-secondary)">${step}</div>
            </div>`).join('')}
        </div>` : ''}
    </div>`;
}

function renderQuiz(questions, dayNum) {
  return questions.map((q, qi) => `
    <div class="quiz-question" id="qq-${dayNum}-${qi}">
      <div class="quiz-q-text">${qi + 1}. ${q.question}</div>
      <div class="quiz-options">
        ${q.options.map((opt, oi) => `
          <button class="quiz-option"
            data-qi="${qi}" data-oi="${oi}" data-correct="${q.answer}"
            data-day="${dayNum}"
            onclick="window.__answerQuiz(this, ${JSON.stringify(q.answer)}, ${oi}, '${dayNum}-${qi}')">
            ${String.fromCharCode(65 + oi)}. ${opt}
          </button>`).join('')}
      </div>
      ${q.explanation ? `
        <div class="quiz-explanation" id="qe-${dayNum}-${qi}">
          💡 ${q.explanation}
        </div>` : ''}
    </div>`).join('');
}
