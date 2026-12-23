// Lesson page sections: resources, quiz, notes and previous/next navigation.

import { section, resourceGrid } from './render-section.js';
import { renderQuiz } from './render-quiz.js';

export const renderResourcesSection = (resources) => section('🔗', 'Resources & References', resourceGrid(resources));

export function renderQuizSection(content, quizScore) {
  const last = quizScore
    ? `<span style="font-size:var(--fs-xs);color:var(--clr-green-light);margin-left:0.5rem">(Last score: ${quizScore.pct}%)</span>`
    : '';
  const body = `<div id="quizContainer-${content.day}">${renderQuiz(content.quiz, content.day)}</div>`;
  return section('🧩', `Knowledge Check Quiz ${last}`, body);
}

export const renderNotesSection = (day, note) =>
  section('📝', `My Notes for Day ${day}`, `
    <textarea class="notes-textarea" placeholder="Write your notes, insights, and questions here..."
      rows="8" id="dayNoteTextarea" onchange="window.__saveNote(${day}, this.value)">${note}</textarea>
    <p style="font-size:var(--fs-xs);color:var(--txt-muted);margin-top:0.5rem">Auto-saved locally in your browser.</p>`);

const navButton = (target, label) =>
  target ? `<button class="day-nav-btn" onclick="window.__navToDay(${target.day})">${label(target)}</button>` : '<div></div>';

export const renderDayNav = ({ day, prevDay, nextDay }) => `
    <div class="day-nav">
      ${navButton(prevDay, (t) => `← Day ${t.day}: ${t.shortTitle}`)}
      <div style="text-align:center">
        <div style="font-size:var(--fs-xs);color:var(--txt-muted)">Day ${day} of 150</div>
      </div>
      ${navButton(nextDay, (t) => `Day ${t.day}: ${t.shortTitle} →`)}
    </div>`;
