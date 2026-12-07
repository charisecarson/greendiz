const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');
const root = path.resolve(__dirname, '../../site');
const ctx = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, TESTS, TEST_ORDER };`, ctx);
const { PRACTICES, TESTS, TEST_ORDER } = ctx.api;
const ARTICLES = require('../content').loadArticles();
const doc = route => parseHTML(fs.readFileSync(path.join(root, route, 'index.html'), 'utf8')).document;
const hrefs = d => [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
const practiceSlugs = new Set(PRACTICES.map(p => p.slug));
const articleSlugs = new Set(ARTICLES.map(a => a.slug));

test('article links point to existing practices and tests, and every article offers something to try', () => {
  for (const a of ARTICLES) {
    const practices = a.practices || [];
    assert.equal(new Set(practices).size, practices.length, a.slug);
    for (const s of practices) assert.ok(practiceSlugs.has(s), `${a.slug} → ${s}`);
    const tests = TEST_ORDER.filter(k => TESTS[k].article === a.slug);
    assert.ok(practices.length + tests.length >= 2, a.slug);
  }
  for (const k of TEST_ORDER) if (TESTS[k].article) assert.ok(articleSlugs.has(TESTS[k].article), k);
});

test('articles link to their practices and tests; practice pages carry no article block, test pages link to their article only from the explanation', () => {
  for (const a of ARTICLES) {
    const links = hrefs(doc(`stati/${a.slug}`));
    for (const s of a.practices || []) {
      assert.ok(links.includes(`/praktiki/${s}/`), `${a.slug} → ${s}`);
      assert.ok(!hrefs(doc(`praktiki/${s}`)).includes(`/stati/${a.slug}/`), `${s} без ссылки на ${a.slug}`);
    }
    for (const k of TEST_ORDER.filter(k => TESTS[k].article === a.slug)) {
      assert.ok(links.includes(`/testy/${TESTS[k].slug}/`), `${a.slug} → ${k}`);
      assert.ok(doc(`testy/${TESTS[k].slug}`).querySelector(`.art-body a[href="/stati/${a.slug}/"]`), `${k} ссылается на ${a.slug} из пояснения`);
      assert.ok(!doc(`testy/${TESTS[k].slug}`).querySelector(`.sh-actions a[href="/stati/${a.slug}/"], .foot-box a[href="/stati/${a.slug}/"]`), k);
    }
  }
});

test('list pages link to every practice, test and article; the author page exists and is linked from articles', () => {
  const all = (route, items) => { const links = hrefs(doc(route)); for (const i of items) assert.ok(links.includes(i), `${route} → ${i}`); };
  all('praktiki', PRACTICES.map(p => `/praktiki/${p.slug}/`));
  all('testy', TEST_ORDER.map(k => `/testy/${TESTS[k].slug}/`));
  all('stati', ARTICLES.map(a => `/stati/${a.slug}/`));
  assert.equal(doc('o-proekte').querySelector('h1').textContent.trim().length > 0, true);
  for (const a of ARTICLES) assert.ok(hrefs(doc(`stati/${a.slug}`)).includes('/o-proekte/#avtor'), a.slug);
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  for (const r of ['praktiki', 'testy', 'stati', 'o-proekte']) assert.ok(sitemap.includes(`/${r}/</loc>`) && worker.includes(`"/${r}/"`), r);
});

test('articles are plain links on the home page, and the app no longer opens them in a sheet', () => {
  const home = doc('.');
  const cards = [...home.querySelectorAll('#articleList a.acard')];
  assert.equal(cards.length, ARTICLES.length);
  for (const c of cards) assert.ok(articleSlugs.has(c.getAttribute('href').replace(/^\/stati\/|\/$/g, '')) && !c.hasAttribute('data-article'));
  assert.ok(hrefs(home).includes('/stati/'));
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.doesNotMatch(app, /openArticle|data-article|articleBySlug/);
  assert.doesNotMatch(app, /Почитать по теме/);
});

test('every test page explains the result: both headings, text from content/tests.json, placed after the start button', () => {
  const about = require('../content').loadTestsAbout();
  assert.deepEqual(Object.keys(about).sort(), [...TEST_ORDER].sort());
  for (const k of TEST_ORDER) {
    const d = doc(`testy/${TESTS[k].slug}`), box = d.querySelector('.art-body');
    assert.ok(about[k].read.length > 150 && about[k].next.length > 150, k);
    assert.deepEqual([...box.querySelectorAll('h2')].map(h => h.textContent), ['Как понимать результат', 'Что делать дальше'], k);
    assert.ok(box.textContent.includes(about[k].read) && box.textContent.includes(about[k].next), k);
    const raw = fs.readFileSync(path.join(root, `testy/${TESTS[k].slug}`, 'index.html'), 'utf8');
    assert.ok(raw.indexOf('data-launch') > 0 && raw.indexOf('data-launch') < raw.indexOf('class="art-body"'), k);
  }
});
