const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pageHarness = require('./helpers/page-dom.cjs');
const { idOf, hrefOf } = require('./helpers/slug.cjs');
const { bundle, bundleInputs, litePlugin, manifest } = require('../build.js');
const root = path.resolve(__dirname, '../../site'), src = path.resolve(__dirname, '../../src');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const version = read('sw.js').match(/vdoh-v(\d+)/)[1];

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, DO, SHELF_ORDER, sortPractices, byId, GLYPH };`, site);
const PRACTICES = Array.from(site.api.PRACTICES), DO = Array.from(site.api.DO);
const groups = DO.filter(([k]) => PRACTICES.some(p => p.kind === k)).map(d => d[1]);

const ids = list => [...list].map(idOf);
const route = '/praktiki/';
const open = (options = {}) => pageHarness(route, options);
const tabs = h => h.$$('[role="tab"]').map(t => t.dataset.shelf);
const cards = h => ids(h.$$('#shelfPanel .pcard'));
const exhale = PRACTICES.find(p => p.id === 'exhale');
const other = PRACTICES.find(p => p.id !== 'exhale' && p.kind === exhale.kind);

test('the static list keeps every card grouped by kind and loads only its own script', () => {
  const html = read('praktiki/index.html');
  assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/praktiki-page.js?v=${version}`]);
  assert.doesNotMatch(html, /<template\b|app-template|entry\.js|breath-page\.js/);
  for (const id of ['toast', 'pop', 'popScrim', 'pickerBtn', 'pickResult', 'shelves', 'hiddenList']) assert.equal(html.split(`id="${id}"`).length, 2, id);
  assert.match(html, /<main class="wrap static-page list-page praktiki-list">/);
  assert.match(html, /<div class="list-head"><h1 class="sh-h">Практики<\/h1><button class="btn btn-ghost" id="pickerBtn" type="button" hidden>/);
  assert.match(html, /<details class="hidden-list" id="hiddenList" hidden>/);
  const h = open();
  assert.equal(h.$$('#shelves .pcard').length, PRACTICES.length);
  assert.deepEqual(h.$$('#shelves .mini-h').map(el => el.textContent), groups);
  for (const link of h.$$('#shelves a.pcard')) assert.match(link.getAttribute('href'), /^\/praktiki\/[^/]+\/$/);
  const ld = JSON.parse(h.$('script[type="application/ld+json"]').textContent);
  assert.equal(ld[0].mainEntity.itemListElement.length, PRACTICES.length);
});

