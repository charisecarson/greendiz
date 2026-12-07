const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const harness = require('./helpers/app-dom.cjs');
const mineHarness = require('./helpers/mine-dom.cjs');
const pageHarness = require('./helpers/page-dom.cjs');
const { bundleInputs, manifest } = require('../build.js');
const root = path.resolve(__dirname, '../../site');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const version = read('sw.js').match(/vdoh-v(\d+)/)[1];
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const mine = (p = '/moe/', storage = {}, options = {}) => mineHarness({ url: 'https://vdoh.test' + p, storage, ...options });
const routes = Object.keys(JSON.parse(read('sw.js').match(/const FILES = (\{[^;]*\});/)[1])).filter(r => r.startsWith('/moe/'));
const tap = (h, el) => { const e = new (h.window || h.context.window).Event('click', { bubbles: true, cancelable: true }); Object.assign(e, { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }); el.dispatchEvent(e); h.flush(); return e; };
const HOME_SHARED = ['app/breath/views.js', 'app/catalog/cards.js', 'app/catalog/env.js', 'app/catalog/id-list.js', 'app/core/device.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/popup.js', 'app/core/storage.js', 'app/core/ui.js', 'app/mine/dates.js', 'app/tests/env.js', 'app/tests/results.js'];

test('Моё is its own page; the home page has no Моё view and only links to it', () => {
  const index = read('index.html');
  assert.doesNotMatch(index, /id="minePage"|mine-open/);
  const app = read('js/app.js');
  for (const name of ['function renderMine', 'function diaryHTML', 'function mineImport', 'function mineGo', 'vdoh-moe-views', 'const minePage']) assert.ok(!app.includes(name), name);
  const home = harness();
  for (const link of home.document.querySelectorAll('[data-mine]')) {
    assert.equal(link.getAttribute('href'), '/moe/');
    assert.equal(tap(home, link).defaultPrevented, false);
  }
  assert.equal(home.context.location.pathname, '/');
  const hash = harness({ url: 'https://vdoh.test/#moe' });
  assert.deepEqual(hash.assigned, []);
  const h = mine('/moe/');
  assert.deepEqual(h.errors, []);
  assert.deepEqual(h.scripts, ['/js/header.js', '/js/mine-page.js']);
  assert.equal(h.$('#minePage h1').textContent, 'Моё');
  assert.equal(h.$$('#minePage nav .mine-nav').length, 6);
  assert.equal(h.$('#main'), null);
  assert.equal(h.$('#sheet'), null);
  assert.ok(h.$$('[data-mine]').length >= 2);
  for (const a of h.$$('[data-mine]')) assert.equal(a.getAttribute('aria-current'), 'page');
  h.click('[data-moe="/moe/diary/"]');
  h.click('[data-diary-edit]');
  assert.equal(h.$('#minePage #diaryNote').tagName, 'TEXTAREA');
});

