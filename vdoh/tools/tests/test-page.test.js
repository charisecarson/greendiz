const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pageHarness = require('./helpers/page-dom.cjs');
const { bundleInputs, manifest } = require('../build.js');
const root = path.resolve(__dirname, '../../site');
const SRC = path.resolve(__dirname, '../../src');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const version = read('sw.js').match(/vdoh-v(\d+)/)[1];

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { TESTS, TEST_ORDER, byId, GLYPH };`, site);
const { TESTS, TEST_ORDER, byId, GLYPH } = site.api;
const route = k => `/testy/${TESTS[k].slug}/`;
const COUPLED = /^app\/(home|mine|sheet|catalog)\/|^app\/tests\/shelf\.js$|^app\/core\/(history|router|menu|lists|limits|theme|install|popup-history)\.js$|^app\/practice\/|^app\/runners\/|^data\/(steps|practices|catalog|practice-meta|exercises)\.js$/;
const FALLBACK = ['exhale', 'ground', 'dump'];
const recIds = (v, out = new Set()) => { if (Array.isArray(v)) v.forEach(x => recIds(x, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'rec' && Array.isArray(x)) x.forEach(id => out.add(id)); else recIds(x, out); } return out; };

const step = async h => { await h.settle(); h.timed(); h.frame(); h.frame(); await h.settle(); };
const open = async (k, options) => { const h = pageHarness(route(k), options); h.click('[data-launch]'); await step(h); return h; };
const answer = async (h, v = 0) => { const b = h.$$('#sheetBody .answers [data-v]'); assert.ok(b.length, 'нет вариантов'); h.click(b[Math.min(v, b.length - 1)]); await step(h); };
const finish = async (h, v = 0) => { for (let i = 0; i < 40 && !h.$('#sheetBody [data-again]') && !h.$('.confirm'); i++) await answer(h, v); return h; };
const mine = h => h.$$('#sheetBody .msg.me').length;
const back = async h => { h.history.back(); await step(h); };
const forward = async h => { h.history.go(1); await step(h); };
const onIntro = h => h.$('#sheet').hidden && !h.$('.cover-card').hidden;

test('the five test pages are plain pages with their own script and no application template', () => {
  assert.equal(TEST_ORDER.length, 5);
  for (const k of TEST_ORDER) {
    const html = read(`testy/${TESTS[k].slug}/index.html`);
    assert.doesNotMatch(html, /<template\b|app-template|data-scripts|js\/entry\.js|js\/app\.js|js\/data\.js|id="main"/, k);
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/test-page.js?v=${version}`], k);
    for (const id of ['toast', 'pop', 'popScrim', 'sheet', 'sheetBody', 'sheetProg', 'sheetSound', 'sheetBack', 'sheetTitle', 'sheetFav']) assert.equal(html.split(`id="${id}"`).length, 2, `${k} ${id}`);
    assert.ok(!html.includes('<symbol'), `${k}: спрайт кота вставляет скрипт при запуске чата`);
    assert.match(html, /<div class="practice-stage test-stage" id="sheet" hidden>/, k);
    assert.match(html, /<a class="btn btn-primary btn-wide" href="\/testy\/[\w-]+\/" data-launch>Пройти тест<\/a>/, k);
    const h = pageHarness(route(k));
    assert.deepEqual(h.errors, [], k);
    assert.equal(h.$('h1.sh-h').textContent, TESTS[k].title);
    assert.ok(onIntro(h), k);
    assert.ok(h.$('.art-body h2'), k);
    const card = h.$('[data-test-page]');
    assert.equal(card.dataset.testPage, k);
    const data = JSON.parse(card.dataset.run);
    const ids = [...recIds(TESTS[k]), ...FALLBACK].filter(id => byId[id]);
    assert.deepEqual(Object.keys(data).sort(), [...new Set(ids)].sort(), k);
    for (const id of ids) {
      const p = byId[id];
      assert.deepEqual({ ...data[id], time: undefined }, { id, title: p.title, slug: p.slug, href: `/praktiki/${p.slug}/`, glyph: GLYPH[id], time: undefined }, `${k} ${id}`);
      assert.ok(data[id].time, `${k} ${id}`);
    }
  }
  assert.ok(read('sw.js').includes('"/js/test-page.js":['));
});

