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
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, byId };`, site);
const { PRACTICES, byId } = site.api;
const TYPES = ['shuffle', 'butterfly', 'leaves', 'steps', 'ground', 'jar', 'ret', 'pmr', 'circle', 'focus', 'cocoon'];
const light = Array.from(PRACTICES).filter(p => TYPES.includes(p.type));
const route = p => `/praktiki/${p.slug}/`;
const by = id => byId[id];
const visible = el => { for (let n = el; n && n.getAttribute; n = n.parentNode) if (n.hasAttribute('hidden')) return false; return true; };

const step = async h => { await h.settle(); h.timed(); h.frame(); h.frame(); await h.settle(); };
const open = async (p, options) => { const h = pageHarness(route(p), options); h.click('[data-launch]'); await step(h); return h; };
const body = h => h.$('#sheetBody');
const onIntro = h => h.$('#sheet').hidden && !h.$('.cover-card').hidden;
const back = async h => { h.history.back(); await step(h); };
const forward = async h => { h.history.go(1); await step(h); };
const type = (h, sel, value) => { const el = h.$(sel); el.value = value; el.dispatchEvent(new h.window.Event('input', { bubbles: true })); };
const GO = ['[data-done]', '[data-mark]', '[data-skip]', '[data-next]', '[data-begin]', '[data-finish]'];
const finish = async h => {
  for (let i = 0; i < 300 && !h.$('#sheetBody [data-again]') && !h.$('#sheetBody .shuf-end'); i++) {
    const b = h.$$(GO.map(s => `#sheetBody ${s}`).join(', ')).find(x => !x.disabled && visible(x));
    if (b) h.click(b);
    await step(h);
  }
  return h;
};

