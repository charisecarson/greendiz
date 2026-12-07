const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pageHarness = require('./helpers/page-dom.cjs');
const { bundleInputs, manifest } = require('../build.js');
const root = path.resolve(__dirname, '../../site');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const version = read('sw.js').match(/vdoh-v(\d+)/)[1];

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { TESTS, TEST_ORDER, CHECKUPS, TEST_LEADS };`, site);
const { TESTS, TEST_ORDER, CHECKUPS, TEST_LEADS } = site.api;
const total = CHECKUPS.length + TEST_ORDER.length;
const shown = h => h.$$('.grid-res > li').filter(li => !li.hasAttribute('hidden'));

test('the static list has every checkup and test, the tab bar waits for the script', () => {
  const html = read('testy/index.html');
  assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/testy-page.js?v=${version}`]);
  assert.doesNotMatch(html, /<template\b|app-template|entry\.js/);
  assert.match(html, /data-ttabs hidden/);
  assert.match(html, /data-ttab="all" aria-pressed="true">Все<\/button>/);
  const h = pageHarness('/testy/');
  assert.equal(h.$$('.grid-res > li').length, total);
  const hrefs = h.$$('.grid-res .tcard').map(a => a.getAttribute('href'));
  for (const href of hrefs.slice(0, CHECKUPS.length)) assert.match(href, /^\/praktiki\/[^/]+\/$/);
  assert.deepEqual(hrefs.slice(CHECKUPS.length), [...TEST_ORDER].map(k => `/testy/${TESTS[k].slug}/`));
  const ld = JSON.parse(h.$('script[type="application/ld+json"]').textContent);
  assert.equal(ld[0].mainEntity.itemListElement.length, total);
  assert.deepEqual(h.errors, []);
});

test('tabs filter checkups and tests like on the home page', () => {
  const h = pageHarness('/testy/');
  assert.equal(h.$('[data-ttabs]').hasAttribute('hidden'), false);
  assert.equal(shown(h).length, total);
  assert.equal(h.$('#testsLead').textContent, TEST_LEADS.now + ' ' + TEST_LEADS.weeks);
  h.click('[data-ttab="now"]');
  assert.equal(shown(h).length, CHECKUPS.length);
  assert.equal(h.$('#testsLead').textContent, TEST_LEADS.now);
  assert.equal(h.$('[data-ttab="now"]').getAttribute('aria-pressed'), 'true');
  assert.equal(h.$('[data-ttab="all"]').getAttribute('aria-pressed'), 'false');
  h.click('[data-ttab="weeks"]');
  assert.equal(shown(h).length, TEST_ORDER.length);
  assert.equal(h.$('#testsLead').textContent, TEST_LEADS.weeks);
  h.click('[data-ttab="all"]');
  assert.equal(shown(h).length, total);
  assert.deepEqual(h.errors, []);
});

test('earlier results are marked on the cards, damaged storage is ignored', () => {
  const t = new Date(2026, 10, 10, 12).getTime();
  const key = TEST_ORDER[0];
  const h = pageHarness('/testy/', { storage: { 'vdoh-results': JSON.stringify({ needs: [{ t: 1, v: 3 }, { t, v: 9 }], [key]: [{ t, v: 14 }], [TEST_ORDER[1]]: 'x', [TEST_ORDER[2]]: [null, { t, v: 'a' }] }) } });
  const marks = h.$$('.tcard').map(a => [a.dataset.result, (a.querySelector('.tag.last') || {}).textContent]).filter(x => x[1]);
  assert.deepEqual(marks, [['needs', 'было 9 из 12, 10 ноября'], [key, 'было 14, 10 ноября']]);
  assert.deepEqual(h.errors, []);
  const broken = pageHarness('/testy/', { storage: { 'vdoh-results': '{oops' } });
  assert.equal(broken.$$('.tag.last').length, 0);
  assert.deepEqual(broken.errors, []);
});

test('the page script is a small bundle outside the application', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/testy-page.js'], 'pages/testy-page.js');
  assert.deepEqual(await bundleInputs(m.bundles['js/testy-page.js']), ['app/core/dom.js', 'app/core/format.js', 'data/test-leads.js', 'pages/testy-page.js']);
  const code = read('js/testy-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 5000, `размер ${code.length}`);
  assert.match(read('sw.js'), /"\/js\/testy-page\.js":\[/);
  for (const f of ['index.html', 'praktiki/index.html', 'testy/trevoga/index.html']) assert.ok(!read(f).includes('testy-page.js'), f);
});
