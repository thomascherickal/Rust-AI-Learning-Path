// Loads the curriculum and stamps dates, as app.js does at startup. "Today" is Wed 2026-08-05 (day 3).
const { mock } = require('node:test');
const { reset } = require('./rust-harness');

async function boot(arg) {
  const apis = Array.isArray(arg) ? arg : ['Date'];
  reset();
  mock.timers.reset();
  mock.timers.enable({ apis, now: new Date('2026-08-05T10:00:00') });
  const data = await import('../scripts/data.js');
  if (!data.SYLLABUS.length) await data.loadData();
  (await import('../scripts/scheduler.js')).applyStartDate();
  return data;
}

module.exports = { boot };
