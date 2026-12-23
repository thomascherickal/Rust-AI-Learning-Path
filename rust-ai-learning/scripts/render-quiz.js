// Quiz markup for a lesson's knowledge check.

function renderOption(q, qi, dayNum, opt, oi) {
  return `
    <button class="quiz-option"
      data-qi="${qi}" data-oi="${oi}" data-correct="${q.answer}"
      data-day="${dayNum}"
      onclick="window.__answerQuiz(this, ${JSON.stringify(q.answer)}, ${oi}, '${dayNum}-${qi}')">
      ${String.fromCharCode(65 + oi)}. ${opt}
    </button>`;
}

export function renderQuiz(questions, dayNum) {
  return questions
    .map(
      (q, qi) => `
    <div class="quiz-question" id="qq-${dayNum}-${qi}">
      <div class="quiz-q-text">${qi + 1}. ${q.question}</div>
      <div class="quiz-options">
        ${q.options.map((opt, oi) => renderOption(q, qi, dayNum, opt, oi)).join('')}
      </div>
      ${q.explanation ? `<div class="quiz-explanation" id="qe-${dayNum}-${qi}">💡 ${q.explanation}</div>` : ''}
    </div>`,
    )
    .join('');
}