test('the eleven light practice pages are plain pages with their own script and no application template', () => {
  assert.deepEqual(light.map(p => p.type).sort(), [...TYPES].sort());
  for (const p of light) {
    const html = read(`praktiki/${p.slug}/index.html`);
    assert.doesNotMatch(html, /<template\b|app-template|data-scripts|id="main"/, p.slug);
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/light-page.js?v=${version}`], p.slug);
    for (const id of ['toast', 'pop', 'popScrim', 'globalSound', 'themeToggle', 'burger', 'menu', 'sheet', 'sheetBody']) assert.equal(html.split(`id="${id}"`).length, 2, `${p.slug} ${id}`);
    assert.match(html, /<div class="practice-stage run-stage" id="sheet" hidden>/, p.slug);
    assert.match(html, /<footer class="page-foot">/, p.slug);
    assert.match(html, /<h1 class="sh-h">/, p.slug);
    assert.match(html, /<details class="why how-details">/, p.slug);
    assert.match(html, new RegExp(`<a class="btn btn-primary btn-wide" href="/praktiki/${p.slug}/" data-launch>`), p.slug);
    const h = pageHarness(route(p));
    const card = h.$('[data-practice]');
    assert.equal(card.dataset.practice, p.id);
    assert.equal(card.dataset.title, p.title);
    const run = JSON.parse(card.dataset.run);
    assert.equal(run.type, p.type);
    assert.equal(run.outro, p.outro);
    assert.equal(run.doneTitle, p.doneTitle);
    if (p.type === 'steps') assert.deepEqual(run.steps, JSON.parse(JSON.stringify(p.steps)));
    else assert.equal(run.steps, undefined);
    if (p.type === 'shuffle') assert.deepEqual(run.others, { heavy: route(by('heavy')), cocoon: route(by('cocoon')) });
    else assert.equal(run.others, undefined);
    assert.equal(run.awake, (['breath', 'body', 'senses'].includes(p.kind) && p.type !== 'cocoon') || ['wave', 'timeout', 'shuffle', 'focus', 'start', 'evening', 'leaves'].includes(p.id), p.slug);
    assert.deepEqual(h.errors, [], p.slug);
  }
});

test('the light page script is bundled from the decoupled shell, player and runner modules only', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/light-page.js'], 'pages/light-page.js');
  const inputs = await bundleInputs(m.bundles['js/light-page.js']);
  assert.deepEqual(inputs, ['app/breath/views.js', 'app/core/device.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/loop.js', 'app/core/popup.js', 'app/core/storage.js', 'app/core/ui.js', 'app/practice/config.js', 'app/practice/controls.js', 'app/practice/done-screen.js', 'app/practice/rating.js', 'app/practice/screens.js', 'app/runners/butterfly.js', 'app/runners/circle.js', 'app/runners/cocoon.js', 'app/runners/focus.js', 'app/runners/ground.js', 'app/runners/jar.js', 'app/runners/leaves.js', 'app/runners/pmr.js', 'app/runners/ret.js', 'app/runners/shared-body.js', 'app/runners/shared-plant.js', 'app/runners/shuffle.js', 'app/runners/steps.js', 'app/shell/state.js', 'app/shell/steps.js', 'app/shell/view.js', 'audio.js', 'data/breath.js', 'data/catalog.js', 'data/practices.js', 'data/shelves.js', 'data/wheel.js', 'pages/back.js', 'pages/light-page.js', 'pages/practice-lists.js', 'pages/run-page.js']);
  assert.ok(!inputs.some(f => /^app\/(home|mine|sheet|catalog)\/|^app\/practice\/open\.js$|^app\/runners\/index\.js$|^app\/core\/(history|router|menu|lists|popup-history)\.js$/.test(f)));
  const code = read('js/light-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 240000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|vdoh-diary/);
  for (const f of ['index.html', 'moe/index.html', 'praktiki/tyazhest-i-teplo/index.html', 'praktiki/dlinnyj-vydoh/index.html', 'testy/trevoga/index.html']) assert.ok(!read(f).includes('light-page.js'), f);
});

test('the service worker precaches the page script; the stylesheet hides the footer on practice screens and darkens the page at night', () => {
  assert.ok(read('sw.js').includes('"/js/light-page.js":['));
  const css = read('css/style.css');
  assert.match(css, /body:has\(\.run-stage:not\(\[hidden\]\):not\(\[data-view="done"\]\)\) \.page-foot \{ display: none; \}/);
  assert.match(css, /body:has\(\.run-stage:not\(\[hidden\]\):not\(\[data-view="done"\]\)\) > main\.static-page \{ padding-bottom: 0; \}/);
  assert.match(css, /html:has\(\.run-stage\.night\) \{ --paper: #121211;/);
  assert.match(css, /\.run-stage\.night \.cover-done \{/);
});

test('Start opens the first screen inside the page with Back and Exit; system Back returns to the start screen', async () => {
  for (const p of light) {
    const h = pageHarness(route(p));
    const link = h.$('[data-launch]'), hero = h.$('.cover-hero'), card = h.$('[data-practice]');
    assert.equal(h.$('#sheet').hidden, true);
    const e = h.click(link);
    assert.equal(e.defaultPrevented, true, p.id);
    await step(h);
    assert.equal(h.context.location.pathname, route(p));
    assert.equal(h.history.length, 2, p.id);
    assert.equal(h.history.state.vdoh, 'sheet');
    assert.equal(h.history.state.vdohDepth, 2);
    assert.ok(!visible(hero) && !visible(card), p.id);
    assert.ok(visible(body(h).firstChild), p.id);
    assert.equal(h.$('#sheet').dataset.view, 'run');
    assert.equal(h.$('.practice-back-row [data-practice-back]').textContent, 'Назад', p.id);
    assert.equal(h.$('.practice-back-row [data-practice-exit]').textContent, 'Выход', p.id);
    assert.equal(h.$('.practice-back-row a'), null);
    await back(h);
    assert.ok(onIntro(h), p.id);
    assert.ok(visible(hero) && visible(card), p.id);
    assert.equal(body(h).innerHTML, '');
    assert.equal(h.$('#sheet').dataset.view, undefined);
    assert.equal(h.document.activeElement, h.$('[data-launch]'));
    for (let i = 0; i < 3; i++) h.frame();
    assert.equal(h.raf.size, 0, `${p.id}: практика остановлена`);
    if (h.wake.includes('on')) assert.equal(h.wake.at(-1), 'off', `${p.id}: экран больше не держится`);
    h.click('[data-launch]'); await step(h);
    assert.equal(h.history.length, 2, p.id);
    h.click('[data-practice-back]'); await step(h);
    assert.ok(onIntro(h), `${p.id}: «Назад» с первого шага`);
    assert.equal(h.history.state, null);
    h.click('[data-launch]'); await step(h);
    h.click('[data-practice-exit]'); await step(h);
    assert.ok(onIntro(h), `${p.id}: «Выход»`);
    assert.equal(h.history.state, null);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('a modified click on Start is left to the browser', () => {
  const p = light.find(x => x.type === 'ground');
  const h = pageHarness(route(p));
  for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
    assert.equal(h.click('[data-launch]', init).defaultPrevented, false);
    assert.equal(h.$('#sheet').hidden, true);
  }
  assert.equal(h.$('[data-launch]').getAttribute('href'), `/praktiki/${p.slug}/`);
});

test('every practice runs to its finish screen with the title, outro and favourite button', async () => {
  for (const p of light.filter(x => !['focus', 'circle'].includes(x.type))) {
    const h = await open(p);
    await finish(h);
    const done = h.$('#sheetBody [data-again]') || h.$('#sheetBody .shuf-end');
    assert.ok(done, p.id);
    assert.equal(h.$('#sheet').dataset.view, 'done', p.id);
    const text = body(h).textContent;
    if (p.type === 'shuffle') assert.match(text, /Спокойной ночи/);
    else { assert.ok(text.includes(p.doneTitle || 'Готово'), p.id); assert.ok(text.includes(p.outro), p.id); }
    assert.equal(h.$('#sheet').classList.contains('night'), ['shuffle', 'cocoon'].includes(p.type), `${p.id}: ночная тема`);
    assert.ok(visible(h.$('.page-foot')), p.id);
    h.click('#sheetBody [data-fav]'); await h.settle();
    assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), [p.id], p.id);
    assert.equal(h.$('#sheetBody [data-fav]').disabled, true);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('system Back walks the steps of the shake, then returns to the start screen; Forward restores them', async () => {
  const p = light.find(x => x.type === 'steps');
  const h = await open(p);
  const first = body(h).textContent;
  h.click('#sheetBody [data-next]'); await step(h);
  h.click('#sheetBody [data-next]'); await step(h);
  assert.equal(h.stack.length, 4);
  assert.equal(h.history.state.vdohDepth, 4);
  const third = body(h).textContent;
  assert.notEqual(third, first);
  await back(h);
  assert.notEqual(body(h).textContent, third);
  await back(h);
  assert.equal(body(h).textContent, first);
  await back(h);
  assert.ok(onIntro(h));
  await forward(h);
  assert.ok(!h.$('#sheet').hidden);
  assert.equal(body(h).textContent, first);
  await forward(h); await forward(h);
  assert.equal(body(h).textContent, third);
  h.click('#sheetBody [data-practice-exit]'); await step(h);
  assert.ok(onIntro(h));
  assert.equal(h.history.state, null);
  assert.deepEqual(h.errors, []);
});

test('the finish screen: «Повторить» starts again, Back from it returns to the last step', async () => {
  const p = light.find(x => x.type === 'ret');
  const h = await open(p);
  await finish(h);
  assert.ok(h.$('#sheetBody [data-felt-box]'));
  h.click('#sheetBody [data-felt="up"]');
  assert.match(h.$('#sheetBody [data-felt-note]').textContent, /Запомни/);
  const depth = h.history.state.vdohDepth;
  h.click('#sheetBody [data-again]'); await step(h);
  assert.equal(h.$('#sheet').dataset.view, 'run');
  assert.ok(!h.$('#sheetBody [data-again]'));
  assert.ok(h.history.state.vdohDepth >= depth);
  assert.deepEqual(h.errors, []);
});

test('the before and after rating works on the page like in the application', async () => {
  for (const p of light.filter(x => ['butterfly', 'pmr'].includes(x.type))) {
    const h = await open(p);
    assert.match(body(h).textContent, /Насколько сильны сейчас тревога или напряжение/);
    type(h, '#sheetBody .sl-in', '7');
    h.click('#sheetBody [data-begin]'); await step(h);
    await finish(h);
    const after = h.$('#sheetBody [data-after]');
    assert.ok(after, p.id);
    assert.match(after.textContent, /теперь/);
    type(h, '#sheetBody [data-after] .sl-in', '3');
    h.timed(); await step(h);
    assert.match(h.$('#sheetBody [data-result]').textContent, /Было 7, стало 3/);
    h.click('#sheetBody [data-skip-after]');
    assert.equal(h.$('#sheetBody [data-after]'), null);
    h.click('#sheetBody [data-again]'); await step(h);
    assert.match(body(h).textContent, /Насколько сильны сейчас/);
    assert.equal(h.$('#sheetBody .sl.unset') !== null, true, `${p.id}: оценка сброшена`);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('shuffle: the settings are saved, the finish offers five more minutes, other practices and favourite', async () => {
  const p = light.find(x => x.type === 'shuffle');
  const h = await open(p);
  const assigned = [];
  h.context.location.assign = url => assigned.push(url);
  assert.match(body(h).textContent, /Настрой практику/);
  h.click('#sheetBody [data-shuf="min"][data-v="20"]');
  assert.equal(JSON.parse(h.store.get('vdoh-shuf')).min, 20);
  h.click('#sheetBody [data-begin]'); await step(h);
  assert.match(h.$('.practice-name').textContent, /Перетасовка|мысл/i);
  await finish(h);
  assert.ok(h.$('#sheetBody .shuf-end'));
  assert.ok(h.$('#sheet').classList.contains('night'));
  h.click('#sheetBody [data-other="heavy"]');
  h.click('#sheetBody [data-other="cocoon"]');
  assert.deepEqual(assigned, [route(by('heavy')), route(by('cocoon'))]);
  h.click('#sheetBody [data-extend]'); await step(h);
  assert.ok(!h.$('#sheetBody .shuf-end'));
  assert.equal(h.$('#sheet').dataset.view, 'run');
  await finish(h);
  h.click('#sheetBody [data-close]'); await step(h);
  assert.ok(onIntro(h));
  assert.equal(h.$('#sheet').classList.contains('night'), false);
  assert.match(h.$('.p-facts .tag').textContent, /20/);
  assert.deepEqual(h.errors, []);
});

test('the sound button and the screen lock follow the practice: awake only while it runs', async () => {
  const p = light.find(x => x.type === 'leaves');
  const h = pageHarness(route(p));
  assert.deepEqual(h.wake, []);
  h.click('[data-launch]'); await step(h);
  assert.deepEqual(h.wake, ['on']);
  h.click('#sheetBody [data-done]'); await step(h);
  assert.deepEqual(h.wake, ['on', 'off']);
  assert.ok(h.$('#sheetBody [data-again]'));
  const cocoon = light.find(x => x.type === 'cocoon');
  const c = await open(cocoon);
  assert.deepEqual(c.wake, [], 'кокон не держит экран');
});

test('cocoon is dark on the page while it runs and the page turns light again on the start screen', async () => {
  const p = light.find(x => x.type === 'cocoon');
  const h = await open(p);
  h.click('#sheetBody [data-next]'); await step(h);
  assert.ok(h.$('#sheet').classList.contains('night'));
  await back(h); await back(h);
  assert.ok(onIntro(h));
  assert.equal(h.$('#sheet').classList.contains('night'), false);
  assert.deepEqual(h.errors, []);
});

test('circle keeps the typed text when going back through history', async () => {
  const p = light.find(x => x.type === 'circle');
  const h = await open(p);
  type(h, '#cf', 'A\nB\nC');
  h.click('#sheetBody [data-next]'); await step(h);
  assert.match(body(h).textContent, /Забота 1 из 3/);
  await back(h);
  assert.equal(h.$('#cf').value, 'A\nB\nC');
  await forward(h);
  assert.match(body(h).textContent, /Забота 1 из 3/);
  assert.deepEqual(h.errors, []);
});

test('focus: a sprint left in storage is offered on the start screen and can be dropped', async () => {
  const p = light.find(x => x.type === 'focus');
  const run = { v: 1, len: 25, task: 'Отчёт', returns: 0, n: 0, end: null, rem: 600000 };
  const h = pageHarness(route(p), { storage: { 'vdoh-focus-run': JSON.stringify(run) } });
  assert.match(h.$('.focus-live').textContent, /Спринт на паузе: осталось 10:00/);
  assert.equal(h.$('[data-launch]').textContent, 'Вернуться к спринту');
  h.click('[data-focus-drop]');
  assert.equal(h.$('.focus-live'), null);
  assert.equal(h.store.has('vdoh-focus-run'), false);
  assert.equal(h.$('[data-launch]').textContent, 'Начать практику');
  const clean = pageHarness(route(p));
  assert.equal(clean.$('.focus-live'), null);
  clean.click('[data-launch]'); await step(clean);
  assert.match(body(clean).textContent, /Над чем работаешь/);
  assert.deepEqual(clean.errors, []);
});

test('favourite, hiding and sharing work on the start screen without the application', async () => {
  const p = light.find(x => x.type === 'ground');
  const h = pageHarness(route(p), { share: false });
  await h.settle();
  h.click('[data-static-fav]'); await h.settle();
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), [p.id]);
  h.click('[data-static-hide]'); await h.settle();
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), [p.id]);
  assert.match(h.$('[data-static-status]').innerHTML, /Скрытые практики/);
  h.click('[data-static-share]'); await h.settle();
  assert.equal(h.copied.length, 1);
  assert.ok(h.copied[0].endsWith(route(p)));
  const b = pageHarness(route(p), { blocked: true });
  assert.equal(b.$('[data-static-fav]').disabled, true);
  b.click('[data-launch]'); await step(b);
  assert.ok(!b.$('#sheet').hidden);
});
