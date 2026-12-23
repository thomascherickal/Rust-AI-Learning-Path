// Navigation helpers: HTML escaping, breadcrumb, view switching, active nav button.

export function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function setBreadcrumb(...parts) {
  const el = document.getElementById('breadcrumb');
  if (!el) return;
  const last = parts.length - 1;
  el.innerHTML = parts
    .map((part, i) =>
      i < last
        ? `<span>${escHtml(part)}</span><span class="breadcrumb-sep" aria-hidden="true"> › </span>`
        : `<span style="color:var(--txt-primary);font-weight:600">${escHtml(part)}</span>`,
    )
    .join('');
}

/** Shows `view-<viewId>` and hides the other views. */
export function showView(viewId) {
  document.querySelectorAll('.view').forEach((view) => {
    const active = view.id === 'view-' + viewId;
    view.toggleAttribute('hidden', !active);
    view.classList.toggle('active', active);
  });
}

export function setActiveNav(id) {
  document.querySelectorAll('.phase-btn').forEach((btn) => btn.classList.toggle('active', btn.id === id));
}

/** Sidebar button id for a phase number (1-12); anything else falls back to phase 1. */
export const phaseNavId = (phase) => (phase >= 1 && phase <= 12 ? `navPhase${phase}` : 'navPhase1');
