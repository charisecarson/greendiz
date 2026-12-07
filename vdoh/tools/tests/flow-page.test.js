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
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, byId, EXERCISE_SETS };`, site);
const { PRACTICES, byId, EXERCISE_SETS } = site.api;
const TYPES = ['flow', 'letter', 'wave', 'wheel', 'gps', 'draw', 'tasksort', 'values'];
const FLOWS = ['heavy', 'thought', 'scen', 'problem', 'timeout', 'ask', 'grief', 'support', 'start', 'plan', 'evening', 'future', 'ifthen', 'stretch', 'charge'];
const pages = Array.from(PRACTICES).filter(p => TYPES.includes(p.type));
const route = p => `/praktiki/${p.slug}/`;
const visible = el => { for (let n = el; n && n.getAttribute; n = n.parentNode) if (n.hasAttribute('hidden')) return false; return true; };

const step = async h => { await h.settle(); h.timed(); h.frame(); h.frame(); await h.settle(); };
const open = async (id, options) => { const h = pageHarness(route(byId[id]), options); h.click('[data-launch]'); await step(h); return h; };
const body = h => h.$('#sheetBody');
const text = h => body(h).textContent.replace(/\s+/g, ' ');
const onIntro = h => h.$('#sheet').hidden && !h.$('.cover-card').hidden;
const back = async h => { h.history.back(); await step(h); };
const type = async (h, sel, value) => { const el = typeof sel === 'string' ? h.$(sel) : sel; el.value = value; el.dispatchEvent(new h.window.Event('input', { bubbles: true })); await step(h); };
const tap = async (h, sel) => { h.click(sel); await step(h); };
const next = h => tap(h, '#sheetBody [data-next]');
const opt = async (h, t) => { const b = h.$$('#sheetBody [data-o]').find(x => x.textContent.trim().startsWith(t)); assert(b, 'no option ' + t); await tap(h, b); };
const assigning = h => { const urls = []; h.context.location.assign = url => urls.push(url); return urls; };
const recs = h => h.$$('#sheetBody .rec').map(a => [a.tagName, a.dataset.rec, a.getAttribute('href')]);

test('the 22 practices with «Моё» are plain pages with their own script and no application template', () => {
  assert.deepEqual(pages.filter(p => p.type === 'flow').map(p => p.id).sort(), [...FLOWS].sort());
  assert.equal(pages.length, 22);
  const tel = [...read('index.html').match(/id="help"[\s\S]*?<\/section>/)[0].matchAll(/<a href="(tel:[+\d]+)"><span class="num">([^<]*)<\/span><span class="what">([^<]*)<\/span>/g)].slice(0, 2).map(([, href, num, what]) => ({ href, num, what }));
  assert.equal(tel.length, 2);
  for (const p of pages) {
    const html = read(`praktiki/${p.slug}/index.html`);
    assert.doesNotMatch(html, /<template\b|app-template|data-scripts|id="main"|js\/entry\.js|js\/practice-page\.js/, p.slug);
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/flow-page.js?v=${version}`], p.slug);
    for (const id of ['toast', 'pop', 'popScrim', 'globalSound', 'sheet', 'sheetBody']) assert.equal(html.split(`id="${id}"`).length, 2, `${p.slug} ${id}`);
    assert.match(html, /<div class="practice-stage run-stage" id="sheet" hidden>/, p.slug);
    assert.match(html, /<footer class="page-foot">/, p.slug);
    assert.match(html, new RegExp(`<a class="btn btn-primary btn-wide" href="/praktiki/${p.slug}/" data-launch>`), p.slug);
    const h = pageHarness(route(p));
    const run = JSON.parse(h.$('[data-practice]').dataset.run);
    assert.equal(run.type, p.type, p.slug);
    assert.equal(run.outro, p.outro, p.slug);
    assert.equal(run.links, undefined, p.slug);
    assert.deepEqual(run.tel, p.id === 'grief' ? tel : undefined, p.slug);
    assert.deepEqual(h.errors, [], p.slug);
  }
});

