const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const pageHarness = require('./helpers/page-dom.cjs');

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { TESTS, byId };`, site);
const { TESTS, byId } = site.api;
const step = async h => { await h.settle(); h.timed(); h.frame(); h.frame(); await h.settle(); };
const onIntro = h => h.$('#sheet').hidden && !h.$('.cover-card').hidden;
const deep = depth => [null, ...Array.from({ length: depth - 1 }, (_, i) => ({ vdoh: 'sheet', vdohEntry: i + 1, vdohDepth: i + 2 }))];
const next = async h => { h.click(h.$$('#sheetBody button').find(b => /Дальше/.test(b.textContent))); await step(h); };

test('a reload in the middle of a practice drops the dead history entries', async () => {
  const h = pageHarness('/praktiki/zazemlenie/', { states: deep(6) });
  await step(h);
  assert.equal(h.history.index, 0);
  assert.equal(h.history.state, null);
  assert.ok(onIntro(h));
  h.click('[data-launch]'); await step(h);
  assert.equal(h.history.state.vdohDepth, 2);
  h.history.back(); await step(h);
  assert.ok(onIntro(h));
  assert.equal(h.history.state, null);
  assert.deepEqual(h.errors, []);
});

test('a reload with an open popup on a practice page drops its entry too', async () => {
  const h = pageHarness('/praktiki/zazemlenie/', { states: [...deep(3), { vdohPage: 'pop', vdohDepth: 4 }] });
  await step(h);
  assert.equal(h.history.index, 0);
  assert.equal(h.history.state, null);
  assert.deepEqual(h.errors, []);
});

test('a reload in the middle of a test drops the dead history entries', async () => {
  const h = pageHarness(`/testy/${TESTS.anxiety.slug}/`, { states: deep(5) });
  await step(h);
  assert.equal(h.history.index, 0);
  assert.equal(h.history.state, null);
  assert.ok(onIntro(h));
  assert.deepEqual(h.errors, []);
});

test('a reload during a breath practice drops its history entry', async () => {
  const h = pageHarness(`/praktiki/${byId.exhale.slug}/`, { states: [null, { vdohPage: 'practice', vdohDepth: 2 }] });
  await step(h);
  assert.equal(h.history.index, 0);
  assert.equal(h.history.state, null);
  assert.deepEqual(h.errors, []);
});

test('steps restored by «forward» after the start screen keep «Back»', async () => {
  const h = pageHarness('/praktiki/zazemlenie/');
  h.click('[data-launch]'); await step(h);
  await next(h); await next(h);
  for (let i = 0; i < 3; i++) { h.history.back(); await step(h); }
  assert.ok(onIntro(h));
  for (let i = 0; i < 3; i++) {
    h.history.go(1); await step(h);
    assert.ok(h.$('#sheetBody [data-practice-back]'), `шаг ${i + 1}`);
    assert.ok(h.$('#sheetBody [data-practice-exit]'));
    assert.equal(h.$('#sheet').dataset.view, 'run');
  }
  h.click('#sheetBody [data-practice-exit]'); await step(h);
  assert.ok(onIntro(h));
  assert.deepEqual(h.errors, []);
});

test('«back» from the limit question keeps the test on the question', async () => {
  const twelve = Array.from({ length: 12 }, (_, i) => ({ t: Date.UTC(2026, 9, 1) + i * 864e5, v: 10 + i }));
  const h = pageHarness(`/testy/${TESTS.anxiety.slug}/`, { storage: { 'vdoh-results': JSON.stringify({ anxiety: twelve }) } });
  h.click('[data-launch]'); await step(h);
  for (let i = 0; i < 40 && !h.$('.confirm'); i++) { h.click(h.$$('#sheetBody .answers [data-v]')[0]); await step(h); }
  assert.ok(h.$('.confirm'));
  h.history.back(); await step(h);
  assert.equal(h.$('.confirm'), null);
  assert.equal(h.$('#sheetBody .res-ring'), null);
  assert.ok(h.$$('#sheetBody .answers [data-v]').length);
  assert.equal(JSON.parse(h.store.get('vdoh-results')).anxiety.length, 12);
  assert.deepEqual(h.errors, []);
});
