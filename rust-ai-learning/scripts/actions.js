// User actions triggered from lesson markup: marking a day complete and answering quizzes.

import * as storage from './storage.js';
import { showToast, celebrateComplete } from './ui.js';
import { updateProgressUI, updateStreakUI } from './progress-ui.js';

export function toggleComplete(dayNum) {
  const btn = document.getElementById('markCompleteBtn');
  if (storage.isCompleted(dayNum)) {
    storage.markIncomplete(dayNum);
    if (btn) {
      btn.textContent = '○ Mark Complete';
      btn.classList.remove('done');
    }
    showToast(`Day ${dayNum} marked incomplete`, 'info');
  } else {
    storage.markComplete(dayNum);
    if (btn) {
      btn.textContent = '✅ Completed';
      btn.classList.add('done');
    }
    celebrateComplete();
    showToast(`🎉 Day ${dayNum} complete! Great work!`, 'success');
  }
  updateProgressUI();
  updateStreakUI();
}

/** Marks the right and wrong options, reveals the explanation and shows a toast. Answers once per question. */
export function handleQuizAnswer(btn, correctAnswer, chosenIdx, questionId) {
  if (btn.closest('.quiz-question').querySelector('.correct, .incorrect')) return;

  btn.closest('.quiz-options').querySelectorAll('.quiz-option').forEach((opt, i) => {
    opt.disabled = true;
    if (i === correctAnswer) opt.classList.add('correct');
    if (i === chosenIdx && i !== correctAnswer) opt.classList.add('incorrect');
  });
  document.getElementById(`qe-${questionId}`)?.classList.add('visible');

  if (chosenIdx === correctAnswer) showToast('✅ Correct!', 'success', 2000);
  else showToast('❌ Not quite. See the explanation below.', 'error', 3000);
}
