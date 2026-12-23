const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { reset, $, window, root } = require('./rust-harness');
const { readFileSync } = require('node:fs');
const load = () => import('../scripts/render-day.js');
beforeEach(reset);

const store = (over = {}) => ({ isCompleted: () => false, getObjChecks: () => ({}), getQuizScore: () => null, getNotes: () => '', ...over });
const base = { day: 7, phase: 1, week: 2, type: 'lesson', title: 'T', estimatedTime: '4h', description: 'D', difficulty: 'beginner' };
const render = async (content, storage = store()) => {
  const { renderDayContent } = await load();
  renderDayContent(content, $('dayContentArea'), storage);
  return $('dayContentArea');
};

test('no content shows the coming-soon message', async () => {
  const area = await render(null);
  assert.match(area.textContent, /Content Coming Soon/);
});

test('a bare lesson shows header, notes and empty navigation only', async () => {
  const area = await render({ ...base, difficulty: 'mystery' });
  assert.equal(area.querySelectorAll('.content-section').length, 1);
  assert.match(area.textContent, /Lesson Day/);
  assert.match(area.textContent, /Mark Complete/);
  assert.equal(area.querySelector('.celebrate-banner'), null);
  assert.equal(area.querySelectorAll('.day-nav > div:empty').length, 2);
  assert.match(area.querySelector('.difficulty').textContent, /mystery/);
});

test('a complete project day shows every section', async () => {
  const full = {
    ...base, type: 'project', techPills: ['rust', 'go'], objectives: ['o1', 'o2'], theory: '<p>theory</p>',
    project: { num: 1, title: 'P', requirements: ['r'], deliverables: ['d'], steps: ['s1', 's2'] },
    aiCode: '<pre><code>x</code></pre>',
    exercises: [{ title: 'E1', description: 'd1', hint: 'h' }, { title: 'E2', description: 'd2' }],
    resources: [{ title: 'R1', url: 'https://a.b', type: 'book' }, { title: 'R2', url: 'https://c.d' }],
    quiz: [{ question: 'q?', options: ['a', 'b'], answer: 1, explanation: 'because' }, { question: 'q2', options: ['c'], answer: 0 }],
    prevDay: { day: 6, shortTitle: 'Six' }, nextDay: { day: 8, shortTitle: 'Eight' },
  };
  const area = await render(full, store({ isCompleted: () => true, getObjChecks: () => ({ 1: true }), getQuizScore: () => ({ pct: 80 }), getNotes: () => 'my note' }));
  assert.equal(area.querySelectorAll('.content-section').length, 7);
  assert.match(area.textContent, /Project Day/);
  assert.match(area.textContent, /Project Guide/);
  assert.match(area.textContent, /Day 7 Completed!/);
  assert.equal(area.querySelectorAll('.pill').length, 2);
  assert.deepEqual([...area.querySelectorAll('.obj-checkbox')].map((c) => c.checked), [false, true]);
  assert.equal(area.querySelectorAll('.project-spec li').length, 2);
  assert.equal(area.querySelectorAll('.info-box.tip').length, 1);
  assert.deepEqual([...area.querySelectorAll('.resource-type')].map((r) => r.className), ['resource-type book', 'resource-type article']);
  assert.equal(area.querySelectorAll('.quiz-explanation').length, 1);
  assert.match(area.textContent, /Last score: 80%/);
  assert.equal(area.querySelector('#dayNoteTextarea').value, 'my note');
  assert.match(area.querySelector('.day-nav').textContent, /← Day 6: Six[\s\S]*Day 8: Eight →/);
  assert.equal(area.querySelectorAll('.copy-btn').length, 1);
});

test('project specs fall back to defaults when parts are missing', async () => {
  const area = await render({ ...base, project: { num: 2, title: 'Bare' } });
  assert.match(area.querySelector('.project-spec-icon').textContent, /🏗️/);
  assert.equal(area.querySelectorAll('.project-spec li').length, 0);
  assert.equal(area.textContent.includes('Step-by-Step'), false);
});

test('every real lesson renders without throwing', async () => {
  const { renderDayContent } = await load();
  for (let n = 1; n <= 150; n++) {
    const content = JSON.parse(readFileSync(`${root}/content/day-${String(n).padStart(2, '0')}.json`, 'utf8'));
    renderDayContent(content, $('dayContentArea'), store());
    assert.ok($('dayContentArea').querySelector('.day-content-title'), `day ${n}`);
  }
  assert.ok(window);
});
