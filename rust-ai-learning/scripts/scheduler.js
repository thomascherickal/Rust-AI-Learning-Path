// Scheduler: maps calendar dates to curriculum days.

import { SYLLABUS, config } from './data.js';
import { getStartDate } from './storage.js';
import { WEEKDAYS, addDays, nextWeekday, formatDate } from './dates.js';

/** Stamps every SYLLABUS entry with a date and weekday, from a custom or saved start date. */
export function applyStartDate(customDateStr) {
  const raw = customDateStr || getStartDate();
  let current = nextWeekday(raw ? new Date(raw + 'T00:00:00') : new Date(config.startDate));
  for (const entry of SYLLABUS) {
    entry.date = formatDate(current);
    entry.weekday = WEEKDAYS[current.getDay()];
    current = nextWeekday(addDays(current, 1));
  }
}

const todayString = () => formatDate(new Date());

/** Today's lesson, or null on weekends and outside the course. */
export const getTodayLesson = () => SYLLABUS.find((d) => d.date === todayString()) || null;

/** Today's lesson, or the most recent past one (day 1 before the course starts). */
export function getCurrentDay() {
  const today = getTodayLesson();
  if (today) return today;
  const past = SYLLABUS.filter((d) => d.date < todayString());
  return past.length ? past[past.length - 1] : SYLLABUS[0];
}

export function getNextDay(dayNum) {
  const index = SYLLABUS.findIndex((d) => d.day === dayNum);
  return index === -1 ? null : SYLLABUS[index + 1] || null;
}

export function getPrevDay(dayNum) {
  const index = SYLLABUS.findIndex((d) => d.day === dayNum);
  return index > 0 ? SYLLABUS[index - 1] : null;
}

export const getDaysForPhase = (phase) => SYLLABUS.filter((d) => d.phase === phase);

/** Lessons dated Monday to Friday of the current calendar week. */
export function getThisWeekDays() {
  const today = addDays(new Date(), 0);
  const monday = addDays(today, today.getDay() === 0 ? -6 : 1 - today.getDay());
  const [from, to] = [formatDate(monday), formatDate(addDays(monday, 4))];
  return SYLLABUS.filter((d) => d.date >= from && d.date <= to);
}

/** Calls onNoon(todayLesson) at 12:00 on weekdays, checking now and every 30 seconds. */
export function setupNoonCheck(onNoon) {
  const check = () => {
    const now = new Date();
    const lesson = getTodayLesson();
    if (now.getHours() === 12 && now.getMinutes() === 0 && now.getDay() % 6 !== 0 && lesson) onNoon(lesson);
  };
  setInterval(check, 30000);
  check();
}
