// Dashboard "recent activity" feed.

import { SYLLABUS } from './data.js';
import * as storage from './storage.js';

const ICONS = { complete: '✅', visit: '👁', quiz: '🧩' };

/** "Just now", "5m ago", "3h ago" or "2d ago". */
export function formatTimeAgo(ts) {
  const minutes = Math.floor((Date.now() - ts) / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return minutes > 0 ? `${minutes}m ago` : 'Just now';
}

function activityTitle(entry) {
  const shortTitle = SYLLABUS.find((d) => d.day === entry.day)?.shortTitle || '';
  if (entry.type === 'complete') return `Completed Day ${entry.day}: ${shortTitle}`;
  return entry.type === 'visit' ? `Visited Day ${entry.day}: ${shortTitle}` : `Took quiz for Day ${entry.day}`;
}

const renderEntry = (entry) => `
  <div class="activity-item anim-fade-up">
    <div class="activity-icon">${ICONS[entry.type] || '📖'}</div>
    <div class="activity-text">
      <div class="activity-title">${activityTitle(entry)}</div>
      <div class="activity-time">${formatTimeAgo(entry.ts)}</div>
    </div>
  </div>`;

export function renderActivityFeed() {
  const feed = document.getElementById('activityFeed');
  if (!feed) return;
  const activity = storage.getActivity().slice(0, 8);
  feed.innerHTML = activity.length
    ? activity.map(renderEntry).join('')
    : '<p class="empty-state">No activity yet. Start learning today! 🚀</p>';
}
