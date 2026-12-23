// Completion, streak and activity tracking.

import { KEYS, get, set } from './store.js';

export const getCompleted = () => get(KEYS.COMPLETED, []);
export const isCompleted = (dayNum) => getCompleted().includes(dayNum);
export const getActivity = () => get(KEYS.ACTIVITY, []);
export const getStreak = () => get(KEYS.STREAK, { current: 0, longest: 0, lastDate: null });
export const getLastVisit = () => get(KEYS.LAST_VISIT, null);

/** Keeps the 50 most recent activity entries, newest first. */
function logActivity(entry) {
  set(KEYS.ACTIVITY, [entry, ...getActivity()].slice(0, 50));
}

function updateStreak() {
  const streak = getStreak();
  const today = new Date().toDateString();
  if (streak.lastDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  streak.current = streak.lastDate === yesterday ? streak.current + 1 : 1;
  streak.longest = Math.max(streak.longest, streak.current);
  streak.lastDate = today;
  set(KEYS.STREAK, streak);
}

export function markComplete(dayNum) {
  const done = getCompleted();
  if (done.includes(dayNum)) return;
  set(KEYS.COMPLETED, [...done, dayNum]);
  logActivity({ type: 'complete', day: dayNum, ts: Date.now() });
  updateStreak();
}

export const markIncomplete = (dayNum) => set(KEYS.COMPLETED, getCompleted().filter((d) => d !== dayNum));

export function logPageVisit(dayNum) {
  logActivity({ type: 'visit', day: dayNum, ts: Date.now() });
  set(KEYS.LAST_VISIT, { day: dayNum, ts: Date.now() });
}
