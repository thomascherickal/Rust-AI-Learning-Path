// localStorage helpers shared by the storage modules.

export const PREFIX = 'rust_ai_90day_';

export const KEYS = {
  COMPLETED: PREFIX + 'completed',
  NOTES: PREFIX + 'notes',
  QUIZ_SCORES: PREFIX + 'quiz_scores',
  STREAK: PREFIX + 'streak',
  LAST_VISIT: PREFIX + 'last_visit',
  THEME: PREFIX + 'theme',
  ACTIVITY: PREFIX + 'activity',
  OBJ_CHECKS: PREFIX + 'obj_checks',
  START_DATE: PREFIX + 'start_date',
};

/** Reads and parses a stored value; returns `fallback` when missing or unreadable. */
export function get(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** Stores a value as JSON; a failed write is logged and ignored. */
export function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('localStorage write failed:', error);
  }
}
