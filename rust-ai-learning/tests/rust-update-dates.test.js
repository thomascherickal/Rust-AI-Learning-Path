const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, copyFileSync, readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { root } = require('./rust-harness');

const run = (...args) => spawnSync('python3', [join(root, 'update_dates.py'), ...args], { encoding: 'utf8' });
const copy = () => {
  const file = join(mkdtempSync(join(tmpdir(), 'syl-')), 'syllabus.json');
  copyFileSync(join(root, 'data/syllabus.json'), file);
  return file;
};

test('update_dates.py rewrites startDate and keeps the rest of the syllabus', () => {
  const file = copy();
  const result = run('--start', '2026-09-05', '--file', file);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /startDate set to 2026-09-05/);
  assert.match(result.stdout, /Day 150 -> /);
  const data = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(data.startDate, '2026-09-05');
  assert.equal(data.syllabus.length, 150);
});

test('--preview shows the schedule without writing', () => {
  const file = copy();
  const before = readFileSync(file, 'utf8');
  const result = run('--start', '2026-09-05', '--file', file, '--preview');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Day 1\s+-> 2026-09-07 \(Monday\)/);
  assert.match(result.stdout, /Course ends: /);
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('bad dates and missing files fail with a message', () => {
  assert.equal(run('--start', 'soon').status, 1);
  assert.match(run('--start', 'soon').stdout, /Invalid date/);
  const missing = run('--start', '2026-09-05', '--file', '/nonexistent/syllabus.json');
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /File not found/);
});
