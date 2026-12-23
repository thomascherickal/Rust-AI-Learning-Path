// Notes, quiz scores and learning-objective checkboxes.

import { KEYS, get, set } from './store.js';

const GLOBAL_NOTE = KEYS.NOTES + '_global';

/** One day's note ('' when none), or every note keyed by day when no day is given. */
export function getNotes(dayNum = null) {
  const notes = get(KEYS.NOTES, {});
  return dayNum !== null ? notes[dayNum] || '' : notes;
}

export const saveNote = (dayNum, text) => set(KEYS.NOTES, { ...getNotes(), [dayNum]: text });
export const getGlobalNote = () => get(GLOBAL_NOTE, '');
export const saveGlobalNote = (text) => set(GLOBAL_NOTE, text);

export const getQuizScore = (dayNum) => get(KEYS.QUIZ_SCORES, {})[dayNum] || null;

export function saveQuizScore(dayNum, score, total) {
  const pct = Math.round((score / total) * 100);
  set(KEYS.QUIZ_SCORES, { ...get(KEYS.QUIZ_SCORES, {}), [dayNum]: { score, total, pct, ts: Date.now() } });
}

export const getObjChecks = (dayNum) => get(KEYS.OBJ_CHECKS, {})[dayNum] || {};

export function setObjCheck(dayNum, objIndex, checked) {
  const checks = get(KEYS.OBJ_CHECKS, {});
  set(KEYS.OBJ_CHECKS, { ...checks, [dayNum]: { ...checks[dayNum], [objIndex]: checked } });
}
