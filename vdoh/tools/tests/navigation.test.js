const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const harness = require('./helpers/app-dom.cjs');
const pageHarness = require('./helpers/page-dom.cjs');
const { parseHTML } = require('linkedom');
const { manifest } = require('../build.js');
const { idOf } = require('./helpers/slug.cjs');
const root = path.resolve(__dirname, '../../site');
const repo = path.resolve(__dirname, '../..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const tap = (h, el, init = {}) => {
  const e = new h.context.window.Event('click', { bubbles: true, cancelable: true });
  Object.assign(e, { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }, init);
  el.dispatchEvent(e); h.flush();
  return e;
};

test('practice and test cards on the home page are plain links to their pages', () => {
  const h = harness();
  const cards = [...h.document.querySelectorAll('#shelfPanel a.pcard')];
  assert.ok(cards.length >= 8);
  for (const a of cards) { assert.match(a.getAttribute('href'), /^\/praktiki\/[\w-]+\/$/); assert.ok(idOf(a)); assert.equal(a.hasAttribute('data-open'), false); assert.equal(tap(h, a).defaultPrevented, false); }
  h.click('[data-shelf="tests"]');
  const tests = [...h.document.querySelectorAll('#testList a.tcard')];
  assert.ok(tests.length >= 5);
  for (const a of tests) { assert.match(a.getAttribute('href'), /^\/(praktiki|testy)\/[\w-]+\/$/); assert.equal(tap(h, a).defaultPrevented, false); }
  assert.deepEqual(h.errors, []);
  assert.equal(h.document.querySelector('#sheet'), null);
  assert.equal(h.assigned.length, 0);
});