test('the footer is hidden only while the chat is on screen, and the answer area keeps its reserved height', () => {
  const css = read('css/style.css');
  assert.match(css, /body:has\(\.test-stage \.chat-screen\) \.page-foot \{ display: none; \}/);
  assert.match(css, /body:has\(\.test-stage \.chat-screen\) > main\.static-page \{ padding-bottom: 0; \}/);
  const run = fs.readFileSync(path.join(SRC, 'app/tests/run.js'), 'utf8');
  assert.match(run, /const holdHeight = \(\) => \{ reserved = Math\.max\(reserved, ans\.offsetHeight\); ans\.style\.minHeight = reserved \+ 'px'; \};/);
  assert.match(run, /\[\.\.\.\(T\.pre \? \[T\.pre\.a\] : \[\]\), T\.scale\]\.forEach\(opts => \{ ans\.innerHTML = pills\(opts\); holdHeight\(\); \}\);/);
});

test('the test page script is bundled from the decoupled shell and test modules only', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/test-page.js'], 'pages/test-page.js');
  const inputs = await bundleInputs(m.bundles['js/test-page.js']);
  assert.deepEqual(inputs, ['app/breath/views.js', 'app/core/device.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/popup.js', 'app/core/storage.js', 'app/core/ui.js', 'app/shell/state.js', 'app/shell/steps.js', 'app/shell/view.js', 'app/tests/ava.js', 'app/tests/chat.js', 'app/tests/env.js', 'app/tests/results.js', 'app/tests/run.js', 'audio.js', 'data/breath.js', 'data/tests.js', 'pages/back.js', 'pages/test-page.js']);
  for (const f of inputs) assert.doesNotMatch(f, COUPLED, f);
  const parts = m.scripts['js/app.js'].parts;
  assert.ok(parts.indexOf('app/tests/env.js') < parts.indexOf('app/tests/shelf.js'));
  const code = read('js/test-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 120000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|function renderTests|PRACTICES\b|vdoh-diary|const RUNNERS|Квадратное дыхание/);
  for (const f of ['index.html', 'moe/index.html', 'praktiki/5-4-3-2-1/index.html', 'praktiki/dlinnyj-vydoh/index.html', 'testy/index.html']) assert.ok(!read(f).includes('test-page.js'), f);
  const run = fs.readFileSync(path.join(SRC, 'app/tests/run.js'), 'utf8');
  assert.match(run, /export const FALLBACK_RECS = \['exhale', 'ground', 'dump'\];/);
});

test('every test runs to a saved result with practice links on its page', async () => {
  for (const k of TEST_ORDER) {
    const h = await open(k);
    assert.ok(!h.$('#sheet').hidden && h.$('.cover-card').hidden, k);
    await finish(h);
    assert.ok(h.$('#sheetBody .res-ring'), k);
    const saved = JSON.parse(h.store.get('vdoh-results'))[k];
    assert.equal(saved.length, 1, k);
    const data = JSON.parse(h.$('[data-test-page]').dataset.run);
    const recs = h.$$('#sheetBody .rec-list .rec');
    assert.ok(recs.length >= 1 && recs.length <= 3, k);
    for (const r of recs) {
      assert.equal(r.tagName, 'A', k);
      assert.equal(r.getAttribute('href'), data[r.dataset.rec].href, k);
      assert.match(r.getAttribute('href'), /^\/praktiki\/[\w-]+\/$/);
    }
    assert.equal(h.$('#sheetBody a.link-btn[href="/testy/"]').textContent, 'Другие тесты');
    assert.deepEqual(h.errors, [], k);
  }
});

test('system Back walks the questions, then returns to the start screen; Forward restores them', async () => {
  const h = await open('anxiety');
  const start = h.stack.length;
  assert.equal(h.history.state.vdoh, 'sheet');
  await answer(h); await answer(h); await answer(h);
  assert.equal(mine(h), 3);
  assert.equal(h.stack.length, start + 3);
  await back(h);
  assert.equal(mine(h), 2);
  assert.ok(h.$('#sheetBody .answers [data-v]'));
  await forward(h);
  assert.equal(mine(h), 3);
  await back(h); await back(h); await back(h);
  assert.equal(mine(h), 0);
  assert.ok(!h.$('#sheet').hidden);
  await back(h);
  assert.ok(onIntro(h));
  assert.equal(h.$('#sheetBody').innerHTML, '');
  assert.equal(h.document.activeElement, h.$('[data-launch]'));
  await forward(h);
  assert.ok(!h.$('#sheet').hidden);
  assert.equal(mine(h), 0);
  assert.ok(h.$('#sheetBody .answers [data-v]'));
  assert.deepEqual(h.errors, []);
});

