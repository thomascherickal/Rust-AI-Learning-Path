// ═══════════════════════════════════════════════════════════════
// SCHEDULER — Day calculation & daily digest logic
// Maps calendar dates to curriculum day numbers
// ═══════════════════════════════════════════════════════════════

import { SYLLABUS, START_DATE } from '../data/syllabus.js';
import { getStartDate } from './storage.js';

// ── Apply custom start date from localStorage (if set) ──
// Stamps every SYLLABUS entry with an updated .date and .weekday
export function applyStartDate(customDateStr) {
  const wdNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const raw = customDateStr || getStartDate();
  const base = raw ? new Date(raw + 'T00:00:00') : new Date(START_DATE);
  base.setHours(0, 0, 0, 0);

  let curr = new Date(base);
  // Skip to first weekday
  while (curr.getDay() === 0 || curr.getDay() === 6) curr.setDate(curr.getDate() + 1);

  for (let i = 0; i < SYLLABUS.length; i++) {
    const y = curr.getFullYear();
    const m = String(curr.getMonth() + 1).padStart(2, '0');
    const d = String(curr.getDate()).padStart(2, '0');
    SYLLABUS[i].date    = `${y}-${m}-${d}`;
    SYLLABUS[i].weekday = wdNames[curr.getDay()];
    curr.setDate(curr.getDate() + 1);
    while (curr.getDay() === 0 || curr.getDay() === 6) curr.setDate(curr.getDate() + 1);
  }
}

// Apply on module load (respects any override in localStorage)
applyStartDate();

// Returns today's curriculum day object (or null if weekend/before start/after end)
export function getTodayLesson() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = formatDate(today);
  return SYLLABUS.find(d => d.date === todayStr) || null;
}

// Returns curriculum day object by day number
export function getDayData(dayNum) {
  return SYLLABUS.find(d => d.day === dayNum) || null;
}

// Returns the "current" day — today if it's a lesson day, or the most recent past lesson day
export function getCurrentDay() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = formatDate(today);

  // Try today first
  const todayLesson = SYLLABUS.find(d => d.date === todayStr);
  if (todayLesson) return todayLesson;

  // Find the most recent past day
  const past = SYLLABUS.filter(d => new Date(d.date) < today);
  if (past.length === 0) return SYLLABUS[0]; // Before start — return day 1
  return past[past.length - 1];
}

// Returns the next lesson day after the given day number
export function getNextDay(dayNum) {
  const idx = SYLLABUS.findIndex(d => d.day === dayNum);
  if (idx === -1 || idx >= SYLLABUS.length - 1) return null;
  return SYLLABUS[idx + 1];
}

// Returns the previous lesson day before the given day number
export function getPrevDay(dayNum) {
  const idx = SYLLABUS.findIndex(d => d.day === dayNum);
  if (idx <= 0) return null;
  return SYLLABUS[idx - 1];
}

// Returns all days for a given phase (1, 2, or 3)
export function getDaysForPhase(phase) {
  return SYLLABUS.filter(d => d.phase === phase);
}

// Returns days for the calendar week containing today
export function getThisWeekDays() {
  const today = new Date();
  const monday = new Date(today);
  const dayOfWeek = today.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust to Monday
  monday.setDate(today.getDate() + diff);
  monday.setHours(0, 0, 0, 0);

  const friday = new Date(monday);
  friday.setDate(monday.getDate() + 4);

  return SYLLABUS.filter(d => {
    const dDate = new Date(d.date);
    dDate.setHours(0, 0, 0, 0);
    return dDate >= monday && dDate <= friday;
  });
}

// Is today a weekday?
export function isTodayWeekday() {
  const day = new Date().getDay();
  return day >= 1 && day <= 5;
}

// Format date to YYYY-MM-DD string
export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Human-readable date: "Monday, June 8, 2026"
export function humanDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

// Short date: "Jun 8"
export function shortDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// How many days until a given lesson date
export function daysUntil(dateStr) {
  const target = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target - today) / 86400000);
  return diff;
}

// Is a lesson date in the past?
export function isInPast(dateStr) {
  return daysUntil(dateStr) < 0;
}

// Is a lesson date today?
export function isToday(dateStr) {
  return daysUntil(dateStr) === 0;
}

// Returns a friendly relative date string
export function relativeDate(dateStr) {
  const d = daysUntil(dateStr);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  if (d < 0) return `${Math.abs(d)} days ago`;
  return `In ${d} days`;
}

// Setup noon notification check (runs every minute, fires toast at noon on weekdays)
export function setupNoonCheck(onNoon) {
  function check() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
    if (h === 12 && m === 0 && isWeekday) {
      const todayLesson = getTodayLesson();
      if (todayLesson) onNoon(todayLesson);
    }
  }
  // Check every 30 seconds
  setInterval(check, 30000);
  check(); // immediate check on load
}