test('the mood field leads to the long test and to the SOS page by links', () => {
  const h = harness();
  h.context.appTest.setMood({ x: .1, y: .1 }, []); h.context.appTest.renderMoodOut();
  const sos = h.document.querySelector('#moodOut a[href="/esli-nakrylo/"]');
  assert.ok(sos);
  h.click('#moodOut [data-long]');
  const test = [...h.document.querySelectorAll('#moodOut a.btn')].find(a => /^\/testy\//.test(a.getAttribute('href')));
  assert.ok(test);
  assert.equal(tap(h, test).defaultPrevented, false);
});

test('hash addresses of the old window are ignored; section hashes still work', () => {
  for (const hash of ['#p/dlinnyj-vydoh', '#t/trevoga', '#moe', '#sos', '#p/missing']) {
    const h = harness({ url: 'https://vdoh.test/' + hash });
    assert.deepEqual(h.assigned, [], hash);
    assert.equal(h.context.location.hash, hash);
    assert.equal(h.document.querySelector('#sheet'), null, hash);
    assert.deepEqual(h.errors, [], hash);
  }
  const help = harness({ url: 'https://vdoh.test/#help' });
  assert.equal(help.document.querySelector('#helpMore').open, true);
  const tests = harness({ url: 'https://vdoh.test/#tests' });
  assert.equal(tests.document.querySelector('[data-shelf="tests"]').getAttribute('aria-selected'), 'true');
});

test('Back closes the menu and a popup before leaving; the home keeps the browser scroll restoration', () => {
  const h = harness();
  h.click('#burger');
  assert.equal(h.document.querySelector('#menu').classList.contains('open'), true);
  h.history.back(); h.flush();
  assert.equal(h.document.querySelector('#menu').classList.contains('open'), false);
  assert.equal(h.stack.length, 2);
  h.click('#burger'); h.click('#burger');
  assert.equal(h.document.querySelector('#menu').classList.contains('open'), false);
  assert.doesNotMatch(read('js/app.js'), /scrollRestoration/);
});

test('the SOS page lists the steps as links, shows the plan only when it exists and is not indexed', () => {
  const html = read('esli-nakrylo/index.html');
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+\/esli-nakrylo\/">/);
  assert.doesNotMatch(read('sitemap.xml'), /esli-nakrylo/);
  assert.match(read('sw.js'), /"\/esli-nakrylo\/"/);
  const d = parseHTML(html).document;
  assert.deepEqual([...d.querySelectorAll('.sos-steps a.btn')].map(a => a.getAttribute('href')), ['/praktiki/dvojnoj-vdoh/', '/praktiki/5-4-3-2-1/', '/#help']);
  assert.ok(d.querySelector('[data-myplan][hidden]'));
  assert.match(d.querySelector('.sos-note').textContent, /103 или 112/);
  assert.deepEqual([...d.querySelectorAll('script[src]')].map(s => s.getAttribute('src').replace(/\?.*/, '')), ['/js/header.js', '/js/sos-page.js']);
  const none = pageHarness('/esli-nakrylo/');
  assert.equal(none.$('[data-myplan]').hidden, true);
  const saved = pageHarness('/esli-nakrylo/', { storage: { 'vdoh-plan-hard': '{"signs":["a"]}' } });
  assert.equal(saved.$('[data-myplan]').hidden, false);
  assert.equal(saved.$('[data-myplan]').getAttribute('href'), '/praktiki/plan-na-trudnye-dni/');
  const broken = pageHarness('/esli-nakrylo/', { storage: { 'vdoh-plan-hard': '[1]' } });
  assert.equal(broken.$('[data-myplan]').hidden, true);
  assert.deepEqual([none, saved, broken].flatMap(x => x.errors), []);
  for (const f of ['index.html', 'praktiki/dlinnyj-vydoh/index.html', 'testy/trevoga/index.html', 'moe/index.html']) {
    assert.match(read(f), /<a class="link-btn" href="\/esli-nakrylo\/">Если накрыло прямо сейчас<\/a>/, f);
    assert.doesNotMatch(read(f), /data-sos|\/#sos/, f);
  }
});

test('the letter from the past opens the letters in Mine', () => {
  const h = harness({ storage: { 'vdoh-future': JSON.stringify([{ t: 1, at: 2, text: 'x' }]) } });
  h.timed();
  h.click('#toast .toast-btn');
  assert.deepEqual(h.assigned, ['/moe/saved/future_/']);
});

test('no remains of the window, hash routes and aliases in the build', () => {
  for (const f of ['index.html', 'sw.js', 'js/app.js']) assert.doesNotMatch(read(f), /SLUG_ALIAS|skanirovanie-tela|tihij-kokon|openFromURL|#p\/|#t\//, f);
  for (const dir of ['p', 't', 'a', 'avtor', 'praktiki/skanirovanie-tela', 'praktiki/tihij-kokon']) assert.equal(fs.existsSync(path.join(root, dir)), false, dir);
  const build = fs.readFileSync(path.join(repo, 'tools/build-pages.js'), 'utf8');
  assert.doesNotMatch(build, /appTemplate|app-template|SLUG_ALIAS|#p\/|#t\/|oldUrl/);
  assert.doesNotMatch(fs.readFileSync(path.join(repo, 'src/data/practices.js'), 'utf8'), /SLUG_ALIAS/);
  assert.equal(fs.existsSync(path.join(repo, 'src/pages/entry.js')), false);
  assert.equal(fs.existsSync(path.join(repo, 'src/pages/practice-page.js')), false);
  const m = manifest();
  assert.deepEqual(Object.keys(m.scripts).filter(k => /entry|practice-page/.test(k)), []);
  assert.doesNotMatch(read('sitemap.xml'), /skanirovanie|tihij/);
});

test('the home script is self-contained and keeps only the home modules', async () => {
  const es = require('esbuild');
  const parts = manifest().scripts['js/app.js'].parts;
  assert.ok(parts.every(p => typeof p === 'string'));
  const entry = parts.map(p => `import './${p}';`).join('\n');
  const r = await es.build({ stdin: { contents: entry, resolveDir: path.join(repo, 'src'), sourcefile: 'x.js' }, bundle: true, metafile: true, write: false, format: 'iife', logLevel: 'silent' });
  const listed = new Set(parts);
  const missing = Object.keys(r.metafile.inputs).map(f => f.replace(/^src\//, '')).filter(f => /^app\//.test(f) && !listed.has(f));
  assert.deepEqual(missing, []);
  const app = read('js/app.js');
  assert.ok(Buffer.byteLength(app) < 140000, `размер ${Buffer.byteLength(app)}`);
  assert.doesNotMatch(app, /RUNNERS|openSheet|practiceCheckpoint|sheetBody|StartScreen|renderMine/);
  new vm.Script(app);
});
