const { test, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const { $, window } = require('./rust-harness');
const { boot } = require('./rust-boot');
beforeEach(boot);
afterEach(() => mock.timers.reset());

const lesson = async (day) => {
  const { navigateToDay } = await import('../scripts/view-day.js');
  await navigateToDay(day);
};

test('toggleComplete marks a day complete, then incomplete, updating button and progress', async () => {
  const { toggleComplete } = await import('../scripts/actions.js');
  const storage = await import('../scripts/storage.js');
  await lesson(2);
  const btn = $('markCompleteBtn');
  toggleComplete(2);
  assert.equal(storage.isCompleted(2), true);
  assert.equal(btn.textContent, '✅ Completed');
  assert.equal(btn.classList.contains('done'), true);
  assert.equal($('dayContentArea').querySelectorAll('.celebrate-banner').length, 1);
  assert.equal($('completedCount').textContent, '1');
  assert.equal($('streakCount').textContent, '1');
  toggleComplete(2);
  assert.equal(storage.isCompleted(2), false);
  assert.equal(btn.textContent, '○ Mark Complete');
  assert.match($('toastContainer').textContent, /marked incomplete/);
});

test('toggleComplete works without a button on the page', async () => {
  const { toggleComplete } = await import('../scripts/actions.js');
  const storage = await import('../scripts/storage.js');
  toggleComplete(5);
  toggleComplete(5);
  assert.equal(storage.isCompleted(5), false);
});

test('the quiz marks the right and wrong options once and shows the explanation', async () => {
  const { handleQuizAnswer } = await import('../scripts/actions.js');
  await lesson(2);
  window.__answerQuiz = handleQuizAnswer;
  const options = $('qq-2-0') ? [...$('qq-2-0').querySelectorAll('.quiz-option')] : [];
  assert.ok(options.length >= 2);
  const answer = Number(options[0].dataset.correct);
  const wrong = options.findIndex((_, i) => i !== answer);
  options[wrong].click();
  assert.equal(options[wrong].classList.contains('incorrect'), true);
  assert.equal(options[answer].classList.contains('correct'), true);
  assert.equal(options.every((o) => o.disabled), true);
  assert.equal($('qe-2-0').classList.contains('visible'), true);
  assert.match($('toastContainer').textContent, /Not quite/);
  handleQuizAnswer(options[answer], answer, answer, '2-0');
  assert.equal(options[answer].classList.contains('incorrect'), false);
  assert.equal($('toastContainer').querySelectorAll('.toast').length, 1, 'a second answer is ignored');
});

test('a correct answer shows a success toast, even without an explanation element', async () => {
  const { handleQuizAnswer } = await import('../scripts/actions.js');
  document.body.insertAdjacentHTML('beforeend', `<div class="quiz-question"><div class="quiz-options">
    <button class="quiz-option" id="a">A</button><button class="quiz-option" id="b">B</button></div></div>`);
  handleQuizAnswer($('b'), 1, 1, '9-9');
  assert.equal($('b').classList.contains('correct'), true);
  assert.equal($('a').classList.contains('incorrect'), false);
  assert.match($('toastContainer').textContent, /Correct!/);
});
