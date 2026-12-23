// Sidebar and header progress indicators.

import { SYLLABUS } from './data.js';
import * as storage from './storage.js';
import { getTodayLesson, getCurrentDay } from './scheduler.js';

const setText = (id, text) => {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
};

export function updateProgressUI() {
  const count = storage.getCompleted().length;
  const pct = Math.round((count / SYLLABUS.length) * 100);
  const fill = document.getElementById('progressFill');
  if (fill) fill.style.width = `${pct}%`;
  setText('progressPct', `${pct}%`);
  setText('completedCount', count);
  setText('totalDays', SYLLABUS.length);
}

export const updateStreakUI = () => setText('streakCount', storage.getStreak().current || 0);

export function updateTodayBadge() {
  const today = getTodayLesson() || getCurrentDay();
  if (today && document.getElementById('todayTitle')) setText('todayTitle', `Day ${today.day}: ${today.shortTitle}`);
}
