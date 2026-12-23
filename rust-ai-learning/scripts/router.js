// Hash router and sidebar / dashboard navigation buttons.

import { getTodayLesson, getCurrentDay } from './scheduler.js';
import { navigateToDashboard } from './view-dashboard.js';
import { navigateToPhase } from './view-phase.js';
import { navigateToDay } from './view-day.js';
import { navigateToResources } from './view-resources.js';
import { navigateToNotes } from './view-notes.js';

const PHASE_COUNT = 12;

const ROUTES = {
  phase: (arg) => (arg ? navigateToPhase(parseInt(arg)) : false),
  day: (arg) => (arg ? navigateToDay(parseInt(arg)) : false),
  resources: () => navigateToResources(),
  notes: () => navigateToNotes(),
};

/** Shows the view for the current location hash. Unknown routes show the dashboard. */
export function handleHash() {
  const [route, arg] = (window.location.hash.replace('#', '') || '/dashboard').split('/').filter(Boolean);
  if (!(Object.hasOwn(ROUTES, route) && ROUTES[route](arg))) navigateToDashboard();
}

const goTo = (hash) => () => (window.location.hash = hash);

function goToToday() {
  const today = getTodayLesson() || getCurrentDay();
  if (today) window.location.hash = `/day/${today.day}`;
}

export function setupNavigation() {
  const wire = (id, handler) => document.getElementById(id)?.addEventListener('click', handler);
  wire('navDashboard', goTo('/dashboard'));
  for (let phase = 1; phase <= PHASE_COUNT; phase++) wire(`navPhase${phase}`, goTo(`/phase/${phase}`));
  wire('navResources', goTo('/resources'));
  wire('navNotes', goTo('/notes'));
  wire('startTodayBtn', goToToday);
  wire('goTodayBtn', goToToday);
  wire('viewSyllabusBtn', goTo('/phase/1'));
}

/** Opens the phase that teaches a technology pill (used by the dashboard cards). */
export function navigateToCategory(pill) {
  const phases = {
    rust: 1, python: 1, docker: 1, fastapi: 1, polars: 1, pytorch: 2, huggingface: 2, candle: 2, burn: 2,
    ai: 3, gcp: 3, algorithms: 4, devops: 4, dataops: 4, gitops: 4, security: 4, patterns: 4,
    llm: 5, slm: 6, 'local-llm': 7, career: 8, golang: 11,
  };
  window.location.hash = `/phase/${phases[pill] || 1}`;
}
