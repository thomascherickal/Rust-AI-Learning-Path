// Notes view: a general notes box and every saved day note.

import { SYLLABUS } from './data.js';
import * as storage from './storage.js';
import { showView, setActiveNav, setBreadcrumb, escHtml } from './ui.js';

const GRADIENT = '-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text';
const NOTE_STYLE = 'background:transparent;border:none;padding:0;font-family:var(--font-sans);white-space:pre-wrap;color:var(--txt-secondary)';

function renderDayNote([dayNum, note]) {
  const day = SYLLABUS.find((d) => d.day === parseInt(dayNum));
  return `
    <div class="content-section" style="margin-bottom:1rem">
      <div class="content-section-header" onclick="window.location.hash='/day/${dayNum}'">
        <span class="content-section-icon">📖</span>
        <span class="content-section-title">Day ${dayNum}${day ? ': ' + day.shortTitle : ''}</span>
        <span style="color:var(--clr-cyan-light);font-size:var(--fs-xs)">Open lesson →</span>
      </div>
      <div class="content-section-body"><pre style="${NOTE_STYLE}">${escHtml(note)}</pre></div>
    </div>`;
}

export function renderNotes() {
  const container = document.getElementById('notesContainer');
  if (!container) return;
  const dayNotes = Object.entries(storage.getNotes())
    .filter(([, note]) => note.trim())
    .sort(([a], [b]) => parseInt(a) - parseInt(b));

  container.innerHTML = `
    <div class="phase-header">
      <h1 class="phase-title" style="background:var(--grad-ai);${GRADIENT}">📝 My Notes</h1>
      <p class="phase-description">All your notes are saved locally in your browser. They persist across sessions — across all 150 days.</p>
    </div>
    <div class="content-section" style="margin-bottom:2rem">
      <div class="content-section-header">
        <span class="content-section-icon">📌</span>
        <span class="content-section-title">General Notes & Ideas</span>
      </div>
      <div class="content-section-body">
        <textarea class="notes-textarea" placeholder="General notes, ideas, questions..." rows="10"
          onchange="storage.saveGlobalNote(this.value)">${storage.getGlobalNote()}</textarea>
      </div>
    </div>
    <h2 class="section-title">Day-by-Day Notes</h2>
    ${dayNotes.length ? dayNotes.map(renderDayNote).join('') : '<p class="empty-state">No day notes yet. Visit a lesson and write notes there!</p>'}`;
}

export function navigateToNotes() {
  showView('notes');
  setActiveNav('navNotes');
  setBreadcrumb('My Notes');
  renderNotes();
  return true;
}
