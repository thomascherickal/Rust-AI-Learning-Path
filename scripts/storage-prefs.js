// Theme and schedule start-date preferences.

import { KEYS, get, set } from './store.js';

export const getTheme = () => get(KEYS.THEME, 'dark');
export const saveTheme = (theme) => set(KEYS.THEME, theme);

/** The saved start date, or null to use the default from data/syllabus.json. */
export const getStartDate = () => get(KEYS.START_DATE, null);
export const saveStartDate = (dateStr) => set(KEYS.START_DATE, dateStr);
export const clearStartDate = () => localStorage.removeItem(KEYS.START_DATE);
