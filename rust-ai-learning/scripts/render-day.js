// Renders a full lesson page into a container.

import { renderHeader, renderObjectives, renderTheory, renderAiCode, renderExercises } from './render-lesson.js';
import { renderResourcesSection, renderQuizSection, renderNotesSection, renderDayNav } from './render-lesson-extra.js';
import { renderProjectSpec } from './render-project.js';
import { initCopyButtons } from './ui-misc.js';

const COMING_SOON = `
  <div class="empty-state" style="padding:4rem;text-align:center">
    <div style="font-size:3rem;margin-bottom:1rem">🚧</div>
    <h3 style="color:var(--txt-primary);margin-bottom:0.5rem">Content Coming Soon</h3>
    <p style="color:var(--txt-muted)">This day's content is being prepared. Check back soon!</p>
  </div>`;

const CELEBRATE = (day) => `
  <div class="celebrate-banner anim-scale-in">
    <div style="font-size:var(--fs-xl);font-weight:800;color:var(--clr-green-light)">🎉 Day ${day} Completed!</div>
    <p style="font-size:var(--fs-sm);color:var(--txt-secondary);margin-top:0.5rem">You're on fire. Keep going!</p>
  </div>`;

/** Renders `content` (a day's lesson object) into `container`, using `storage` for saved progress. */
export function renderDayContent(content, container, storage) {
  if (!content) {
    container.innerHTML = COMING_SOON;
    return;
  }

  const { day } = content;
  const isComplete = storage.isCompleted(day);
  const parts = [
    isComplete && CELEBRATE(day),
    renderHeader(content, isComplete),
    content.objectives?.length && renderObjectives(content, storage.getObjChecks(day)),
    content.theory && renderTheory(content),
    content.project && renderProjectSpec(content.project),
    content.aiCode && renderAiCode(content.aiCode),
    content.exercises?.length && renderExercises(content.exercises),
    content.resources?.length && renderResourcesSection(content.resources),
    content.quiz?.length && renderQuizSection(content, storage.getQuizScore(day)),
    renderNotesSection(day, storage.getNotes(day)),
    renderDayNav(content),
  ];
  container.innerHTML = parts.filter(Boolean).join('\n');
  initCopyButtons();
}
