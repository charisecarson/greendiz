const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pageHarness = require('./helpers/page-dom.cjs');
const root = path.resolve(__dirname, '../../site');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sitemap = read('sitemap.xml');
const routes = [...sitemap.matchAll(/<loc>https:\/\/vdoh-s-kotom\.ru(\/[^<]*)<\/loc>/g)].map(m => m[1]).filter(r => r !== '/');
const ARTICLE = '/stati/kogda-pora-obratitsya/';

test('every generated page has the dark footer with the same five links and no old link row', () => {
  assert.ok(routes.length > 50);
  for (const r of routes) {
    const html = read(`${r}index.html`);
    assert.equal(html.split('<footer class="page-foot">').length, 2, r);
    assert.doesNotMatch(html, /static-foot/, r);
    const foot = html.match(/<footer class="page-foot">([\s\S]*?)<\/footer>/)[1];
    assert.deepEqual([...foot.matchAll(/<a href="([^"]+)">(?:<svg[\s\S]*?<\/svg>)?([^<]+)<\/a>/g)].map(m => [m[1], m[2]]),
      [['/praktiki/', 'Практики'], ['/testy/', 'Тесты'], ['/stati/', 'Статьи'], ['/moe/', 'Моё'], ['/o-proekte/', 'О проекте']], r);
    assert.match(html, /<body class="has-foot">/, r);
  }
});

test('practice and test pages have no Подробнее block and no article links outside the test explanation; the old author address is gone', () => {
  for (const r of routes.filter(r => /^\/(praktiki|testy)\/./.test(r))) {
    const html = read(`${r}index.html`).replace(/<template[\s\S]*?<\/template>/, '').replace(/<div class="art-body">[\s\S]*?<\/div>/, '');
    assert.doesNotMatch(html, /Подробнее|Все практики|Скрыть из подборок/, r);
    assert.doesNotMatch(html, /href="\/stati\/[a-z]/, r);
  }
  assert.ok(!fs.existsSync(path.join(root, 'avtor')));
  assert.ok(sitemap.includes('/o-proekte/</loc>') && !sitemap.includes('/avtor/'));
});

test('the row above the footer: Back on the left, the hide button on the right; articles have no «Все практики» link', () => {
  for (const r of routes.filter(r => /^\/praktiki\/./.test(r))) {
    const html = read(`${r}index.html`);
    if (html.includes('data-static-hide')) assert.match(html, /<div class="foot-row"><a class="link-btn foot-back" href="\/praktiki\/" data-site-back>[\s\S]*?Назад<\/a><button class="link-btn" type="button" data-static-hide disabled>Не предлагать эту практику<\/button><\/div>/, r);
  }
  for (const r of routes.filter(r => /^\/testy\/./.test(r))) assert.match(read(`${r}index.html`), /<div class="foot-box"><div class="foot-row"><a class="link-btn foot-back" href="\/testy\/" data-site-back>/, r);
  for (const r of routes.filter(r => /^\/stati\/./.test(r))) assert.doesNotMatch(read(`${r}index.html`), /href="\/praktiki\/">Все практики/, r);
  assert.match(read('o-proekte/index.html'), /<h1 class="sh-h">«Вдох с котом»<\/h1>[\s\S]*id="avtor"/);
  assert.ok(read(`${ARTICLE}index.html`.slice(1)).includes('<h2 class="mini-h">Ещё почитать</h2>'));
});

test('Back goes to the previous page of the site, otherwise follows the link', () => {
  const fresh = pageHarness('/praktiki/dlinnyj-vydoh/');
  assert.equal(fresh.click('[data-site-back]').defaultPrevented, false);
  const inside = pageHarness('/praktiki/dlinnyj-vydoh/');
  Object.defineProperty(inside.document, 'referrer', { value: 'https://vdoh.test/stati/' });
  inside.history.pushState(null, '', '/praktiki/dlinnyj-vydoh/');
  assert.equal(inside.click('[data-site-back]').defaultPrevented, true);
  assert.equal(inside.history.length, 2);
  const outside = pageHarness('/praktiki/dlinnyj-vydoh/');
  Object.defineProperty(outside.document, 'referrer', { value: 'https://example.com/' });
  outside.history.pushState(null, '', '/praktiki/dlinnyj-vydoh/');
  assert.equal(outside.click('[data-site-back]').defaultPrevented, false);
});

test('the footer is dark in both themes and stays at the bottom of short pages', () => {
  const css = read('css/style.css');
  assert.match(css, /--foot-bg: #1B1B1B;[\s\S]*--foot-bg: #2A2723;/);
  assert.match(css, /body\.has-foot \{ min-height: 100dvh; display: flex; flex-direction: column; \}/);
  assert.match(css, /body\.has-foot > main \{ flex: 1 0 auto; \}/);
  assert.match(css, /\.static-page \{ display: flex; flex-direction: column; padding-bottom: 48px; \}/);
  assert.doesNotMatch(css, /prefers-reduced-motion[^{]*\{[^}]*page-foot/);
});

test('the menu opens the About page, not a section of the home page', () => {
  for (const f of ['index.html', 'praktiki/index.html', 'testy/trevoga/index.html', 'o-proekte/index.html']) {
    const menu = read(f).match(/<nav class="menu-nav"[\s\S]*?<\/nav>/)[0];
    assert.match(menu, /<a href="\/o-proekte\/"[^>]*>О проекте/, f);
    assert.doesNotMatch(menu, /href="#about"/, f);
  }
});

test('the About page has the hub cards, a visible "Делаю сайты" block and the project mailbox', () => {
  const html = read('o-proekte/index.html');
  assert.match(html, /А ещё я делаю сайты для психологов и не только — обращайтесь![\s\S]*href="https:\/\/psy\.greendiz\.ru"[\s\S]*href="https:\/\/greendiz\.ru"/);
  assert.match(html, /<h2 id="contact-title">Написать мне<\/h2>[\s\S]*<a href="mailto:info@vdoh-s-kotom\.ru">info@vdoh-s-kotom\.ru<\/a>/);
  for (const h of ['/praktiki/', '/testy/', '/moe/', '/stati/', '/esli-nakrylo/']) assert.match(html, new RegExp(`class="(pcard hub-card|hub-sos)" href="${h}"`));
  assert.doesNotMatch(html, /достоверные источники/);
  assert.doesNotMatch(html, /greendiz\.ru"[^>]*>для психологов/);
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).find(x => x['@type'] === 'ProfilePage');
  assert.equal(ld.mainEntity.email, 'info@vdoh-s-kotom.ru');
  assert.ok(html.indexOf('class="hub-grid"') < html.indexOf('<article class="author"') && html.indexOf('id="avtor"') < html.indexOf('author-sites') && html.indexOf('author-sites') < html.indexOf('id="contact-title"'));
});