test('the page script is bundled from the catalog modules only', async () => {
  const m = manifest();
  assert.equal(m.bundles['js/praktiki-page.js'], 'pages/praktiki-page.js');
  const inputs = await bundleInputs(m.bundles['js/praktiki-page.js']);
  assert.deepEqual(inputs, ['app/catalog/cards.js', 'app/catalog/env.js', 'app/catalog/id-list.js', 'app/catalog/view.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/popup.js', 'app/core/ui.js', 'data/catalog.js', 'data/search.js', 'data/shelves.js', 'lite:data/practices.js', 'pages/back.js', 'pages/praktiki-page.js']);
  const parts = m.scripts['js/app.js'].parts.flatMap(x => typeof x === 'string' ? [x] : x.members);
  for (const f of inputs.filter(f => f.startsWith('app/'))) assert.ok(parts.includes(f), `${f} тоже входит в js/app.js`);
  const code = read('js/praktiki-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 130000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|vdoh-diary|const RUNNERS|AudioKit|EXERCISE_SETS|"flow"|\bflow:/);
  const stepTexts = PRACTICES.flatMap(p => (p.flow || p.steps || []).map(x => x.d)).filter(d => typeof d === 'string' && d.length > 30);
  assert.ok(stepTexts.length > 50);
  for (const d of stepTexts) assert.ok(!code.includes(d), d);
  for (const f of ['index.html', 'moe/index.html', 'praktiki/5-4-3-2-1/index.html', 'testy/index.html', 'praktiki/dlinnyj-vydoh/index.html']) assert.ok(!read(f).includes('praktiki-page.js'), f);
  assert.match(read('sw.js'), /"\/js\/praktiki-page\.js":\[/);
});

const lite = manifest().lite['pages/praktiki-page.js'];
const fullCode = () => bundle({ stdin: { contents: "import './data/steps.js'; import './data/practice-meta.js'; import './pages/praktiki-page.js';", resolveDir: src } });

test('the page gets only the catalog fields of practices, taken from the full data at build time', async () => {
  assert.equal(lite.replace, 'data/practices.js');
  for (const k of ['flow', 'steps', 'outro', 'type']) assert.ok(!lite.fields.includes(k), k);
  const code = await bundle({ stdin: { contents: "export { PRACTICES, byId } from './data/practices.js'; export { GLYPH } from './data/catalog.js';", resolveDir: src }, globalName: 'L', plugins: [litePlugin(lite)] });
  const ctx = vm.createContext({});
  vm.runInContext(`${code}\nthis.L = L;`, ctx);
  const L = JSON.parse(JSON.stringify(ctx.L)), full = JSON.parse(JSON.stringify({ PRACTICES: site.api.PRACTICES, byId: site.api.byId, GLYPH: site.api.GLYPH }));
  assert.deepEqual(L.PRACTICES.map(p => p.id), full.PRACTICES.map(p => p.id));
  assert.deepEqual(Object.keys(L.byId).sort(), Object.keys(full.byId).sort());
  const pick = p => Object.fromEntries(lite.fields.filter(k => p[k] !== undefined).map(k => [k, p[k]]));
  for (const p of full.PRACTICES) {
    assert.deepEqual(L.byId[p.id], pick(p), p.id);
    assert.equal(L.GLYPH[p.id], full.GLYPH[p.id], p.id);
  }
});

test('the page renders shelves, the picker and search exactly as with the full practice data', async () => {
  const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim().split(' ');
  const words = [...new Set(PRACTICES.flatMap(p => norm([p.title, p.short, p.desc, p.why, ...(p.how || [])].join(' '))).filter(w => w.length >= 2))];
  assert.ok(words.length > 500);
  const snap = code => {
    const out = [];
    const h = open({ storage: { 'vdoh-fav': JSON.stringify([exhale.id, other.id, PRACTICES.at(-1).id]), 'vdoh-hidden': JSON.stringify([PRACTICES[1].id]) }, code: code ? { '/js/praktiki-page.js': code } : {} });
    for (const t of tabs(h)) { h.click(`#tab-${t}`); out.push(h.$('#shelves').innerHTML); }
    out.push(h.$('#hiddenList').innerHTML);
    h.click('#pickerBtn');
    for (const b of h.$$('[data-g]')) { h.click(b); out.push(h.$('[data-show]').textContent); }
    out.push(h.$('#pop').innerHTML);
    for (const b of h.$$('[data-g][aria-pressed="true"]')) h.click(b);
    const field = h.$('#pickText');
    for (const w of [...words, 'тревога сон', 'xyz']) { field.value = w; field.dispatchEvent(new h.window.Event('input', { bubbles: true })); out.push(`${w}: ${h.$('[data-show]').textContent}`); }
    field.value = 'тревога'; field.dispatchEvent(new h.window.Event('input', { bubbles: true }));
    h.click('[data-show]');
    out.push(h.$('#pickResult').innerHTML);
    assert.deepEqual(h.errors, []);
    return out;
  };
  const page = snap(null), full = snap(await fullCode());
  assert.equal(page.length, full.length);
  page.forEach((x, i) => assert.equal(x, full[i], `снимок ${i}`));
});

test('a heart vibrates unless vibration is turned off in the settings', () => {
  for (const [storage, expected] of [[{}, [12]], [{ 'vdoh-vib': '0' }, []]]) {
    const calls = [];
    const h = open({ storage, vibrate: ms => { calls.push(ms); return true; } });
    h.click(`[data-fav="${exhale.id}"]`);
    h.click(`[data-fav="${exhale.id}"]`);
    assert.deepEqual(calls, expected);
    assert.deepEqual(h.errors, []);
  }
});

test('shelves work as on the home page, and the "All" tab is a wall by category', () => {
  const h = open();
  assert.equal(h.$('#pickerBtn').hasAttribute('hidden'), false);
  assert.deepEqual(h.errors, []);
  assert.ok(tabs(h).length > 3);
  assert.equal(tabs(h)[0], 'all');
  assert.ok(!tabs(h).includes('tests') && !tabs(h).includes('fav'));
  assert.equal(h.$('#tab-all').getAttribute('aria-selected'), 'true');
  assert.deepEqual(h.$$('#shelfPanel .mini-h').map(el => el.textContent), groups);
  assert.equal(cards(h).length, PRACTICES.length);
  assert.equal(h.$$('#shelfPanel .grid-res').length, h.$$('#shelfPanel .mini-h').length);
  assert.equal(h.$('[data-all-more]'), null);
  assert.equal(h.$$('#shelfPanel .pcard-fav').length, PRACTICES.length);
  assert.equal(h.$('#tab-all i').textContent, String(PRACTICES.length));
  const shelf = tabs(h)[1];
  h.click(`#tab-${shelf}`);
  assert.equal(h.$(`#tab-${shelf}`).getAttribute('aria-selected'), 'true');
  assert.equal(h.$$('#shelfPanel .mini-h').length, 0);
  assert.equal(h.$$('#shelfPanel .grid-res').length, 1);
  assert.ok(cards(h).length > 0 && cards(h).length < PRACTICES.length);
  assert.deepEqual(h.errors, []);
});

test('hearts fill the "Favourites" shelf and keep the shared list', () => {
  const h = open({ storage: { 'vdoh-fav': '["other-id"]' } });
  assert.ok(!tabs(h).includes('fav'));
  h.click(`[data-fav="${exhale.id}"]`);
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), [exhale.id]);
  assert.ok(tabs(h).includes('fav'));
  assert.equal(h.$(`#shelfPanel [data-fav="${exhale.id}"]`).getAttribute('aria-pressed'), 'true');
  h.click('#tab-fav');
  assert.deepEqual(cards(h), [exhale.id]);
  assert.equal(h.$$('#shelfPanel .mini-h').length, 0);
  h.click(`[data-fav="${exhale.id}"]`);
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), []);
  assert.ok(!tabs(h).includes('fav'));
  assert.equal(h.$('#tab-all').getAttribute('aria-selected'), 'true');
  assert.deepEqual(h.errors, []);
});