test('the flow page script is bundled from decoupled modules only and is loaded by these pages only', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/flow-page.js'], 'pages/flow-page.js');
  assert.deepEqual(m.shared, []);
  const inputs = await bundleInputs(m.bundles['js/flow-page.js']);
  for (const f of [...TYPES.map(t => `app/runners/${t}.js`), 'app/runners/shared-flow.js', 'app/runners/shared-render.js', 'app/runners/shared-tasks.js', 'app/practice/env.js', 'app/practice/recs.js', 'app/mine/kit.js', 'pages/run-page.js', 'data/steps.js', 'data/exercises.js']) assert.ok(inputs.includes(f), f);
  assert.ok(!inputs.some(f => /^app\/(home|sheet)\/|^app\/mine\/(?!(kit|valid|dates)\.js$)|^app\/practice\/open\.js$|^app\/runners\/index\.js$|^app\/tests\/(run|shelf|results)\.js$|^app\/core\/(history|router|menu|lists|popup-history|theme|install)\.js$/.test(f)), inputs.join('\n'));
  const code = read('js/flow-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(Buffer.byteLength(code) < 580000, `размер ${Buffer.byteLength(code)}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|function closeSheet|function mineGo|const RUNNERS/);
  for (const other of ['js/light-page.js', 'js/store-page.js']) {
    const inputs = await bundleInputs(m.bundles[other]);
    for (const f of ['app/runners/flow.js', 'app/runners/shared-render.js', 'data/steps.js', 'data/exercises.js']) assert.ok(!inputs.includes(f), `${other} без ${f}`);
  }
  for (const f of ['index.html', 'moe/index.html', 'praktiki/dlinnyj-vydoh/index.html', 'praktiki/zazemlenie/index.html', 'praktiki/golos-podderzhki/index.html', 'testy/trevoga/index.html']) assert.ok(!read(f).includes('flow-page.js'), f);
  assert.ok(read('sw.js').includes('"/js/flow-page.js":['));
});

