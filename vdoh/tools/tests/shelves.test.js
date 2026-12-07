const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/app-dom.cjs');
const { idOf } = require('./helpers/slug.cjs');
const fixed = require('./helpers/counts.cjs');

const counts = h => Object.fromEntries([...h.document.querySelectorAll('#shelves .tab')].map(t => [t.dataset.shelf, +t.querySelector('i').textContent]));

test('shelf sizes after the shelf reassessment', () => {
  const h = harness(), c = counts(h);
  for (const [k, n] of Object.entries({ tests: fixed.checkups + fixed.tests, sleep: 9, breath: 4, senses: 4, body: 8, write: 5, steps: 5, self: 6, cbt: 8, dbt: 10, observe: 7, rel: 5 })) assert.equal(c[k], n, k);
});

test('tabs follow the agreed shelf order', () => {
  const h = harness();
  assert.deepEqual([...h.document.querySelectorAll('#shelves .tab')].map(x => x.dataset.shelf), ['all', 'tests', 'cbt', 'dbt', 'observe', 'body', 'senses', 'rel', 'self', 'steps', 'write', 'breath', 'sleep']);
});

test('a practice stands on every agreed shelf, only once per shelf', () => {
  const h = harness(), shelf = key => { h.click(`#tab-${key}`); return [...h.document.querySelectorAll('#shelfPanel .pcard')].map(idOf); };
  const placement = { order: ['steps', 'cbt'], guilt: ['self', 'cbt', 'rel'], relax: ['breath', 'sleep'], wheel: ['observe', 'dbt'], ground: ['senses', 'dbt'], ask: ['rel'], timeout: ['dbt', 'rel'], jar: ['senses', 'dbt'], shuffle: ['sleep'], pmr: ['body', 'sleep'] };
  for (const [id, keys] of Object.entries(placement)) {
    for (const k of keys) assert.equal(shelf(k).filter(x => x === id).length, 1, `${id} on ${k}`);
  }
  assert.equal(shelf('dbt').includes('ask'), false);
  assert.equal(shelf('cbt').includes('shuffle'), false);
  assert.equal(shelf('breath').includes('sigh'), true);
});

test('every shelf key of a practice is a real tab and every practice is on some shelf', () => {
  const h = harness(), P = h.context.appTest.practices, keys = [...h.document.querySelectorAll('#shelves .tab')].map(x => x.dataset.shelf), seen = new Set();
  for (const p of P) for (const k of p.shelves) assert(keys.includes(k), `${p.id}: ${k}`);
  for (const k of keys.filter(x => x !== 'all' && x !== 'tests')) { h.click(`#tab-${k}`); h.document.querySelectorAll('#shelfPanel .pcard').forEach(a => seen.add(idOf(a))); }
  for (const p of P) assert(seen.has(p.id), p.id);
});