test('generated Моё pages: noindex, own canonical, page footer, text without the script and only their own scripts', () => {
  assert.equal(routes.length, 29);
  const sitemap = read('sitemap.xml'), sw = read('sw.js');
  assert.doesNotMatch(sitemap, /\/moe\//);
  assert.ok(sw.includes('"/js/mine-page.js":['));
  assert.match(sw, /\/\^\\\/moe\\\/[^\n]*\n\s*return \(await match\('\/moe\/'\)\)/);
  const titles = { '': 'Моё', diary: 'Дневник', history: 'История', saved: 'Сохранённое', notes: 'Заметки', data: 'Управление данными' };
  for (const route of routes) {
    const html = read(route.slice(1) + 'index.html');
    assert.match(html, /<title>Моё — Вдох с котом<\/title>/, route);
    assert.match(html, /name="robots" content="noindex,follow"/, route);
    assert.ok(html.includes(`rel="canonical" href="https://vdoh-s-kotom.ru${route}"`), route);
    assert.match(html, /<footer class="page-foot">/, route);
    assert.doesNotMatch(html, /<template\b|app-template|id="main"|id="sheet"|class="foot"|application\/ld\+json/, route);
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/mine-page.js?v=${version}`], route);
    const main = html.match(/<main class="wrap mine-page" id="minePage" data-practices="[^"]+"><h1 class="sh-h">([^<]+)<\/h1><p class="sh-lead">([^<]+)<\/p><\/main>/);
    assert.ok(main, route);
    assert.equal(main[1], titles[route.split('/')[2]], route);
    assert.match(main[2], /только в этом браузере на этом устройстве.*Включи JavaScript/, route);
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    assert.ok(html.includes('sha256-' + crypto.createHash('sha256').update(script).digest('base64')), route);
    for (const id of ['toast', 'pop', 'popScrim', 'burger', 'menu']) assert.equal(html.split(`id="${id}"`).length, 2, `${route} ${id}`);
  }
  assert.match(read('.htaccess'), /RewriteRule \^moe\/\(diary\|history\|saved\|notes\)\/.*moe\/index\.html/);
});

test('direct entry, index.html and deep record paths render from the address and keep stored keys', () => {
  const note = 'Первая строка\nВторая <строка> & детали';
  const storage = { 'vdoh-diary': JSON.stringify({ [day()]: { m: 1, s: 2, n: note } }), 'vdoh-fav': '["exhale"]', 'vdoh-hidden': '["box"]', 'vdoh-results': '{"anxiety":[{"t":1,"v":3}]}' };
  for (const p of ['/moe/', '/moe/index.html']) {
    const h = mine(p, storage);
    assert.equal(h.$('#minePage h1').textContent, 'Моё');
    h.click('[data-moe="/moe/diary/"]');
    h.click('[data-diary-edit]');
    assert.equal(h.$('#diaryNote').value, note);
    h.click('[data-diary-cancel]');
    h.click('[data-mine-back]');
    h.click('[data-mine-back]');
    assert.equal(h.context.location.pathname, '/moe/');
    assert.ok(h.$('[data-go-shelf="fav"]'));
    h.click('[data-moe="/moe/data/"]');
    assert.ok(h.$('[data-unhide="box"]'));
    h.click('[data-mine-back]');
    h.click('[data-moe="/moe/history/"]');
    assert.ok(h.$('[data-moe^="/moe/history/anxiety/"]'));
    for (const [key, value] of Object.entries(storage)) assert.equal(h.store.get(key), value);
    assert.equal(h.$('meta[name="robots"]').getAttribute('content'), 'noindex,follow');
    assert.deepEqual(h.errors, []);
  }
  const entry = mine(`/moe/diary/${day()}/`, storage);
  assert.match(entry.$('#minePage h1').textContent, /,/);
  assert.equal(entry.$('link[rel="canonical"]').href, `https://vdoh.test/moe/diary/${day()}/`);
  const edit = mine(`/moe/diary/${day()}/edit/`, storage);
  assert.equal(edit.$('#diaryNote').value, note);
  const result = mine('/moe/history/', storage);
  result.click('[data-moe^="/moe/history/anxiety/r"]');
  const deep = mine(result.context.location.pathname, storage);
  assert.equal(deep.$('#minePage h1').textContent, require('./helpers/counts.cjs').anxiety.title);
  assert.equal([...deep.$$('#minePage a.btn')].at(-1).getAttribute('href'), '/testy/trevoga/');
});

test('typing keeps a separate multiline diary draft across a reload and explicit save commits it', () => {
  const h = mine('/moe/');
  h.click('[data-moe="/moe/diary/"]');
  h.click('[data-diary-edit]');
  const text = '  первая\nвторая\n</textarea><script>alert(1)</script>\n';
  h.input('#diaryNote', text);
  assert.equal(JSON.parse(h.store.get('vdoh-drafts'))['diary-' + day()].value.n, text);
  assert.equal(h.store.has('vdoh-diary'), false);
  h.click('[data-dm="1"]');
  assert.equal(h.$('#diaryNote').value, text);
  h.input('#diarySleep', '7,5');
  const reload = mine('/moe/', Object.fromEntries(h.store));
  reload.click('[data-moe="/moe/diary/"]');
  reload.click('[data-diary-edit]');
  assert.equal(reload.$('#diaryNote').value, text);
  assert.equal(reload.$('#minePage script'), null);
  reload.click('[data-diary-save]');
  assert.equal(JSON.parse(reload.store.get('vdoh-diary'))[day()].sleepHours, 7.5);
  assert.equal(JSON.parse(reload.store.get('vdoh-diary'))[day()].n, text);
  assert.equal(JSON.parse(reload.store.get('vdoh-drafts'))['diary-' + day()], undefined);
});

test('header, footer and menu links to Моё switch sections inside the page; Back and Forward restore them', () => {
  const h = mine('/moe/diary/');
  const length = h.stack.length;
  const foot = h.$('.page-foot a[href="/moe/"]');
  assert.equal(tap(h, foot).defaultPrevented, true);
  assert.equal(h.context.location.pathname, '/moe/');
  assert.equal(h.$('#minePage h1').textContent, 'Моё');
  assert.equal(h.$('link[rel="canonical"]').href, 'https://vdoh.test/moe/');
  assert.equal(h.stack.length, length + 1);
  h.history.back();
  assert.equal(h.context.location.pathname, '/moe/diary/');
  assert.equal(h.$('#minePage h1').textContent, 'Дневник');
  assert.equal(h.$('link[rel="canonical"]').href, 'https://vdoh.test/moe/diary/');
  h.history.forward();
  assert.equal(h.$('#minePage h1').textContent, 'Моё');
  h.click('#burger');
  assert.equal(h.$('#menu').classList.contains('open'), true);
  tap(h, h.$('#menu [data-mine]'));
  assert.equal(h.$('#menu').classList.contains('open'), false);
  assert.equal(h.context.location.pathname, '/moe/');
  assert.equal(h.stack.length, length + 1);
  tap(h, h.$('.top [data-mine]'));
  assert.equal(h.stack.length, length + 1);
  const away = h.$('.page-foot a[href="/praktiki/"]');
  assert.equal(tap(h, away).defaultPrevented, false);
  assert.equal(tap(h, h.$('.top a.logo')).defaultPrevented, false);
  const modified = new h.window.Event('click', { bubbles: true, cancelable: true }); Object.assign(modified, { button: 0, ctrlKey: true });
  h.$('.page-foot a[href="/moe/"]').dispatchEvent(modified);
  assert.equal(modified.defaultPrevented, false);
});

test('practices, tests and lists open as their own pages from Моё', () => {
  const empty = mine('/moe/history/');
  assert.equal(empty.$('.mine-empty a.btn').getAttribute('href'), '/testy/');
  assert.equal(mine('/moe/saved/').$('.mine-empty a.btn').getAttribute('href'), '/praktiki/');
  const storage = { 'vdoh-results': '{"needs":[{"t":1,"v":7}]}', 'vdoh-voice': '["hi"]' };
  const needs = mine('/moe/history/', storage);
  needs.click('[data-moe^="/moe/history/needs/r"]');
  assert.equal([...needs.$$('#minePage a.btn')].at(-1).getAttribute('href'), '/praktiki/chekap-potrebnostej/');
  const voice = mine('/moe/saved/voice/', storage);
  const add = [...voice.$$('#minePage a.btn')].at(-1);
  assert.equal(add.getAttribute('href'), '/praktiki/golos-podderzhki/');
  assert.equal(tap(voice, add).defaultPrevented, false);
  assert.equal(mine('/moe/saved/timeout_/').$('.mine-empty a.btn').getAttribute('href'), '/praktiki/tajm-aut/');
  assert.equal(voice.$('[data-launch]'), null);
});

test('leaving for another page with an unsaved entry asks first; the unload guard stays armed', () => {
  const h = mine(`/moe/diary/${day()}/edit/`);
  h.input('#diaryNote', 'draft');
  const away = h.$('.page-foot a[href="/praktiki/"]');
  assert.equal(tap(h, away).defaultPrevented, true);
  assert.ok(h.$('.diary-exit [role="dialog"]'));
  const unload = new h.window.Event('beforeunload', { cancelable: true });
  h.window.dispatchEvent(unload);
  assert.equal(unload.defaultPrevented, true);
  h.click('[data-diary-stay]');
  assert.equal(h.$('#diaryNote').value, 'draft');
  tap(h, away);
  let followed = false;
  away.addEventListener('click', e => { followed = !e.defaultPrevented; });
  h.click('[data-diary-leave]');
  assert.equal(followed, true);
  assert.equal(JSON.parse(h.store.get('vdoh-drafts') || '{}')['diary-' + day()], undefined);
  const clean = new h.window.Event('beforeunload', { cancelable: true });
  h.window.dispatchEvent(clean);
  assert.equal(clean.defaultPrevented, false);
});

test('windows over Моё: Back closes the choice window inside the page, a confirmation closes with the step it was asked on', async () => {
  const e = { m: -1, n: 'x' };
  const h = mine('/moe/diary/', { 'vdoh-diary': JSON.stringify({ [day()]: e }) });
  const length = h.stack.length;
  h.click('[data-diary-recommend]');
  assert.ok(h.$('[data-diary-rec-show]'));
  assert.equal(h.stack.length, length + 1);
  assert.equal(h.history.state.vdohPage, 'pop');
  h.history.back();
  h.timed();
  assert.equal(h.$('#pop').hidden, true);
  assert.equal(h.context.location.pathname, '/moe/diary/');
  assert.equal(h.$('#minePage h1').textContent, 'Дневник');
  assert.deepEqual(h.assigned, []);
  const notes = [{ id: 'n1', text: 'note', t: 1, v: 1, source: 'note' }];
  const n = mine('/moe/notes/', { 'vdoh-notes': JSON.stringify(notes) });
  n.click('[data-moe="/moe/notes/n1/"]');
  n.click('[data-delete-note]');
  assert.ok(n.$('.confirm'));
  n.history.back();
  await n.settle();
  assert.equal(n.$('.confirm'), null);
  assert.equal(n.context.location.pathname, '/moe/notes/');
  assert.deepEqual(JSON.parse(n.store.get('vdoh-notes')), notes);
  n.history.forward();
  n.click('[data-delete-note]');
  await n.answer(true);
  assert.equal(n.context.location.pathname, '/moe/notes/');
  assert.deepEqual(JSON.parse(n.store.get('vdoh-notes')), []);
});

test('returning from another page restores the view and shows records changed meanwhile', () => {
  const list = Array.from({ length: 5 }, (_, i) => ({ t: i + 1, v: i }));
  const h = mine('/moe/history/', { 'vdoh-results': JSON.stringify({ anxiety: list }) });
  h.$('details[data-history="anxiety"]').setAttribute('open', '');
  h.context.scrollY = 420;
  h.pagehide();
  const back = h.reload({ state: h.history.state });
  back.frame();
  assert.ok(back.scrolls.some(x => x.top === 420));
  assert.equal(back.$('details[data-history="anxiety"]').hasAttribute('open'), true);
  assert.equal(h.reload().$('details[data-history="anxiety"]').hasAttribute('open'), false);
  const fresh = h.reload();
  fresh.frame();
  assert.ok(!fresh.scrolls.some(x => x.top === 420));
  const kept = mine('/moe/saved/voice/', { 'vdoh-voice': '["a"]' });
  kept.store.set('vdoh-voice', '["a","b"]');
  const show = new kept.window.Event('pageshow'); show.persisted = true; kept.window.dispatchEvent(show); kept.flush();
  assert.equal(kept.$$('[data-remove]').length, 2);
  const broken = mine('/moe/', {}, { session: { 'vdoh-moe-views': '{"bad":1}' } });
  assert.deepEqual(broken.errors, []);
});

test('export and import keep original keys and multiline values', async () => {
  const h = mine('/moe/diary/');
  h.click('[data-diary-edit]'); h.input('#diaryNote', 'a\nb\n'); h.click('[data-diary-save]');
  h.click('.page-foot a[href="/moe/"]'); h.click('[data-moe="/moe/data/"]');
  h.store.set('vdoh-focus-run', '{"x":1}');
  let blob;
  h.context.URL = class extends URL { static createObjectURL(value) { blob = value; return 'blob:vdoh-test'; } static revokeObjectURL() {} };
  h.click('[data-export]');
  const data = JSON.parse(await blob.text());
  assert.equal(data.app, 'vdoh');
  assert.equal(JSON.parse(data.items['vdoh-diary'])[day()].n, 'a\nb\n');
  assert.equal(data.items['vdoh-focus-run'], undefined);
  const fresh = mine('/moe/data/');
  const file = fresh.$('[data-file]');
  file.files = [new Blob([JSON.stringify(data)])];
  file.dispatchEvent(new fresh.window.Event('change'));
  await fresh.answer(true);
  assert.equal(fresh.store.get('vdoh-diary'), data.items['vdoh-diary']);
  fresh.timed();
  assert.deepEqual(fresh.assigned, ['/moe/']);
});

test('hidden practices without full data on the page survive unhiding another one and import', async () => {
  const h = mine('/moe/data/', { 'vdoh-hidden': '["thought","box"]' });
  assert.ok(h.$('[data-unhide="thought"]'));
  h.click('[data-unhide="box"]');
  await h.settle();
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), ['thought']);
  assert.equal(h.$('[data-unhide="box"]'), null);
  assert.match(h.$('#toast').textContent, /Снова будем предлагать/);
  const file = h.$('[data-file]');
  file.files = [new Blob([JSON.stringify({ app: 'vdoh', v: 1, items: { 'vdoh-fav': '["thought","letter"]' } })])];
  file.dispatchEvent(new h.window.Event('change'));
  await h.answer(true);
  assert.equal(h.store.get('vdoh-fav'), '["thought","letter"]');
});

