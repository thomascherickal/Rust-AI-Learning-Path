// Day view: loads a lesson and renders it with previous/next links.

import { SYLLABUS } from './data.js';
import * as storage from './storage.js';
import { getNextDay, getPrevDay } from './scheduler.js';
import { loadDayContent } from './content-loader.js';
import { renderDayContent } from './render-day.js';
import { showToast, showView, setActiveNav, setBreadcrumb, scrollToTop, phaseNavId } from './ui.js';
import { updateProgressUI } from './progress-ui.js';
import { navigateToDashboard } from './view-dashboard.js';

const link = (day) => (day ? { day: day.day, shortTitle: day.shortTitle } : null);

export async function navigateToDay(dayNum) {
  showView('day');
  scrollToTop();

  const dayMeta = SYLLABUS.find((d) => d.day === dayNum);
  if (!dayMeta) {
    showToast(`Day ${dayNum} not found`, 'error');
    navigateToDashboard();
    return;
  }

  setActiveNav(phaseNavId(dayMeta.phase));
  setBreadcrumb(`Phase ${dayMeta.phase}`, `Day ${dayNum}`, dayMeta.shortTitle);
  storage.logPageVisit(dayNum);

  const content = await loadDayContent(dayNum);
  if (content) Object.assign(content, { prevDay: link(getPrevDay(dayNum)), nextDay: link(getNextDay(dayNum)) });

  const area = document.getElementById('dayContentArea');
  if (area) renderDayContent(content, area, storage);
  updateProgressUI();
}
