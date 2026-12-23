// App entry point: loads the curriculum, wires the UI and starts the router.

import { loadData } from './data.js';
import * as storage from './storage.js';
import { applyStartDate, setupNoonCheck } from './scheduler.js';
import { showToast, initMobileSidebar, initThemeToggle } from './ui.js';
import { handleHash, setupNavigation, navigateToCategory } from './router.js';
import { navigateToDay } from './view-day.js';
import { toggleComplete, handleQuizAnswer } from './actions.js';
import { setupSearch } from './search.js';
import { setupScheduleModal } from './schedule-modal.js';
import { updateProgressUI, updateStreakUI, updateTodayBadge } from './progress-ui.js';

const WELCOME = '🐹 Welcome to your 150-Day Rust + AI + Go journey! Learn any stage at any time!';

/** Globals used by inline handlers in the page and in lesson markup. */
function registerGlobals() {
  Object.assign(window, {
    storage,
    navigateToCategory,
    __toggleComplete: toggleComplete,
    __setObjCheck: storage.setObjCheck,
    __saveNote: storage.saveNote,
    __navToDay: navigateToDay,
    __answerQuiz: handleQuizAnswer,
  });
}

export async function init() {
  initThemeToggle(storage.getTheme, storage.saveTheme);
  initMobileSidebar();
  try {
    await loadData();
  } catch (err) {
    console.error('Could not load the curriculum:', err);
    showToast('Could not load the curriculum. Check your connection and reload.', 'error', 10000);
    return;
  }
  applyStartDate();
  registerGlobals();
  setupScheduleModal();
  setupNavigation();
  setupSearch();
  setupNoonCheck((lesson) => showToast(`📚 Noon Digest: Today's lesson — "${lesson.title}"`, 'info', 8000));

  handleHash();
  window.addEventListener('hashchange', handleHash);
  updateProgressUI();
  updateStreakUI();
  updateTodayBadge();

  if (!storage.getLastVisit()) setTimeout(() => showToast(WELCOME, 'success', 6000), 500);
}

document.addEventListener('DOMContentLoaded', init);
