// Resource library view. The links live in data/resources.json and load on first visit.

import { fetchJson } from './data.js';
import { resourceGrid } from './render-section.js';
import { showView, setActiveNav, setBreadcrumb, showToast } from './ui.js';

let categories = null;

const renderCategory = (cat) => `
  <div class="resource-category">
    <h2 class="resource-category-title">${cat.title}</h2>
    ${resourceGrid(cat.resources)}
  </div>`;

export async function renderResources() {
  const container = document.getElementById('resourcesContainer');
  if (!container) return;
  try {
    categories ??= await fetchJson('data/resources.json');
  } catch (err) {
    showToast('Could not load the resource library', 'error');
    return;
  }
  container.innerHTML = `
    <div class="phase-header">
      <h1 class="phase-title" style="background:var(--grad-hero);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
        📚 Resource Library
      </h1>
      <p class="phase-description">All live links, books, tools, and references for the full 150-day curriculum across all 12 phases. Click any link to open in a new tab.</p>
    </div>
    ${categories.map(renderCategory).join('')}`;
}

export function navigateToResources() {
  showView('resources');
  setActiveNav('navResources');
  setBreadcrumb('Resource Library');
  return renderResources();
}
