const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');
const { bundle } = require('../build.js');
const root = path.join(__dirname, '../../site');
let code;
const load = async () => code || (code = await bundle({ entryPoints: ['app/core/offline.js'], globalName: 'Offline' }));

async function page({ standalone = false, iosStandalone = false, storage = {}, protocol = 'https:' } = {}) {
  const { window } = parseHTML('<!doctype html><html><body></body></html>');
  const store = new Map(Object.entries(storage)), posted = [], timers = [];
  let now = 1000;
  const sw = new window.EventTarget();
  const active = { postMessage(m) { posted.push(m); } };
  sw.ready = Promise.resolve({ active });
  const context = { window, document: window.document, location: { protocol }, Date: { now: () => now }, Math, Number, String, Promise,
    navigator: { serviceWorker: sw, standalone: iosStandalone },
    matchMedia: q => ({ matches: standalone && q.includes('standalone') }),
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    addEventListener: window.addEventListener.bind(window), requestAnimationFrame: f => f(), setTimeout: f => timers.push(f) };
  vm.createContext(context);
  vm.runInContext(`${await load()}\nOffline.offlineSync();`, context);
  await new Promise(r => setImmediate(r));
  const send = data => { const e = new window.Event('message'); e.data = { type: 'vdoh-sync', ...data }; sw.dispatchEvent(e); };
  const note = () => window.document.querySelector('.offline-note');
  return { window, sw, store, posted, timers, send, note, later: ms => { now += ms; }, flushTimers: () => timers.splice(0).forEach(f => f()) };
}

test('a browser tab without installation asks for nothing and shows nothing', async () => {
  const p = await page();
  p.send({ state: 'run', have: 1, all: 10 });
  assert.deepEqual(p.posted, []);
  assert.equal(p.note(), null);
});

test('the installed app asks the worker for the full download and shows progress in megabytes', async () => {
  const p = await page({ standalone: true });
  assert.deepEqual(p.posted.map(m => ({ ...m })), [{ type: 'vdoh-sync' }]);
  p.send({ state: 'run', have: 4.2 * 1048576, all: 11.7 * 1048576 });
  const n = p.note();
  assert.ok(n.classList.contains('show'));
  assert.equal(n.dataset.state, 'run');
  assert.equal(n.getAttribute('aria-label'), 'Загрузка для работы без интернета');
  assert.equal(n.querySelector('.offline-msg').textContent, 'Загрузка для работы без интернета');
  assert.equal(n.querySelector('.offline-hide').textContent, 'Скрыть');
  assert.equal(n.querySelector('.offline-size').textContent, '4,2 из 11,7 МБ');
  assert.equal(n.querySelector('.offline-bar').getAttribute('aria-valuenow'), '35');
  assert.equal(n.querySelector('.offline-bar').hidden, false);
  p.send({ state: 'done', have: 11.7 * 1048576, all: 11.7 * 1048576 });
  assert.equal(n.dataset.state, 'done');
  assert.equal(n.querySelector('.offline-msg').textContent, 'Готово: практики, звуки и картинки работают без интернета.');
  assert.equal(p.store.get('vdoh-offline'), '1');
  assert.equal(n.querySelector('.offline-size').textContent, '');
  p.flushTimers();
  assert.equal(n.classList.contains('show'), false);
});

test('iOS home screen mode counts as installed', async () => {
  const p = await page({ iosStandalone: true });
  assert.equal(p.posted.length, 1);
});

test('after the first complete download later updates, even of all pages, run without the block', async () => {
  const p = await page({ standalone: true, storage: { 'vdoh-offline': '1' } });
  assert.equal(p.posted.length, 1);
  p.send({ state: 'run', have: 1, all: 10 });
  p.send({ state: 'offline', have: 1, all: 10 });
  assert.equal(p.note(), null);
});

test('a lost connection is reported once and the next launch tries again', async () => {
  const p = await page({ standalone: true });
  p.send({ state: 'run', have: 1, all: 10 });
  p.send({ state: 'offline', have: 2, all: 10 });
  const n = p.note();
  assert.equal(n.dataset.state, 'offline');
  assert.equal(n.querySelector('.offline-bar').hidden, true);
  assert.equal(n.querySelector('.offline-size').textContent, '');
  assert.equal(p.store.get('vdoh-offline'), undefined);
  assert.equal(n.querySelector('.offline-msg').textContent, 'Связь прервалась. Остальное загрузится при следующем запуске.');
  const said = { partial: 'Часть файлов не загрузилась. Загрузка повторится при следующем запуске.', full: 'Не хватает места на устройстве. Звуки будут загружаться при первом прослушивании.' };
  for (const state of ['partial', 'full']) { p.send({ state, have: 2, all: 10 }); assert.equal(n.dataset.state, state); assert.equal(n.querySelector('.offline-msg').textContent, said[state]); }
});

test('nothing is shown when everything is already there', async () => {
  const p = await page({ standalone: true });
  p.send({ state: 'run', have: 10, all: 10 });
  p.send({ state: 'done', have: 10, all: 10 });
  assert.equal(p.note(), null);
  assert.equal(p.store.get('vdoh-offline'), '1');
});

test('the block can be hidden while the download goes on', async () => {
  const p = await page({ standalone: true });
  p.send({ state: 'run', have: 1, all: 10 });
  p.note().querySelector('.offline-hide').click();
  p.flushTimers();
  p.send({ state: 'run', have: 5, all: 10 });
  assert.equal(p.note(), null);
  p.send({ state: 'done', have: 10, all: 10 });
  assert.equal(p.store.get('vdoh-offline'), '1');
});

test('installing from the browser starts the download and waits for the install toast to go away', async () => {
  const p = await page();
  p.window.dispatchEvent(new p.window.Event('appinstalled'));
  await new Promise(r => setImmediate(r));
  assert.equal(p.posted.length, 1);
  p.send({ state: 'run', have: 1, all: 10 });
  assert.equal(p.note(), null);
  p.later(5000);
  p.send({ state: 'run', have: 2, all: 10 });
  assert.equal(p.note().dataset.state, 'run');
});

test('a new worker taking control is asked again', async () => {
  const p = await page({ standalone: true });
  p.sw.dispatchEvent(new p.window.Event('controllerchange'));
  await new Promise(r => setImmediate(r));
  assert.equal(p.posted.length, 2);
});

test('every page starts the sync, and the block hides while a practice screen is open', () => {
  const header = fs.readFileSync(path.join(root, 'js/header.js'), 'utf8');
  assert.match(header, /function offlineSync\(\)/);
  assert.match(header, /\nofflineSync\(\);\n?$/);
  for (const page of ['praktiki/dlinnyj-vydoh/index.html', 'testy/trevoga/index.html', 'moe/index.html', 'stati/index.html']) assert.match(fs.readFileSync(path.join(root, page), 'utf8'), /\/js\/header\.js\?v=/, page);
  const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
  for (const sel of ['body:has(.run-stage:not([hidden]):not([data-view="done"])) .offline-note', 'body:has(.test-stage .chat-screen) .offline-note', 'body:has(.practice-stage:not(.run-stage):not(.test-stage):not([hidden])) .offline-note']) assert.ok(css.includes(sel), sel);
});

test('the home script starts the sync and the flag is not part of the exported data', () => {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(app, /\n  offlineSync\(\);\n/);
  assert.match(app, /IGNORED_KEYS = \[[^\]]*'vdoh-offline'/);
  assert.match(fs.readFileSync(path.join(root, 'js/mine-page.js'), 'utf8'), /IGNORED_KEYS = \[[^\]]*"vdoh-offline"/);
});
