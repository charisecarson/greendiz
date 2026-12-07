const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');
const root = path.resolve(__dirname, '../../site');
const ctx = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { TESTS, TEST_ORDER, TEST_GLYPH };`, ctx);
const { TESTS, TEST_ORDER, TEST_GLYPH } = ctx.api;
const ARTICLES = require('../content').loadArticles();
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const text = v => typeof v === 'string' && v.trim().length > 0;
const page = (dir, slug) => parseHTML(fs.readFileSync(path.join(root, dir, slug, 'index.html'), 'utf8')).document;

test('every test is listed once, has the fields the pages need and a glyph', () => {
  assert.deepEqual([...TEST_ORDER].sort(), Object.keys(TESTS).sort());
  assert.equal(new Set(TEST_ORDER).size, TEST_ORDER.length);
  const slugs = TEST_ORDER.map(k => TESTS[k].slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const k of TEST_ORDER) {
    const t = TESTS[k];
    assert.match(t.slug, SLUG, k);
    for (const f of ['title', 'blurb', 'meta', 'source']) assert.ok(text(t[f]), `${k}.${f}`);
    assert.ok(text(TEST_GLYPH[k]), `${k} glyph`);
  }
});

test('every article has the fields the pages need and a body made of known blocks', () => {
  const slugs = ARTICLES.map(a => a.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const a of ARTICLES) {
    assert.match(a.slug, SLUG, a.slug);
    for (const f of ['title', 'lead', 'glyph']) assert.ok(text(a[f]), `${a.slug}.${f}`);
    assert.ok(Number.isInteger(a.min) && a.min > 0, `${a.slug}.min`);
    assert.ok(Array.isArray(a.body) && a.body.some(([k]) => k === 'p'), `${a.slug}.body`);
    for (const [k, v] of a.body) {
      assert.ok(['h', 'p', 'note', 'ul'].includes(k), `${a.slug}: unknown block ${k}`);
      if (k === 'ul') assert.ok(Array.isArray(v) && v.length && v.every(text), `${a.slug}: list`);
      else assert.ok(text(v), `${a.slug}: ${k}`);
    }
    for (const src of a.sources || []) assert.ok(src.length === 2 && text(src[0]) && /^https:\/\//.test(src[1]), `${a.slug}: source`);
  }
});

test('every test and article has a generated page, a catalog entry and an offline route', () => {
  const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const index = parseHTML(fs.readFileSync(path.join(root, 'index.html'), 'utf8')).document;
  for (const k of TEST_ORDER) {
    const t = TESTS[k], d = page('testy', t.slug);
    assert.equal(d.querySelector('h1.sh-h').textContent, t.title, k);
    assert.ok(sitemap.includes(`/testy/${t.slug}/`) && worker.includes(`/testy/${t.slug}/`), k);
    assert.ok(index.querySelector(`#practice-catalog a[href="/testy/${t.slug}/"]`), k);
  }
  for (const a of ARTICLES) {
    const d = page('stati', a.slug);
    assert.equal(d.querySelector('h1.sh-h').textContent, a.title, a.slug);
    assert.ok(sitemap.includes(`/stati/${a.slug}/`) && worker.includes(`/stati/${a.slug}/`), a.slug);
    assert.ok(index.querySelector(`a.acard[href="/stati/${a.slug}/"]`), a.slug);
  }
});

test('every article page ends with the help block and lists only https sources', () => {
  for (const a of ARTICLES) {
    const html = fs.readFileSync(path.join(__dirname, `../../site/stati/${a.slug}/index.html`), 'utf8');
    assert.ok(html.includes('Когда этого мало') && html.includes('href="/#help"'), `${a.slug}: help block`);
    assert.equal((html.match(/rel="noopener noreferrer"/g) || []).length, (a.sources || []).length, `${a.slug}: sources`);
    if (a.sources) assert.ok(html.indexOf('Когда этого мало') < html.indexOf('>Источники<'), `${a.slug}: order`);
  }
});
