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
const TYPES = ['voice', 'dump', 'bodymap', 'needs', 'compass'];
const LINKS = { dump: ['start'], compass: ['voice'] };
const pages = Array.from(PRACTICES).filter(p => TYPES.includes(p.type));
const of = type => pages.find(p => p.type === type);
const route = p => `/praktiki/${p.slug}/`;
const visible = el => { for (let n = el; n && n.getAttribute; n = n.parentNode) if (n.hasAttribute('hidden')) return false; return true; };

const step = async h => { await h.settle(); h.timed(); h.frame(); h.frame(); await h.settle(); };
const open = async (p, options) => { const h = pageHarness(route(p), options); h.click('[data-launch]'); await step(h); return h; };
const body = h => h.$('#sheetBody');
const onIntro = h => h.$('#sheet').hidden && !h.$('.cover-card').hidden;
const back = async h => { h.history.back(); await step(h); };
const forward = async h => { h.history.go(1); await step(h); };
const type = (h, sel, value) => { const el = h.$(sel); el.value = value; el.dispatchEvent(new h.window.Event('input', { bubbles: true })); };
const tap = async (h, sel) => { h.click(sel); await step(h); };
const assigning = h => { const urls = []; h.context.location.assign = url => urls.push(url); return urls; };

test('the five practice pages with storage are plain pages with their own script and no application template', () => {
  assert.deepEqual(pages.map(p => p.type).sort(), [...TYPES].sort());
  for (const p of pages) {
    const html = read(`praktiki/${p.slug}/index.html`);
    assert.doesNotMatch(html, /<template\b|app-template|data-scripts|id="main"/, p.slug);
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/store-page.js?v=${version}`], p.slug);
    for (const id of ['toast', 'pop', 'popScrim', 'globalSound', 'themeToggle', 'burger', 'menu', 'sheet', 'sheetBody']) assert.equal(html.split(`id="${id}"`).length, 2, `${p.slug} ${id}`);
    assert.match(html, /<div class="practice-stage run-stage" id="sheet" hidden>/, p.slug);
    assert.match(html, /<footer class="page-foot">/, p.slug);
    assert.match(html, /<h1 class="sh-h">/, p.slug);
    assert.match(html, /<details class="why how-details">/, p.slug);
    assert.match(html, new RegExp(`<a class="btn btn-primary btn-wide" href="/praktiki/${p.slug}/" data-launch>`), p.slug);
    const h = pageHarness(route(p));
    const card = h.$('[data-practice]');
    assert.equal(card.dataset.practice, p.id);
    const run = JSON.parse(card.dataset.run);
    assert.equal(run.type, p.type);
    assert.equal(run.outro, p.outro);
    assert.equal(run.doneTitle, p.doneTitle);
    assert.equal(run.others, undefined);
    if (LINKS[p.type]) assert.deepEqual(Object.keys(run.links), LINKS[p.type], p.slug);
    else assert.equal(run.links, undefined, p.slug);
    for (const [id, x] of Object.entries(run.links || {})) {
      assert.equal(x.href, route(byId[id]));
      assert.equal(x.title, byId[id].title);
      assert.ok(x.glyph && x.time, id);
    }
    assert.deepEqual(h.errors, [], p.slug);
  }
});

test('the store page script is bundled from decoupled modules only and is loaded by these five pages only', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/store-page.js'], 'pages/store-page.js');
  const inputs = await bundleInputs(m.bundles['js/store-page.js']);
  for (const f of ['app/runners/voice.js', 'app/runners/dump.js', 'app/runners/bodymap.js', 'app/runners/needs.js', 'app/runners/compass.js', 'app/runners/shared-tasks.js', 'app/practice/env.js', 'app/core/limits.js', 'app/tests/results.js', 'pages/run-page.js', 'pages/back.js', 'pages/practice-lists.js']) assert.ok(inputs.includes(f), f);
  assert.ok(!inputs.some(f => /^app\/(home|mine|sheet|catalog)\/|^app\/practice\/open\.js$|^app\/runners\/(index|shared-flow)\.js$|^app\/tests\/(run|shelf)\.js$|^app\/core\/(history|router|menu|lists|popup-history|theme)\.js$/.test(f)), inputs.join(' '));
  const code = read('js/store-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 240000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|function mineGo|vdoh-diary/);
  const light = await bundleInputs(m.bundles['js/light-page.js']);
  for (const f of ['app/runners/voice.js', 'app/runners/dump.js', 'app/runners/bodymap.js', 'app/runners/needs.js', 'app/runners/compass.js']) assert.ok(!light.includes(f), `light-page без ${f}`);
  for (const f of ['index.html', 'moe/index.html', 'praktiki/tyazhest-i-teplo/index.html', 'praktiki/dlinnyj-vydoh/index.html', 'praktiki/zazemlenie/index.html', 'testy/trevoga/index.html']) if (fs.existsSync(path.join(root, f))) assert.ok(!read(f).includes('store-page.js'), f);
  assert.ok(read('sw.js').includes('"/js/store-page.js":['));
});

test('Start opens the first screen inside the page; Back, Exit and system Back return to the start screen', async () => {
  for (const p of pages) {
    const h = pageHarness(route(p));
    const hero = h.$('.cover-hero'), card = h.$('[data-practice]');
    const e = h.click('[data-launch]');
    assert.equal(e.defaultPrevented, true, p.id);
    await step(h);
    assert.equal(h.history.state.vdohDepth, 2, p.id);
    assert.ok(!visible(hero) && !visible(card), p.id);
    assert.ok(visible(body(h).firstChild), p.id);
    assert.equal(h.$('#sheet').dataset.view, 'run');
    assert.equal(h.$('.practice-back-row [data-practice-back]').textContent, 'Назад', p.id);
    assert.equal(h.$('.practice-back-row [data-practice-exit]').textContent, 'Выход', p.id);
    await back(h);
    assert.ok(onIntro(h), p.id);
    assert.equal(body(h).innerHTML, '');
    assert.equal(h.document.activeElement, h.$('[data-launch]'));
    h.click('[data-launch]'); await step(h);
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

test('voice: typed text survives system Back and Forward, the phrase is saved, the finish screen and favourite work', async () => {
  const p = of('voice');
  const h = await open(p);
  type(h, '#criticField', 'Ничего не выходит');
  await tap(h, '#sheetBody [data-next]');
  assert.match(body(h).textContent, /Ладонь на сердце/);
  await back(h);
  assert.equal(h.$('#criticField').value, 'Ничего не выходит');
  await forward(h);
  assert.match(body(h).textContent, /Ладонь на сердце/);
  for (let i = 0; i < 3; i++) await tap(h, '#sheetBody [data-next]');
  type(h, '#friendField', 'Ты стараешься');
  await tap(h, '#sheetBody [data-next]');
  assert.match(body(h).textContent, /Прочитай это медленно/);
  await tap(h, '#sheetBody [data-save]');
  assert.deepEqual(JSON.parse(h.store.get('vdoh-voice')), ['Ты стараешься']);
  assert.equal(h.$('#sheetBody [data-save]').textContent, 'Сохранено');
  assert.match(h.$('#toast').textContent, /сохранена/);
  await tap(h, '#sheetBody [data-done]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.ok(body(h).textContent.includes(p.outro));
  assert.ok(visible(h.$('.page-foot')));
  h.click('#sheetBody [data-fav]'); await h.settle();
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), [p.id]);
  assert.deepEqual(h.errors, []);
});

test('the save limit asks before replacing the oldest record; Cancel keeps the records', async () => {
  const p = of('voice');
  const full = Array.from({ length: 20 }, (_, i) => `Фраза ${i}`);
  for (const yes of [true, false]) {
    const h = await open(p, { storage: { 'vdoh-voice': JSON.stringify(full) } });
    h.click('#sheetBody [data-nowrite]'); await step(h);
    for (let i = 0; i < 3; i++) await tap(h, '#sheetBody [data-next]');
    type(h, '#friendField', 'Новая');
    await tap(h, '#sheetBody [data-next]');
    await tap(h, '#sheetBody [data-save]');
    assert.equal(h.$('.confirm [data-confirm-ok]').textContent, 'Заменить старейшую');
    await tap(h, yes ? '.confirm [data-confirm-ok]' : '.confirm [data-confirm-no]');
    assert.equal(h.$('.confirm'), null);
    const list = JSON.parse(h.store.get('vdoh-voice'));
    assert.equal(list.length, 20);
    assert.equal(list[0] === 'Новая', yes);
    assert.ok(!body(h).hidden && /Прочитай это медленно/.test(body(h).textContent), 'шаг остался на месте');
    assert.deepEqual(h.errors, []);
  }
});

test('saved records are offered on the start screen as a link to «Моё»', async () => {
  for (const [type, key, title, group] of [['voice', 'vdoh-voice', 'Фразы поддержки', 'voice'], ['bodymap', 'vdoh-bodymaps', 'Карты тела', 'bodymap'], ['dump', 'vdoh-dumps', 'Выгрузки мыслей', 'dump_']]) {
    const p = of(type);
    assert.equal(pageHarness(route(p)).$('[data-view-saved]'), null, type);
    const h = pageHarness(route(p), { storage: { [key]: JSON.stringify([type === 'voice' ? 'x' : { t: 1 }]) } });
    const urls = assigning(h);
    const box = h.$('[data-view-saved]').closest('.saved');
    assert.equal(box.querySelector('h3').textContent, title);
    assert.equal(box.previousElementSibling, h.$('.acc'), type);
    h.click('[data-view-saved]');
    assert.deepEqual(urls, [`/moe/saved/${group}/`]);
    h.click('[data-launch]'); await step(h);
    await back(h);
    assert.equal(h.$$('[data-view-saved]').length, 1, `${type}: блок не дублируется`);
    assert.deepEqual(h.errors, [], type);
  }
  assert.equal(pageHarness(route(of('needs'))).$('[data-view-saved]'), null);
});

const dumpRun = async (h, lines) => {
  type(h, '#dumpField', lines.join('\n'));
  await tap(h, '#sheetBody [data-next]');
  await tap(h, '#sheetBody [data-skip]');
  for (let i = 0; i < lines.length; i++) await tap(h, '#sheetBody [data-k="do"]');
  if (lines.length > 1) await tap(h, '#sheetBody [data-i="0"]');
  type(h, '#dumpStep', 'Открыть файл');
  await tap(h, '#sheetBody [data-next]');
};

test('dump: the plan is saved once, Back and Forward keep the list, the finish links to the next practice page', async () => {
  const p = of('dump'), start = byId.start;
  const h = await open(p);
  type(h, '#dumpField', 'Отчёт\nВрач');
  await tap(h, '#sheetBody [data-next]');
  await back(h);
  assert.equal(h.$('#dumpField').value, 'Отчёт\nВрач');
  await forward(h);
  await back(h);
  await dumpRun(h, ['Отчёт', 'Врач']);
  assert.match(body(h).textContent, /Твой план/);
  assert.match(h.$('#sheetBody [data-saved]').textContent, /Сохранено в «Моё → Выгрузки мыслей»/);
  await back(h); await forward(h);
  const saved = JSON.parse(h.store.get('vdoh-dumps'));
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0].items.map(x => x.t), ['Отчёт', 'Врач']);
  assert.equal(saved[0].items[0].s, 'Открыть файл');
  await tap(h, '#sheetBody [data-done]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  const rec = h.$('#sheetBody a.rec');
  assert.ok(rec, 'ссылка на следующую практику');
  assert.equal(rec.getAttribute('href'), route(start));
  assert.match(rec.textContent, new RegExp(start.title));
  assert.match(rec.textContent, /первый шаг по первому делу/);
  assert.equal(h.$$('#sheetBody button.rec').length, 0);
  assert.deepEqual(h.errors, []);
  const hidden = await open(p, { storage: { 'vdoh-hidden': JSON.stringify(['start']) } });
  await dumpRun(hidden, ['Отчёт']);
  await tap(hidden, '#sheetBody [data-done]');
  assert.ok(hidden.$('#sheetBody [data-again]'));
  assert.equal(hidden.$('#sheetBody .rec'), null, 'скрытая практика не предлагается');
  assert.deepEqual(hidden.errors, []);
});

test('needs: the result is stored once in the test history and Back from it returns to the questions', async () => {
  const p = of('needs');
  const h = await open(p);
  for (let g = 0; g < 50 && !h.$('#sheetBody .needs-map'); g++) {
    for (const q of [...new Set(h.$$('#sheetBody [data-q]').map(b => b.dataset.q))]) h.click(`#sheetBody [data-q="${q}"][data-a="2"]`);
    await step(h);
  }
  assert.ok(h.$('#sheetBody .needs-map'));
  const res = () => JSON.parse(h.store.get('vdoh-results')).needs;
  assert.equal(res().length, 1);
  await back(h);
  assert.ok(h.$('#sheetBody [data-q]'));
  await forward(h);
  assert.ok(h.$('#sheetBody .needs-map'));
  assert.equal(res().length, 1, 'возврат не записывает повторно');
  await tap(h, '#sheetBody [data-done]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.ok(body(h).textContent.includes(p.doneTitle || 'Готово'));
  assert.deepEqual(h.errors, []);
});

test('bodymap: a marked zone is saved on the device', async () => {
  const p = of('bodymap');
  const h = await open(p);
  await tap(h, '#sheetBody [data-whole]');
  await tap(h, '#sheetBody [data-s]');
  await tap(h, '#sheetBody [data-ok]');
  await tap(h, '#sheetBody [data-result]');
  await tap(h, '#sheetBody [data-save]');
  const maps = JSON.parse(h.store.get('vdoh-bodymaps'));
  assert.equal(maps.length, 1);
  assert.deepEqual(Object.keys(maps[0].m), ['whole']);
  await tap(h, '#sheetBody [data-done]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.deepEqual(h.errors, []);
});

test('compass: the shame branch leads to the support voice page; the situation text survives Back', async () => {
  const p = of('compass');
  const h = await open(p);
  const urls = assigning(h);
  type(h, '#guiltField', 'Сорвался');
  await tap(h, '#sheetBody [data-next]');
  await back(h);
  assert.equal(h.$('#guiltField').value, 'Сорвался');
  await tap(h, '#sheetBody [data-next]');
  await tap(h, '#sheetBody [data-a="1"]');
  assert.match(body(h).textContent, /Стыд за себя/);
  assert.match(body(h).textContent, /Сорвался/);
  await tap(h, '#sheetBody [data-voice]');
  assert.deepEqual(urls, [route(byId.voice)]);
  await tap(h, '#sheetBody [data-done]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.deepEqual(h.errors, []);
});

test('the footer is hidden on practice steps and visible on the start and finish screens', () => {
  const css = read('css/style.css');
  assert.match(css, /body:has\(\.run-stage:not\(\[hidden\]\):not\(\[data-view="done"\]\)\) \.page-foot \{ display: none; \}/);
});
