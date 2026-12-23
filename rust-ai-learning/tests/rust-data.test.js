const { test } = require('node:test');
const assert = require('node:assert/strict');
const { makeFetch } = require('./rust-harness');
const load = () => import('../scripts/data.js');

test('fetchJson returns parsed JSON and rejects on HTTP errors', async () => {
  const { fetchJson } = await load();
  assert.equal((await fetchJson('data/resources.json', makeFetch())).length, 16);
  await assert.rejects(fetchJson('data/nope.json', makeFetch()), /nope.json: HTTP 404/);
});

test('fetchJson uses the global fetch by default', async () => {
  const { fetchJson } = await load();
  assert.equal((await fetchJson('data/syllabus.json')).syllabus.length, 150);
});

test('loadData fills the shared syllabus, phases and tech cards in place', async () => {
  const { loadData, SYLLABUS, PHASES, TECH_CARDS, config } = await load();
  const same = SYLLABUS;
  await loadData(makeFetch());
  assert.equal(same.length, 150);
  assert.equal(Object.keys(PHASES).length, 12);
  assert.equal(TECH_CARDS.length, 23);
  assert.equal(config.startDate, '2026-08-01');
  await loadData();
  assert.equal(SYLLABUS.length, 150, 'reloading replaces rather than appends');
});

test('loadData rejects when the syllabus cannot be fetched', async () => {
  const { loadData } = await load();
  await assert.rejects(loadData(makeFetch(['data/syllabus.json'])), /HTTP 404/);
});
