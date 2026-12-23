// Content loader: fetches a day's lesson JSON on demand and caches it for the session.

import { SYLLABUS, fetchJson } from './data.js';

const cache = new Map();

/** Loads content/day-NN.json for a day number. Resolves to null when it cannot be loaded. */
export async function loadDayContent(dayNum) {
  const key = String(dayNum).padStart(2, '0');
  if (cache.has(key)) return cache.get(key);

  try {
    const content = await fetchJson(`content/day-${key}.json`);
    // The syllabus owns the schedule: it overrides the stored date and weekday.
    const syllabusDay = SYLLABUS.find((d) => d.day === dayNum);
    if (syllabusDay) Object.assign(content, { date: syllabusDay.date, weekday: syllabusDay.weekday });
    cache.set(key, content);
    return content;
  } catch (err) {
    console.warn(`Content for day ${dayNum} not yet available:`, err.message);
    return null;
  }
}