test('tapping an own answer goes back through history to that question', async () => {
  const h = await open('stress');
  await answer(h, 1); await answer(h, 2); await answer(h, 3);
  const at = h.stack.length;
  h.click(h.$$('#sheetBody .msg.me .bubble')[1]); await step(h);
  assert.equal(mine(h), 1);
  assert.equal(h.stack.length, at);
  await answer(h, 0);
  assert.equal(mine(h), 2);
  assert.equal(h.$$('#sheetBody .msg.me .bubble')[1].textContent, TESTS.stress.scale[0][0]);
  assert.deepEqual(h.errors, []);
});

test('from the result Back returns to the last question, Forward to the result, and «Пройти заново» starts a new run', async () => {
  const h = await open('depression');
  await finish(h, 2);
  const n = TESTS.depression.items.length;
  assert.ok(h.$('#sheetBody [data-again]'));
  await back(h);
  assert.equal(mine(h), n - 1);
  assert.ok(h.$('#sheetBody .answers [data-v]'));
  await forward(h);
  assert.ok(h.$('#sheetBody .res-ring') && h.$('#sheetBody [data-again]'));
  assert.equal(JSON.parse(h.store.get('vdoh-results')).depression.length, 1);
  h.click('#sheetBody [data-again]'); await step(h);
  assert.equal(mine(h), 0);
  assert.ok(h.$('#sheetBody .answers [data-v]'));
  await back(h);
  assert.ok(h.$('#sheetBody [data-again]'));
  assert.deepEqual(h.errors, []);
});

test('results keep their history, the limit of 12 and hidden practices on the page', async () => {
  const t0 = Date.UTC(2026, 9, 1);
  const twelve = Array.from({ length: 12 }, (_, i) => ({ t: t0 + i * 864e5, v: 10 + i }));
  let h = await open('anxiety', { storage: { 'vdoh-results': JSON.stringify({ anxiety: twelve.slice(0, 2) }) } });
  await finish(h);
  assert.ok(h.$('#sheetBody .thist-chart'));
  assert.ok(h.$('#sheetBody .res-hist'));
  assert.equal(JSON.parse(h.store.get('vdoh-results')).anxiety.length, 3);

  h = await open('anxiety', { storage: { 'vdoh-results': JSON.stringify({ anxiety: twelve }) } });
  await finish(h);
  assert.ok(h.$('.confirm'));
  h.click('.confirm [data-confirm-ok]'); await step(h);
  let list = JSON.parse(h.store.get('vdoh-results')).anxiety;
  assert.equal(list.length, 12);
  assert.ok(!list.some(x => x.t === t0));
  assert.ok(h.$('#sheetBody .res-ring'));
  assert.equal(h.$('#sheetBody [data-res-unsaved]').hidden, true);

  h = await open('anxiety', { storage: { 'vdoh-results': JSON.stringify({ anxiety: twelve }) } });
  await finish(h);
  h.click('.confirm [data-confirm-no]'); await step(h);
  list = JSON.parse(h.store.get('vdoh-results')).anxiety;
  assert.deepEqual(list.map(x => x.t), twelve.map(x => x.t));
  assert.equal(h.$('#sheetBody [data-res-unsaved]').hidden, false);

  const first = (await finish(await open('anxiety', { storage: {} }), 3)).$('#sheetBody .rec').dataset.rec;
  h = await open('anxiety', { storage: { 'vdoh-hidden': JSON.stringify([first]) } });
  await finish(h, 3);
  assert.ok(!h.$$('#sheetBody .rec').some(r => r.dataset.rec === first));
  assert.deepEqual(h.errors, []);
});

test('«Где получить помощь» leads to the help section of the home page', async () => {
  const h = await open('anxiety');
  const went = [];
  h.context.location.assign = url => went.push(url);
  await finish(h, 3);
  h.click('#sheetBody [data-help]');
  assert.deepEqual(went, ['/#help']);
});

test('the chat inserts the cat sprite once, and it matches the symbol on the home page', async () => {
  const home = read('index.html').match(/<symbol id="ava" viewBox[\s\S]*?<\/symbol>/)[0];
  const sandbox = {};
  vm.runInNewContext(fs.readFileSync(path.join(SRC, 'app/tests/ava.js'), 'utf8').replace('export const', 'this.'), sandbox);
  assert.equal(sandbox.AVA_SYMBOL, home);
  const h = await open('anxiety');
  assert.equal(h.$$('symbol#ava').length, 1);
});