test('hidden practices leave the wall and shelves but stay in the static HTML, and come back with one tap', () => {
  assert.ok(read('praktiki/index.html').includes(`href="${hrefOf(exhale.id)}"`));
  const h = open({ storage: { 'vdoh-hidden': JSON.stringify([exhale.id]) } });
  assert.ok(!cards(h).includes(exhale.id));
  assert.equal(cards(h).length, PRACTICES.length - 1);
  for (const t of tabs(h)) { h.click(`#tab-${t}`); assert.ok(!cards(h).includes(exhale.id), t); }
  h.click('#tab-all');
  assert.equal(h.$('#hiddenList').hasAttribute('hidden'), false);
  assert.equal(h.$('#hiddenList summary').textContent, 'Скрытые практики: 1');
  assert.deepEqual(h.$$('#hiddenList li span').map(el => el.textContent), [exhale.title]);
  h.click(`[data-unhide="${exhale.id}"]`);
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), []);
  assert.ok(cards(h).includes(exhale.id));
  assert.equal(h.$('#hiddenList').hasAttribute('hidden'), true);
  h.store.set('vdoh-hidden', JSON.stringify([other.id])); h.storageEvent();
  assert.ok(!cards(h).includes(other.id));
  assert.equal(h.$('#hiddenList summary').textContent, 'Скрытые практики: 1');
  assert.deepEqual(h.errors, []);
});

test('the picker window searches, shows the count line and hides the shelves', async () => {
  const h = open({ storage: { 'vdoh-hidden': JSON.stringify([exhale.id]) } });
  h.click('#pickerBtn');
  assert.ok(h.until('#pop .picker-search'), 'picker window');
  const field = h.$('#pickText');
  field.value = exhale.title.split(' ')[0];
  field.dispatchEvent(new h.window.Event('input', { bubbles: true }));
  const show = h.$('[data-show]');
  assert.match(show.textContent, /^Показать \d+$|^Ничего не нашлось$/);
  h.$('#pickText').value = '';
  field.dispatchEvent(new h.window.Event('input', { bubbles: true }));
  h.click('[data-t="2"]');
  const n = +h.$('[data-show]').textContent.match(/\d+/)[0];
  assert.ok(n > 0 && n < PRACTICES.length);
  h.click('[data-show]');
  for (let i = 0; i < 40 && !h.$('#pickResult .res-head'); i++) { h.frame(); h.timed(); }
  assert.ok(h.$('#pickResult .res-head'), 'result line');
  assert.match(h.$('#pickResult .res-head p').textContent, new RegExp(`^Подходит ${n} `));
  assert.equal(h.$('#shelves').hasAttribute('hidden'), true);
  assert.equal(h.$$('#pickResult .pcard').length, n);
  assert.ok(!ids(h.$$('#pickResult .pcard')).includes(exhale.id));
  assert.deepEqual(h.$$('#pickResult [data-pick-edit], #pickResult [data-pick-reset]').map(b => b.textContent), ['Изменить', 'Показать все полки']);
  assert.ok(h.scrolls.some(s => s.into === 'pickResult'));
  h.click('[data-pick-reset]');
  assert.equal(h.$('#pickResult').innerHTML, '');
  assert.equal(h.$('#shelves').hasAttribute('hidden'), false);
  assert.deepEqual(h.errors, []);
});

