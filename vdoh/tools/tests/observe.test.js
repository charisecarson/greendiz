const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const harness = require('./helpers/practice-dom.cjs');

const body = h => h.document.querySelector('#sheetBody');
const next = h => h.click('#sheetBody [data-next]');
const raw = (h, key) => JSON.parse(h.store.get(key) || 'null');

test('leaves on the river: thoughts are released without being stored; screen stays awake', async () => {
  const h = harness();
  let requests = 0;
  h.context.navigator.wakeLock = { request: async () => { requests++; return { release: async () => {}, addEventListener() {} }; } };
  h.startPractice('leaves'); await h.settle();
  assert.equal(requests, 1);
  h.input('#leafTxt', 'Worry'); h.click('#sheetBody [data-put]');
  h.click('#sheetBody [data-more]');
  assert.match(body(h).querySelector('[data-cnt]').textContent, /Отпущено мыслей: 2/);
  assert.equal(h.store.size, 0);
});

test('drawing hint shows while the canvas is empty and returns after clearing', async () => {
  const h = harness();
  h.startPractice('draw');
  const hint = () => body(h).querySelector('[data-hint]');
  assert.match(hint().textContent, /Красиво получаться не должно/);
  assert(!hint().hidden);
  const cv = body(h).querySelector('canvas'); cv.setPointerCapture = () => {};
  const down = new h.document.defaultView.Event('pointerdown'); down.clientX = 40; down.clientY = 40;
  cv.dispatchEvent(down); h.flush();
  assert(hint().hidden);
  h.click('#sheetBody [data-clear]');
  assert(!hint().hidden);
});

test('saved material is described as living in “Моё”, not at the start of the practice', () => {
  for (const f of fs.readdirSync(__dirname + '/../../site/js').filter(n => /^(data|app|flow-page|light-page|store-page|mine-page|breath-page)\.js$/.test(n)).map(n => 'js/' + n)) assert.doesNotMatch(fs.readFileSync(__dirname + '/../../site/' + f, 'utf8'), /в начале (этой )?практики/, f);
});

test('drawing: “Посмотреть все рисунки” opens the saved drawings page from the practice page', async () => {
  const h = harness();
  h.startPractice('draw');
  await h.settle();
  const cv = body(h).querySelector('canvas'); cv.setPointerCapture = () => {};
  const down = new h.document.defaultView.Event('pointerdown'); down.clientX = 40; down.clientY = 40;
  cv.dispatchEvent(down); h.flush();
  h.click('#sheetBody [data-done]');
  assert.equal(body(h).querySelector('h2').textContent, 'Готово');
  h.click('#sheetBody [data-all-drawings]');
  h.flush();
  assert.deepEqual(h.assigned, ['/moe/saved/draw_/']);
  assert.equal(body(h).querySelector('h2').textContent, 'Готово');
});
