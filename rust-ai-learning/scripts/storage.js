// ═══════════════════════════════════════════════════════════════
// STORAGE — localStorage abstraction layer
// All app state persisted here
// ═══════════════════════════════════════════════════════════════

const PREFIX = 'rust_ai_90day_';

const KEYS = {
  COMPLETED:   PREFIX + 'completed',
  NOTES:       PREFIX + 'notes',
  QUIZ_SCORES: PREFIX + 'quiz_scores',
  BOOKMARKS:   PREFIX + 'bookmarks',
  STREAK:      PREFIX + 'streak',
  LAST_VISIT:  PREFIX + 'last_visit',
  THEME:       PREFIX + 'theme',
  ACTIVITY:    PREFIX + 'activity',
  OBJ_CHECKS:  PREFIX + 'obj_checks',
  START_DATE:  PREFIX + 'start_date',
};

function get(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function set(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch(e) { console.warn('localStorage write failed:', e); }
}

// ── Completion Tracking ──
export function getCompleted() {
  return get(KEYS.COMPLETED, []);
}

export function markComplete(dayNum) {
  const done = getCompleted();
  if (!done.includes(dayNum)) {
    done.push(dayNum);
    set(KEYS.COMPLETED, done);
    logActivity({ type: 'complete', day: dayNum, ts: Date.now() });
    updateStreak();
  }
}

export function markIncomplete(dayNum) {
  const done = getCompleted().filter(d => d !== dayNum);
  set(KEYS.COMPLETED, done);
}

export function isCompleted(dayNum) {
  return getCompleted().includes(dayNum);
}

export function getCompletionPct(totalDays = 60) {
  const done = getCompleted().length;
  return Math.round((done / totalDays) * 100);
}

// ── Notes ──
export function getNotes(dayNum = null) {
  const notes = get(KEYS.NOTES, {});
  return dayNum !== null ? (notes[dayNum] || '') : notes;
}

export function saveNote(dayNum, text) {
  const notes = get(KEYS.NOTES, {});
  notes[dayNum] = text;
  set(KEYS.NOTES, notes);
}

export function getGlobalNote() {
  return get(KEYS.NOTES + '_global', '');
}

export function saveGlobalNote(text) {
  set(KEYS.NOTES + '_global', text);
}

// ── Quiz Scores ──
export function getQuizScore(dayNum) {
  const scores = get(KEYS.QUIZ_SCORES, {});
  return scores[dayNum] || null;
}

export function saveQuizScore(dayNum, score, total) {
  const scores = get(KEYS.QUIZ_SCORES, {});
  scores[dayNum] = { score, total, pct: Math.round((score/total)*100), ts: Date.now() };
  set(KEYS.QUIZ_SCORES, scores);
}

export function getAllQuizScores() {
  return get(KEYS.QUIZ_SCORES, {});
}

// ── Objective Checks ──
export function getObjChecks(dayNum) {
  const checks = get(KEYS.OBJ_CHECKS, {});
  return checks[dayNum] || {};
}

export function setObjCheck(dayNum, objIndex, checked) {
  const checks = get(KEYS.OBJ_CHECKS, {});
  if (!checks[dayNum]) checks[dayNum] = {};
  checks[dayNum][objIndex] = checked;
  set(KEYS.OBJ_CHECKS, checks);
}

// ── Bookmarks ──
export function getBookmarks() {
  return get(KEYS.BOOKMARKS, []);
}

export function toggleBookmark(dayNum) {
  const bm = getBookmarks();
  const idx = bm.indexOf(dayNum);
  if (idx === -1) { bm.push(dayNum); } else { bm.splice(idx, 1); }
  set(KEYS.BOOKMARKS, bm);
  return bm.includes(dayNum) ? false : true; // returns new state
}

export function isBookmarked(dayNum) {
  return getBookmarks().includes(dayNum);
}

// ── Streak ──
export function getStreak() {
  return get(KEYS.STREAK, { current: 0, longest: 0, lastDate: null });
}

function updateStreak() {
  const streak = getStreak();
  const today = new Date().toDateString();
  if (streak.lastDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (streak.lastDate === yesterday) {
    streak.current += 1;
  } else if (streak.lastDate !== today) {
    streak.current = 1;
  }
  streak.longest = Math.max(streak.longest, streak.current);
  streak.lastDate = today;
  set(KEYS.STREAK, streak);
}

// ── Activity Log ──
function logActivity(entry) {
  const log = get(KEYS.ACTIVITY, []);
  log.unshift(entry);
  if (log.length > 50) log.pop(); // keep last 50
  set(KEYS.ACTIVITY, log);
}

export function getActivity() {
  return get(KEYS.ACTIVITY, []);
}

export function logPageVisit(dayNum) {
  logActivity({ type: 'visit', day: dayNum, ts: Date.now() });
  set(KEYS.LAST_VISIT, { day: dayNum, ts: Date.now() });
}

export function getLastVisit() {
  return get(KEYS.LAST_VISIT, null);
}

// ── Theme ──
export function getTheme() {
  return get(KEYS.THEME, 'dark');
}

export function saveTheme(theme) {
  set(KEYS.THEME, theme);
}

// ── Schedule Start Date ──
export function getStartDate() {
  return get(KEYS.START_DATE, null); // null = use default from syllabus.js
}

export function saveStartDate(dateStr) {
  set(KEYS.START_DATE, dateStr);
}

export function clearStartDate() {
  localStorage.removeItem(KEYS.START_DATE);
}

// ── Reset (for dev/testing) ──
export function resetAll() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
}