test('Start opens the first screen inside the page; Back, Exit and system Back return to the start screen', async () => {
  for (const p of pages) {
    const h = pageHarness(route(p));
    const e = h.click('[data-launch]');
    assert.equal(e.defaultPrevented, true, p.id);
    await step(h);
    assert.equal(h.history.state.vdohDepth, 2, p.id);
    assert.ok(!visible(h.$('.cover-hero')) && !visible(h.$('[data-practice]')), p.id);
    assert.ok(visible(body(h).firstChild), p.id);
    assert.equal(h.$('#sheet').dataset.view, 'run', p.id);
    assert.ok(h.$('.practice-back-row [data-practice-exit]'), p.id);
    await back(h);
    assert.ok(onIntro(h), p.id);
    assert.equal(body(h).innerHTML, '', p.id);
    assert.equal(h.$('#sheet').classList.contains('night'), false, p.id);
    h.click('[data-launch]'); await step(h);
    h.click('[data-practice-exit]'); await step(h);
    assert.ok(onIntro(h), `${p.id}: «Выход»`);
    assert.equal(h.history.state, null, p.id);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('wave: the next practices are links to their pages, hidden ones are skipped, help leads to the main page', async () => {
  const run = async options => {
    const h = await open('wave', options);
    await tap(h, '#sheetBody [data-w="3"]');
    await type(h, '#sheetBody .sl-in', '7');
    await next(h);
    for (const [i, o] of [0, 0, 1].entries()) await tap(h, `#sheetBody [data-q="q${i + 1}"][data-o="${o}"]`);
    await next(h);
    await tap(h, '#sheetBody [data-end]');
    await type(h, '#sheetBody .sl-in', '3');
    await tap(h, '#sheetBody [data-log]');
    return h;
  };
  const h = await run();
  assert.deepEqual(recs(h), [['A', 'timeout', route(byId.timeout)], ['A', 'ask', route(byId.ask)]]);
  assert.ok(h.$('#sheetBody .rec .rec-glyph path, #sheetBody .rec .rec-glyph circle'));
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-help]');
  assert.deepEqual(urls, ['/#help']);
  assert.deepEqual(h.errors, []);
  const hidden = await run({ storage: { 'vdoh-hidden': JSON.stringify(['timeout']) } });
  assert.deepEqual(recs(hidden).map(r => r[1]), ['ask']);
});

test('letter: after saving, «Моё» and the next practices are links', async () => {
  const h = await open('letter');
  await tap(h, '#sheetBody [data-k="1"]');
  await next(h);
  await type(h, '#letterField', 'Saved text');
  await next(h);
  await next(h);
  await tap(h, '#sheetBody [data-save]');
  assert.equal(JSON.parse(h.store.get('vdoh-letters')).length, 1);
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.deepEqual(recs(h).map(r => r[2]), [route(byId.voice), route(byId.exhale)]);
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-mine-letters]');
  assert.deepEqual(urls, ['/moe/saved/letter/']);
  assert.deepEqual(h.errors, []);
});

test('problem: «do the step now» opens the start page, which begins on the method step with the step filled in', async () => {
  const h = await open('problem');
  await type(h, '#sheetBody textarea.field, #sheetBody input.field', 'Менять ли работу'); await next(h);
  await opt(h, 'Да, многое');
  await type(h, '#sheetBody [data-l="0"]', 'Остаться'); await type(h, '#sheetBody [data-l="1"]', 'Уйти'); await next(h);
  await next(h);
  await opt(h, 'Уйти');
  await type(h, '#sheetBody textarea.field, #sheetBody input.field', 'Обновить резюме');
  await tap(h, '#sheetBody [data-w="0"]');
  await next(h);
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-bridge]');
  assert.deepEqual(urls, [route(byId.start)]);
  const seed = h.sstore.get('vdoh-flow-seed');
  assert.deepEqual(JSON.parse(seed), { id: 'start', seed: 'Обновить резюме' });
  assert.deepEqual(h.errors, []);
  const s = pageHarness(route(byId.start), { session: { 'vdoh-flow-seed': seed } });
  await step(s);
  assert.equal(s.$('#sheet').hidden, false);
  assert.equal(s.history.state.vdohDepth, 2);
  assert.match(text(s), /Как начнём\?/);
  assert.match(text(s), /Шаг: Обновить резюме/);
  assert.equal(s.sstore.has('vdoh-flow-seed'), false);
  await back(s);
  assert.ok(onIntro(s));
  assert.deepEqual(s.errors, []);
  const other = pageHarness(route(byId.plan), { session: { 'vdoh-flow-seed': seed } });
  await step(other);
  assert.ok(onIntro(other), 'чужой шаг не запускает практику');
  const plain = pageHarness(route(byId.start));
  await step(plain);
  assert.ok(onIntro(plain));
});

test('timeout: «make a plan» starts the same page on the signs step', async () => {
  const h = await open('timeout');
  await tap(h, '#sheetBody [data-o="1"]'); await tap(h, '#sheetBody [data-o="5"]'); await next(h); await tap(h, '#sheetBody [data-o="0"]');
  await tap(h, '#sheetBody [data-b2]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.deepEqual(recs(h).map(r => r[1]), ['letter', 'exhale']);
  await tap(h, '#sheetBody [data-plan-bridge]');
  assert.equal(h.$('#sheet').dataset.view, 'run');
  assert.match(text(h), /Как ты понимаешь, что начинаешь закипать\?/);
  assert.deepEqual(h.errors, []);
});

test('grief: the summary shows the two crisis lines from the main page and help leads there', async () => {
  const h = await open('grief');
  await next(h);
  await opt(h, 'Умер близкий человек');
  await opt(h, 'Побыть с');
  await type(h, '#sheetBody textarea', 'Папа'); await next(h);
  await opt(h, 'Пока достаточно');
  await next(h);
  const tel = h.$$('#sheetBody .gr-tel a');
  assert.deepEqual(tel.map(a => a.getAttribute('href')), ['tel:112', 'tel:88001004994']);
  assert.match(tel[1].textContent, /8 800 100-49-94/);
  assert.equal(h.$('#sheet').dataset.view, 'run', 'итог до «Готово» без футера');
  const urls = assigning(h);
  await tap(h, '#sheetBody .gr-help [data-help]');
  assert.deepEqual(urls, ['/#help']);
  assert.deepEqual(h.errors, []);
});

test('grief: a kept letter is saved on the page, the summary opens it in Mine and the valve leads to the support step', async () => {
  const h = await open('grief');
  await next(h);
  await opt(h, 'Умер питомец');
  assert.match(text(h), /Это настоящая потеря/);
  await next(h);
  await tap(h, '#sheetBody [data-valve]');
  assert.match(text(h), /Опора на минуту/);
  await tap(h, '#sheetBody [data-next]');
  assert.match(text(h), /С\sчего начнём\?/);
  await opt(h, 'Побыть с');
  await type(h, '#sheetBody textarea', 'Рыжик'); await next(h);
  await opt(h, 'Сказать невысказанное');
  await type(h, '#sheetBody textarea', 'Спасибо за всё'); await next(h);
  await opt(h, 'Сохранить');
  await opt(h, 'Выпить воды');
  await next(h);
  await opt(h, 'Пока достаточно');
  await next(h);
  const saved = JSON.parse(h.store.get('vdoh-grief'));
  assert.deepEqual(saved.map(x => [x.lt, x.who, x.text]), [['pet', 'Рыжик', 'Спасибо за всё']]);
  assert.match(text(h), /Письмо сохранено в\s«Моё»/);
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-mine-grief]');
  assert.deepEqual(urls, ['/moe/saved/grief_/']);
  await tap(h, '#sheetBody [data-done]');
  assert.deepEqual(recs(h).map(r => r[1]), ['support', 'exhale']);
  assert.deepEqual(h.errors, []);
});

