const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../../site');
const ctx = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, TESTS, TEST_ORDER };`, ctx);
const { PRACTICES, TESTS, TEST_ORDER } = ctx.api;
const ARTICLES = require('../content').loadArticles();

const size = file => { const b = fs.readFileSync(file); return b.readUInt32BE(0) === 0x89504e47 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
const wanted = [
  ...PRACTICES.map(p => [`praktiki/${p.slug}`, `img/${p.ogImage || `og/${p.slug}.png`}`]),
  ...TEST_ORDER.map(k => [`testy/${TESTS[k].slug}`, `img/og/${TESTS[k].slug}.png`]),
  ...ARTICLES.map(a => [`stati/${a.slug}`, `img/og/${a.slug}.png`])
];

test('every practice, test and article has a 1200x630 preview image', () => {
  for (const [page, file] of wanted) {
    const full = path.join(root, file);
    assert.ok(fs.existsSync(full), `${page}: нет ${file}. Создать: node tools/make-og.js --missing`);
    assert.deepEqual(size(full), [1200, 630], file);
  }
});

test('every page points og:image at an existing file', () => {
  for (const [page, file] of wanted) {
    const html = fs.readFileSync(path.join(root, page, 'index.html'), 'utf8');
    const url = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.equal(new URL(url).pathname, `/${file}`, page);
  }
});
