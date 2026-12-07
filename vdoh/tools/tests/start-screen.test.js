const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');
const harness = require('./helpers/practice-dom.cjs');
const repo = path.resolve(__dirname, '../..');
const root = path.join(repo, 'site');

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, StartScreen };`, site);
const { PRACTICES, StartScreen } = site.api;
const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & 4);
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const frag = html => parseHTML(`<body>${html}</body>`).document;
const page = p => parseHTML(read(`praktiki/${p.slug}/index.html`)).document;

test('every practice page puts the title in the header and keeps one compact block', () => {
  for (const p of PRACTICES) {
    const html = read(`praktiki/${p.slug}/index.html`), d = page(p);
    const hero = d.querySelector('.cover.cover-hero'), card = d.querySelector('.cover-card');
    assert.ok(hero && card, p.slug);
    assert.equal(hero.querySelector('h1.sh-h').textContent, p.title, p.slug);
    assert.ok(hero.querySelector('.sh-lead').textContent.length > 10, p.slug);
    assert.ok(hero.querySelector('.p-facts .tag'), p.slug);
    assert.equal(hero.querySelector('svg.glyph').getAttribute('aria-hidden'), 'true', p.slug);
    assert.equal(hero.hasAttribute('aria-hidden'), false, p.slug);
    assert.ok(!html.includes('можно незаметно'), p.slug);
    assert.equal(d.querySelector('h2.mini-h')?.textContent === 'Как делать', false, p.slug);
    const go = card.querySelector('.cover-go'), acc = card.querySelector('.acc');
    assert.ok(follows(go, acc), p.slug);
    const how = acc.querySelector('details.how-details');
    assert.equal(how.querySelector('summary').textContent, 'Как делать', p.slug);
    assert.equal(how.hasAttribute('open'), false, p.slug);
    assert.equal(how.querySelectorAll('li').length, p.how.length, p.slug);
    assert.equal(go.querySelector('a.btn').getAttribute('href'), `/praktiki/${p.slug}/`, p.slug);
    assert.ok(go.querySelector('a.btn').hasAttribute('data-launch'), p.slug);
  }
});

test('the hide button shares a row with Back and keeps its labels', () => {
  const d = page(PRACTICES.find(p => p.id === 'exhale'));
  const row = d.querySelector('.foot-row');
  const hide = row.querySelector('[data-static-hide]');
  assert.equal(hide.textContent, 'Не предлагать эту практику');
  assert.equal(row.querySelector('.foot-back').textContent, 'Назад');
  assert.ok(follows(row.querySelector('.foot-back'), hide));
  assert.equal(d.querySelector('.p-actions'), null);
});

test('the focus session shows its range instead of a fixed time', () => {
  const d = page(PRACTICES.find(p => p.id === 'focus'));
  assert.equal(d.querySelector('.cover-hero .p-facts').textContent.trim(), '5–45 мин');
});

test('a running focus sprint is shown above the start button', () => {
  const h = harness({ storage: { 'vdoh-focus-run': JSON.stringify({ end: Date.now() + 600000, rem: 600, len: 25 }) } });
  h.context.appTest.openPractice('focus'); h.flush();
  const live = h.document.querySelector('.focus-live'), go = h.document.querySelector('[data-launch]');
  if (live) assert.ok(follows(live, go));
});

test('the start screen has one builder and no second variant in the scripts', () => {
  assert.doesNotMatch(read('js/app.js'), /cover cover-hero|class="cover-go|class="charge-settings"|StartScreen/);
  assert.doesNotMatch(fs.readFileSync(path.join(repo, 'tools/build-pages.js'), 'utf8'), /cover-hero|cover-go|charge-settings|how-details/);
  for (const f of ['index.html', 'sw.js']) assert.doesNotMatch(read(f), /start-screen\.js/, f);
  const source = fs.readFileSync(path.join(repo, 'src/start-screen.js'), 'utf8');
  assert.doesNotMatch(source, /o\.page|data-intro-fav|data-go\b|data-hide\b|data-focus/);
  for (const p of PRACTICES) assert.doesNotMatch(read(`praktiki/${p.slug}/index.html`), /data-scripts=|app-template|data-intro-fav|data-go\b/, p.slug);
});

test('after the page script runs the start screen keeps its markup and enables its controls', () => {
  for (const p of PRACTICES) {
    const h = harness(); h.context.appTest.openPractice(p.id); h.flush();
    const d = h.document;
    assert.equal(d.querySelector('[data-static-fav]').disabled, false, p.id);
    assert.equal(d.querySelector('[data-static-share]').disabled, false, p.id);
    assert.equal(d.querySelector('[data-static-hide]').disabled, false, p.id);
    assert.equal(d.querySelector('.cover-hero h1.sh-h').textContent, p.title, p.id);
    assert.equal(d.querySelector('.practice-stage').hidden, true, p.id);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('the module shows its defaults and escapes text', () => {
  const p = PRACTICES.find(x => x.id === 'charge'), heart = '<i class="h"></i>', share = '<i class="s"></i>';
  const d = frag(StartScreen.card(p, { href: '/x/', heart, share }));
  assert.equal(d.querySelector('[data-mode="full"]').getAttribute('aria-pressed'), 'true');
  assert.equal(d.querySelector('[data-mode-note]').textContent, StartScreen.modeNote('full'));
  assert.equal(d.querySelector('[data-ex-sound="1"]').getAttribute('aria-pressed'), 'true');
  assert.ok([...d.querySelectorAll('button')].every(b => b.hasAttribute('disabled')));
  assert.equal(d.querySelector('a.btn').getAttribute('href'), '/x/');
  assert.ok(d.querySelector('[data-static-fav] .h') && d.querySelector('[data-static-share] .s'));
  assert.equal(d.querySelector('[data-static-hide]').textContent, 'Не предлагать эту практику');
  const q = { ...PRACTICES.find(x => x.id === 'exhale'), title: `Тест <b>"x"</b> 'y'`, startLabel: 'Начать <i>' };
  const card = StartScreen.card(q, { href: '/x/', after: '<i id="a"></i>', heart: '', share: '' });
  assert.ok(!card.includes('Начать <i>') && card.includes('Начать &lt;i&gt;'));
  const hero = StartScreen.hero(q);
  assert.ok(!hero.includes('<b>') && hero.includes('&#39;y&#39;') && hero.includes('&quot;x&quot;'));
  const order = [...frag(card).querySelectorAll('.acc, #a, [data-static-status], .foot-row')].map(e => e.id || e.className || e.tagName);
  assert.deepEqual(order, ['acc', 'a', 'sh-note', 'foot-row']);
});

test('the page start screen reflects favorites, hidden practices, sound and the chosen mode', () => {
  const base = harness(); base.context.appTest.openPractice('stretch'); base.flush();
  assert.equal(base.document.querySelector('[data-static-fav]').getAttribute('aria-pressed'), 'false');
  assert.equal(base.document.querySelector('[data-static-hide]').textContent, 'Не предлагать эту практику');
  assert.equal(base.document.querySelector('[data-ex-sound="1"]').getAttribute('aria-pressed'), 'true');
  const h = harness({ storage: { 'vdoh-fav': JSON.stringify(['stretch']), 'vdoh-hidden': JSON.stringify(['stretch']), 'vdoh-psound': '0' } });
  h.context.appTest.openPractice('stretch'); h.flush();
  assert.equal(h.document.querySelector('[data-static-fav]').getAttribute('aria-pressed'), 'true');
  assert.equal(h.document.querySelector('[data-static-hide]').textContent, 'Предлагать снова');
  assert.equal(h.document.querySelector('[data-ex-sound="0"]').getAttribute('aria-pressed'), 'true');
  const c = harness(); c.context.appTest.openPractice('charge', { mode: 'short' }); c.flush();
  assert.equal(c.document.querySelector('[data-mode="short"]').getAttribute('aria-pressed'), 'true');
  assert.equal(c.document.querySelector('[data-mode-note]').textContent, StartScreen.modeNote('short'));
});

test('the focus session has its own page title', () => {
  const { document: d } = parseHTML(read('praktiki/fokus-sessiya/index.html'));
  assert.equal(d.querySelector('title').textContent, 'Фокус-сессия с котом: поставь таймер и сделай дело — Вдох с котом');
});