test('the save limit on a page asks before replacing the oldest phrase and goes on after the answer', async () => {
  const list = Array.from({ length: 20 }, (_, i) => 'Phrase ' + i);
  for (const yes of [false, true]) {
    const h = await open('ifthen', { storage: { 'vdoh-ifthen': JSON.stringify(list) } });
    await tap(h, '#sheetBody [data-o="0"]');
    await type(h, '#ff1', 'Скучно'); await next(h);
    await type(h, '#ff2', 'Встану'); await next(h);
    for (let i = 0; i < 4; i++) await next(h);
    assert.equal(h.$('.confirm [data-confirm-ok]').textContent, 'Заменить старейшую');
    await tap(h, yes ? '.confirm [data-confirm-ok]' : '.confirm [data-confirm-no]');
    const saved = JSON.parse(h.store.get('vdoh-ifthen'));
    if (yes) {
      assert.equal(saved.length, 20);
      assert.match(saved[0], /^Когда /);
      assert.ok(h.$('#sheetBody [data-copy]'), 'итог показан');
    } else {
      assert.deepEqual(saved, list);
      assert.ok(h.$('#sheetBody [data-retry]'), 'экран «Запись не сохранена»');
    }
    assert.deepEqual(h.errors, []);
  }
});

test('evening: the diary link opens today’s entry, the finish is dark with the sleepy cat and the footer', async () => {
  const h = await open('evening');
  await tap(h, '#sheetBody [data-o="0"]'); await next(h); await next(h);
  await tap(h, '#sheetBody [data-skip]'); await tap(h, '#sheetBody [data-skip]');
  for (let n = 0; n < 800 && h.$('#sheetBody .melt'); n++) h.frame();
  await step(h);
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-diary]');
  assert.equal(urls.length, 1);
  assert.match(urls[0], /^\/moe\/diary\/\d{4}-\d{2}-\d{2}\/edit\/$/);
  assert.ok(h.$$('#sheetBody a.rec[data-rec]').every(a => a.getAttribute('href').startsWith('/praktiki/')));
  await tap(h, '#sheetBody [data-done]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.equal(h.$('#sheet').classList.contains('night'), true);
  assert.ok(h.$('#sheetBody .shuf-cat .bp-cat.sleepy'));
  assert.equal(h.$('#sheetBody .cover-done'), null);
  await back(h); await back(h);
  for (let i = 0; i < 20 && !onIntro(h); i++) await back(h);
  assert.ok(onIntro(h));
  assert.equal(h.$('#sheet').classList.contains('night'), false);
  assert.deepEqual(h.errors, []);
});

