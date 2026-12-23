// Search overlay: Ctrl/Cmd+K opens it and filters the syllabus as you type.

import { SYLLABUS } from './data.js';

const matches = (day, query) =>
  [day.title, day.shortTitle, day.description, ...day.topics].some((text) => text.toLowerCase().includes(query));

const resultItem = (day) => `
  <div class="search-result-item" onclick="document.getElementById('searchOverlay').setAttribute('hidden','');window.location.hash='/day/${day.day}'">
    <span class="result-day">Day ${day.day}</span>
    <span class="result-title">${day.title}
      ${day.type === 'project' ? '<span style="color:var(--clr-gold-light);font-size:0.7rem;margin-left:0.5rem">PROJECT</span>' : ''}
    </span>
  </div>`;

export function renderResults(query, results) {
  if (!query) {
    results.innerHTML = '';
    return;
  }
  const found = SYLLABUS.filter((day) => matches(day, query)).slice(0, 12);
  results.innerHTML = found.length
    ? found.map(resultItem).join('')
    : '<p style="color:var(--txt-muted);padding:1rem;text-align:center">No results found</p>';
}

export function setupSearch() {
  const overlay = document.getElementById('searchOverlay');
  const btn = document.getElementById('searchBtn');
  const input = document.getElementById('searchInput');
  if (!btn || !overlay) return;

  const open = () => {
    overlay.removeAttribute('hidden');
    input.focus();
  };
  btn.addEventListener('click', open);
  document.getElementById('searchBackdrop').addEventListener('click', () => overlay.setAttribute('hidden', ''));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') overlay.setAttribute('hidden', '');
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      open();
    }
  });
  input.addEventListener('input', () =>
    renderResults(input.value.trim().toLowerCase(), document.getElementById('searchResults')));
}
