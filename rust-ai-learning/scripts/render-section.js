// Markup shared by the lesson page and the resource library.

/** A collapsible content section with an icon and a title. */
export function section(icon, title, body) {
  return `
    <div class="content-section">
      <div class="content-section-header" onclick="this.closest('.content-section').classList.toggle('collapsed')">
        <span class="content-section-icon">${icon}</span>
        <span class="content-section-title">${title}</span>
        <span class="content-section-toggle">▾</span>
      </div>
      <div class="content-section-body">${body}</div>
    </div>`;
}

/** An external resource link with a type label. */
export function resourceLink(resource) {
  return `
    <a href="${resource.url}" target="_blank" rel="noopener noreferrer" class="resource-link">
      <span class="resource-type ${resource.type || 'article'}">${resource.type || 'link'}</span>
      <span>${resource.title}</span>
      <span style="margin-left:auto;color:var(--txt-muted);font-size:0.7rem">↗</span>
    </a>`;
}

export const resourceGrid = (resources) => `<div class="resource-grid">${resources.map(resourceLink).join('')}</div>`;
