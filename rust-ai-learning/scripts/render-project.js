// Project specification markup for project days.

const STEP_STYLE = 'display:flex;gap:1rem;margin-bottom:1rem;padding:0.75rem;background:rgba(255,255,255,0.03);border-radius:8px;border:1px solid rgba(255,255,255,0.05)';
const BADGE_STYLE = 'width:28px;height:28px;border-radius:50%;background:rgba(245,158,11,0.2);color:var(--clr-gold-light);display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;flex-shrink:0';
const STEPS_TITLE = 'color:var(--clr-gold-light);margin-bottom:1rem;text-transform:uppercase;font-size:var(--fs-xs);letter-spacing:0.06em';

const list = (items) => (items || []).map((item) => `<li>${item}</li>`).join('');

const renderStep = (step, i) => `
  <div style="${STEP_STYLE}">
    <div style="${BADGE_STYLE}">${i + 1}</div>
    <div style="font-size:var(--fs-sm);color:var(--txt-secondary)">${step}</div>
  </div>`;

const renderSteps = (steps) => `
  <div style="margin-top:1.5rem">
    <h4 style="${STEPS_TITLE}">Step-by-Step Guide</h4>
    ${steps.map(renderStep).join('')}
  </div>`;

export function renderProjectSpec(project) {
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
        <div class="project-requirements"><h4>Requirements</h4><ul>${list(project.requirements)}</ul></div>
        <div class="project-deliverables"><h4>Deliverables</h4><ul>${list(project.deliverables)}</ul></div>
      </div>
      ${project.steps ? renderSteps(project.steps) : ''}
    </div>`;
}
