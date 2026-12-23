// Shared curriculum data. The arrays and objects are filled in place by
// loadData(), so every module that imports them sees the loaded values.

export const SYLLABUS = [];
export const PHASES = {};
export const TECH_CARDS = [];
export const config = { startDate: null };

/** Fetches a JSON file and returns it parsed. Throws when the response is not ok. */
export async function fetchJson(url, fetchFn = fetch) {
  const response = await fetchFn(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

/** Loads data/syllabus.json into the shared SYLLABUS, PHASES and TECH_CARDS. */
export async function loadData(fetchFn = fetch) {
  const data = await fetchJson('data/syllabus.json', fetchFn);
  SYLLABUS.splice(0, SYLLABUS.length, ...data.syllabus);
  TECH_CARDS.splice(0, TECH_CARDS.length, ...data.techCards);
  Object.assign(PHASES, data.phases);
  config.startDate = data.startDate;
}