test('a due letter from the past is announced on Моё and opens the saved letters', () => {
  const h = mine('/moe/', { 'vdoh-future': JSON.stringify([{ t: 1, at: 2, text: 'hello' }, { t: 3, at: 9e15, text: 'later' }]) });
  h.timed();
  assert.match(h.$('#toast').textContent, /Пришло письмо из прошлого/);
  assert.equal(JSON.parse(h.store.get('vdoh-future'))[0].seen, true);
  assert.equal(JSON.parse(h.store.get('vdoh-future'))[1].seen, undefined);
  h.click('#toast button');
  assert.equal(h.context.location.pathname, '/moe/saved/future_/');
  const quiet = mine('/moe/', { 'vdoh-future': JSON.stringify([{ t: 1, at: 2, text: 'hello', seen: true }]) });
  quiet.timed();
  assert.equal(quiet.$('#toast').textContent, '');
});

test('the practice list takes the favourites shelf or a ready pick once and ignores broken hand-offs', () => {
  const fav = pageHarness('/praktiki/', { storage: { 'vdoh-fav': '["exhale"]' }, session: { 'vdoh-praktiki-go': '{"shelf":"fav"}' } });
  assert.equal(fav.$('[data-shelf="fav"]').getAttribute('aria-selected'), 'true');
  assert.equal(fav.sstore.has('vdoh-praktiki-go'), false);
  const pick = pageHarness('/praktiki/', { session: { 'vdoh-praktiki-go': '{"pick":{"feel":["anxiety"],"include":["needs","nope"]}}' } });
  assert.ok(pick.$('#pickResult a.pcard[href="/praktiki/chekap-potrebnostej/"]'));
  assert.ok(pick.scrolls.some(x => x.into === 'pickResult'));
  for (const bad of ['{', '[]', '{"shelf":5}']) {
    const h = pageHarness('/praktiki/', { session: { 'vdoh-praktiki-go': bad } });
    assert.equal(h.$('[data-shelf="all"]').getAttribute('aria-selected'), 'true', bad);
    assert.deepEqual(h.errors, [], bad);
  }
});

