const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const repo = path.join(__dirname, '..', '..');
const root = path.join(repo, 'site');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const entries = [...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?<\/url>/g)].map(m => ({ loc: m[1], mod: m[2] }));

test('every sitemap url has a valid lastmod that is not in the future', () => {
  assert.ok(entries.length > 50);
  const today = new Date().toISOString().slice(0, 10);
  for (const e of entries) {
    assert.match(e.mod || '', /^\d{4}-\d{2}-\d{2}$/, e.loc);
    assert.ok(e.mod <= today, e.loc);
  }
});

test('tools/lastmod.json matches the sitemap and is the source of its dates', () => {
  const stored = JSON.parse(fs.readFileSync(path.join(repo, 'tools/lastmod.json'), 'utf8'));
  assert.deepEqual(Object.keys(stored).sort(), entries.map(e => e.loc).sort());
  for (const e of entries) assert.equal(stored[e.loc].date, e.mod, e.loc);
});

test('practice, test and article pages carry BreadcrumbList next to their main markup', () => {
  const pages = entries.map(e => new URL(e.loc).pathname).filter(p => /^\/(praktiki|testy|stati)\/[^/]+\/$/.test(p));
  assert.ok(pages.length > 40);
  for (const route of pages) {
    const html = fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const crumbs = ld.find(x => x['@type'] === 'BreadcrumbList');
    assert.ok(crumbs, route);
    assert.equal(crumbs.itemListElement.length, 3, route);
    assert.equal(crumbs.itemListElement[1].item, `https://vdoh-s-kotom.ru/${route.split('/')[1]}/`, route);
    assert.equal(crumbs.itemListElement[0].item, 'https://vdoh-s-kotom.ru/');
    assert.equal(crumbs.itemListElement[2].item, html.match(/<link rel="canonical" href="([^"]+)"/)[1], route);
    assert.ok(ld.some(x => ['HowTo', 'WebPage', 'Article'].includes(x['@type'])), route);
  }
});

test('article pages show author and dates below the text and describe them in Article markup', () => {
  const today = new Date().toISOString().slice(0, 10);
  const stored = JSON.parse(fs.readFileSync(path.join(repo, 'tools/lastmod.json'), 'utf8'));
  const slugs = entries.map(e => new URL(e.loc).pathname).filter(p => /^\/stati\/[^/]+\/$/.test(p));
  assert.ok(slugs.length >= 5);
  for (const route of slugs) {
    const html = fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).find(x => x['@type'] === 'Article');
    assert.match(ld.datePublished, /^\d{4}-\d{2}-\d{2}$/, route);
    assert.ok(ld.datePublished <= today, route);
    assert.equal(ld.dateModified, stored['https://vdoh-s-kotom.ru' + route].date, route);
    assert.ok(ld.dateModified >= ld.datePublished, route);
    assert.equal(ld.author.url, 'https://vdoh-s-kotom.ru/o-proekte/');
    assert.equal(ld.publisher.name, 'Вдох с котом');
    assert.match(ld.image, /\/img\/og\/.+\.png$/);
    const meta = html.match(/<div class="p-facts art-meta"><span class="tag">([^<]*)<a href="\/o-proekte\/#avtor">Анастасия<\/a>([^<]*)<\/span><\/div>/);
    assert.ok(meta, route);
    assert.ok(html.indexOf('art-meta') > html.indexOf('art-body'), route);
    assert.match(meta[2], /Опубликовано \d{1,2} [а-я]+ \d{4}/, route);
  }
});

test('page titles fit 65 characters; the brand tail is dropped only when it would not fit', () => {
  for (const { loc } of entries) {
    const route = new URL(loc).pathname;
    const file = route === '/' ? path.join(root, 'index.html') : path.join(root, route, 'index.html');
    const title = fs.readFileSync(file, 'utf8').match(/<title>([^<]*)<\/title>/)[1];
    assert.ok(title.length <= 65, `${route}: ${title.length}`);
    if (route !== '/') assert.ok(title.endsWith(' — Вдох с котом') || title.length + 15 > 65, route);
  }
});