test('heavy: the page is dark during the practice and light again on the start screen', async () => {
  const h = await open('heavy');
  assert.equal(h.$('#sheet').classList.contains('night'), true);
  await back(h);
  assert.equal(h.$('#sheet').classList.contains('night'), false);
  assert.deepEqual(h.errors, []);
});

test('charge: mode and sound are chosen on the page, the counter follows the mode, the finish has the cat and a home link', async () => {
  const h = pageHarness(route(byId.charge), { audio: true });
  const pressed = sel => h.$$(sel).map(b => b.getAttribute('aria-pressed'));
  assert.deepEqual(pressed('[data-mode]'), ['true', 'false']);
  assert.ok(h.$$('[data-mode], [data-ex-sound]').every(b => !b.disabled));
  h.click('[data-mode="short"]');
  assert.deepEqual(pressed('[data-mode]'), ['false', 'true']);
  assert.equal(h.$('[data-mode-note]').textContent, h.$('[data-mode="short"]').dataset.note);
  assert.deepEqual(pressed('[data-ex-sound]'), ['true', 'false']);
  h.click('[data-ex-sound="0"]');
  assert.equal(h.store.get('vdoh-psound'), '0');
  assert.deepEqual(pressed('[data-ex-sound]'), ['false', 'true']);
  assert.equal(h.$('#globalSound').getAttribute('aria-pressed'), 'false');
  h.click('#globalSound');
  assert.equal(h.store.get('vdoh-psound'), '1');
  assert.deepEqual(pressed('[data-ex-sound]'), ['true', 'false']);
  h.click('[data-launch]'); await step(h);
  assert.ok(h.$('[data-movement-title]'));
  assert.equal(h.$('.practice-time').textContent, `1 / ${EXERCISE_SETS.short.length}`);
  await tap(h, '#sheetBody [data-warm-exit]');
  assert.ok(onIntro(h), 'крестик возвращает на стартовый экран');
  h.click('[data-launch]'); await step(h);
  for (let i = 0; i < EXERCISE_SETS.short.length; i++) await tap(h, '#sheetBody [data-next]');
  assert.equal(h.$('#sheet').dataset.view, 'done');
  assert.ok(h.$(`#sheetBody .warm-finish img[src="/img/warmup/cat-done.svg?v=${version}"]`));
  assert.equal(h.$('.practice-time').textContent, `${EXERCISE_SETS.short.length} / ${EXERCISE_SETS.short.length}`);
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-home]');
  assert.deepEqual(urls, ['/']);
  const frame = pageHarness(route(byId.stretch));
  frame.click('[data-launch]'); await step(frame);
  assert.match(frame.$('#sheetBody .warm-stage img').getAttribute('src'), new RegExp(`\\?v=${version}$`));
  assert.deepEqual(h.errors, []);
  assert.deepEqual(frame.errors, []);
});

test('saved records are offered on the start screen as a link to «Моё»', async () => {
  for (const [id, key, value, group] of [['letter', 'vdoh-letters', [{ to: 'A', text: 'B', t: 1 }], 'letter'], ['thought', 'vdoh-thoughts', [{ t: 1, th: 'x' }], 'thoughts'], ['plan', 'vdoh-plan-hard', { t: 1, signs: ['x'] }, 'plan_'], ['order', 'vdoh-orders', [{ t: 1 }], 'order_'], ['values', 'vdoh-values', [{ t: 1, step: 'x' }], 'values']]) {
    assert.equal(pageHarness(route(byId[id])).$('[data-view-saved]'), null, id);
    const h = pageHarness(route(byId[id]), { storage: { [key]: JSON.stringify(value) } });
    const urls = assigning(h);
    h.click('[data-view-saved]');
    assert.deepEqual(urls, [`/moe/saved/${group}/`], id);
    h.click('[data-launch]'); await step(h);
    await back(h);
    assert.equal(h.$$('[data-view-saved]').length, 1, `${id}: блок не дублируется`);
    assert.deepEqual(h.errors, [], id);
  }
});

test('gps: the values compass is opened by its page link', async () => {
  const h = await open('gps');
  const urls = assigning(h);
  await tap(h, '#sheetBody [data-values]');
  assert.deepEqual(urls, [route(byId.values)]);
  assert.deepEqual(h.errors, []);
});