test('the Моё script is bundled from the Моё modules and free helpers only', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/mine-page.js'], 'pages/mine-page.js');
  const inputs = await bundleInputs(m.bundles['js/mine-page.js']);
  assert.deepEqual(inputs, ['app/breath/views.js', 'app/catalog/cards.js', 'app/catalog/env.js', 'app/catalog/id-list.js', 'app/core/device.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/popup.js', 'app/core/storage.js', 'app/core/ui.js', ...['base', 'dates', 'diary', 'import', 'kit', 'render', 'state', 'valid'].map(f => `app/mine/${f}.js`), 'app/practice/env.js', 'app/runners/shared-body.js', 'app/runners/shared-tasks.js', 'app/tests/env.js', 'app/tests/results.js', 'audio.js', 'data/breath.js', 'data/catalog.js', 'data/practices.js', 'data/tests.js', 'data/wheel.js', 'pages/back.js', 'pages/mine-data.js', 'pages/mine-page.js']);
  const parts = m.scripts['js/app.js'].parts.flatMap(x => typeof x === 'string' ? [x] : x.members);
  for (const f of inputs.filter(f => f.startsWith('app/'))) assert.equal(parts.includes(f), HOME_SHARED.includes(f), f);
  const code = read('js/mine-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 250000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|function openTest|function applyPick|EXERCISE_SETS/);
  for (const f of ['index.html', 'praktiki/5-4-3-2-1/index.html', 'praktiki/tyazhest-i-teplo/index.html', 'testy/trevoga/index.html']) assert.ok(!read(f).includes('mine-page.js'), f);
});