test('the shelf and pick conditions are kept in sessionStorage and restored only on history return', async () => {
  const h = open();
  const shelf = tabs(h)[2];
  h.click(`#tab-${shelf}`);
  h.pagehide();
  assert.deepEqual(JSON.parse(h.sstore.get('vdoh-praktiki-view')), { shelf, pick: null, y: 0 });

  const state = { shelf, y: 640, pick: { feel: ['anxiety'], want: [], kinds: [], time: 5, quiet: true, fav: false, text: '' } };
  const back = open({ session: { 'vdoh-praktiki-view': JSON.stringify(state) }, nav: 'back_forward' });
  assert.equal(back.$('#shelves').hasAttribute('hidden'), true);
  assert.ok(back.$('#pickResult .res-head'));
  assert.ok(back.$$('#pickResult .pcard').length > 0);
  for (const p of back.$$('#pickResult .pcard')) { const x = PRACTICES.find(q => q.id === idOf(p)); assert.ok(x.feel.anxiety && x.min <= 5 && x.quiet, x.id); }
  assert.equal(back.history.scrollRestoration, 'manual');
  for (let i = 0; i < 3; i++) back.frame();
  assert.deepEqual(back.scrolls.filter(s => s.top !== undefined).map(s => s.top), [640]);
  back.click('[data-pick-reset]');
  assert.equal(back.$(`#tab-${shelf}`).getAttribute('aria-selected'), 'true');
  back.pagehide();
  assert.deepEqual(JSON.parse(back.sstore.get('vdoh-praktiki-view')), { shelf, pick: null, y: 0 });

  const fresh = open({ session: { 'vdoh-praktiki-view': JSON.stringify(state) } });
  assert.equal(fresh.$('#tab-all').getAttribute('aria-selected'), 'true');
  assert.equal(fresh.$('#pickResult').innerHTML, '');
  assert.equal(fresh.sstore.has('vdoh-praktiki-view'), false);
  assert.equal(fresh.history.scrollRestoration, undefined);
  for (let i = 0; i < 3; i++) fresh.frame();
  assert.deepEqual(fresh.scrolls.filter(s => s.top !== undefined), []);
  assert.deepEqual([h.errors, back.errors, fresh.errors], [[], [], []]);
});

test('a damaged or unknown saved state is ignored', () => {
  for (const raw of ['{', 'null', '"x"', '{"shelf":5,"y":"a","pick":7}', '{"shelf":"nope","y":-3,"pick":{"feel":["zzz"],"want":"x","kinds":[1],"time":3,"text":9}}']) {
    const h = open({ session: { 'vdoh-praktiki-view': raw }, nav: 'back_forward' });
    assert.equal(h.$('#tab-all').getAttribute('aria-selected'), 'true', raw);
    assert.deepEqual(h.errors, [], raw);
    assert.equal(cards(h).length === PRACTICES.length || !!h.$('#pickResult .res-head'), true, raw);
  }
  const odd = open({ session: { 'vdoh-praktiki-view': '{"shelf":"nope","y":-3,"pick":{"feel":["zzz"],"want":"x","kinds":[1],"time":3,"text":9}}' }, nav: 'back_forward' });
  assert.match(odd.$('#pickResult .res-head p').textContent, /^Подходит \d+ /);
});

test('blocked storage leaves the list working and does not break on hearts', () => {
  const h = open({ blocked: true });
  assert.equal(cards(h).length, PRACTICES.length);
  h.click(`[data-fav="${exhale.id}"]`);
  assert.equal(h.$(`#shelfPanel [data-fav="${exhale.id}"]`).getAttribute('aria-pressed'), 'false');
  assert.ok(h.$('#toast').textContent.length > 0);
  h.pagehide();
  assert.deepEqual(h.errors, []);
});
