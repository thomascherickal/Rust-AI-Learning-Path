// Test harness: loads the real index.html in jsdom and exposes it as the browser globals the ES modules use.
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const root = join(__dirname, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');

/** A fetch that serves files from the app folder; `missing` lists paths that answer 404. */
function makeFetch(missing = []) {
  return async (url) => {
    const file = join(root, String(url));
    const ok = existsSync(file) && !missing.includes(String(url));
    return { ok, status: ok ? 200 : 404, json: async () => JSON.parse(readFileSync(file, 'utf8')) };
  };
}

const dom = new JSDOM(html, { url: 'http://localhost/', pretendToBeVisual: true, runScripts: 'dangerously' });
const { window } = dom;
window.scrollTo = () => {};
window.HTMLElement.prototype.scrollIntoView = () => {};

Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
Object.assign(globalThis, { window, document: window.document, localStorage: window.localStorage, fetch: makeFetch() });

/** Restores the original page, clears storage and the location hash. */
function reset() {
  document.body.innerHTML = new JSDOM(html).window.document.body.innerHTML;
  localStorage.clear();
  window.location.hash = '';
}

const $ = (id) => document.getElementById(id);
const src = (name) => import(join(root, 'scripts', name));

module.exports = { window, root, reset, makeFetch, $, src };
