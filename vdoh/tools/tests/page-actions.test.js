const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/practice-dom.cjs');

function setup({ storage = {}, id = 'exhale', share = false, locks } = {}) {
  const h = harness({ storage });
  const copied = [], shared = [];
  h.context.navigator.clipboard = { async writeText(url) { copied.push(url); } };
  if (share) h.context.navigator.share = async data => { shared.push(data); };
  if (locks) h.context.navigator.locks = locks;
  h.context.appTest.openPractice(id); h.flush();
  return { h, copied, shared, d: h.document, fav: h.document.querySelector('[data-static-fav]'), hide: h.document.querySelector('[data-static-hide]'), share: h.document.querySelector('[data-static-share]') };
}
const storageEvent = h => { const e = new h.context.window.Event('storage'); e.key = null; h.context.window.dispatchEvent(e); h.flush(); };

test('page actions retain other saved entries and reflect external storage changes', () => {
  const s = setup({ storage: { 'vdoh-fav': '["other"]' } }), { h } = s;
  h.click('[data-static-fav]');
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')).sort(), ['exhale', 'other']);
  assert.equal(s.fav.getAttribute('aria-pressed'), 'true');
  h.click('[data-static-hide]');
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), ['exhale']);
  assert.equal(s.hide.textContent, 'Предлагать снова');
  h.click('[data-static-hide]');
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), []);
  h.store.set('vdoh-fav', '["other"]'); storageEvent(h);
  assert.equal(s.fav.getAttribute('aria-pressed'), 'false');
});

test('page sharing uses the canonical URL through native sharing or the clipboard', async () => {
  for (const native of [false, true]) {
    const s = setup({ share: native });
    s.h.click('[data-static-share]'); await s.h.settle();
    const url = native ? s.shared[0].url : s.copied[0];
    assert.match(url, /\/praktiki\/dlinnyj-vydoh\/$/);
    assert.equal(url.startsWith('https://'), true);
  }
});

test('unavailable storage disables mutation controls without blocking sharing', () => {
  const h = harness();
  const bad = () => { throw new Error('blocked'); };
  h.context.localStorage.getItem = bad; h.context.localStorage.setItem = bad;
  h.context.appTest.openPractice('exhale'); h.flush();
  assert.equal(h.document.querySelector('[data-static-fav]').disabled, true);
  assert.equal(h.document.querySelector('[data-static-hide]').disabled, true);
  assert.equal(h.document.querySelector('[data-static-share]').disabled, false);
});

test('page favorite mutation waits for the shared lock and retains intervening additions', async () => {
  let run, name;
  const s = setup({ locks: { request(n, fn) { name = n; run = fn; return Promise.resolve(); } } });
  s.h.click('[data-static-fav]'); assert.ok(run); assert.equal(s.h.store.get('vdoh-fav'), undefined);
  s.h.store.set('vdoh-fav', '["other"]'); await run();
  assert.equal(name, 'vdoh-list:vdoh-fav');
  assert.deepEqual(JSON.parse(s.h.store.get('vdoh-fav')).sort(), ['exhale', 'other']);
});

test('the practice pages share one set of controls: no separate page script, no launch cover', () => {
  const fs = require('node:fs'), path = require('node:path');
  const site = path.resolve(__dirname, '../../site');
  for (const gone of ['js/entry.js', 'js/practice-page.js']) assert.equal(fs.existsSync(path.join(site, gone)), false, gone);
  for (const dir of ['praktiki', 'testy']) for (const slug of fs.readdirSync(path.join(site, dir), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)) {
    const html = fs.readFileSync(path.join(site, dir, slug, 'index.html'), 'utf8');
    assert.doesNotMatch(html, /app-template|data-scripts|entry\.js|practice-page\.js|#p\/|#t\//, `${dir}/${slug}`);
  }
  assert.doesNotMatch(fs.readFileSync(path.join(site, 'css/style.css'), 'utf8'), /launch-cover|data-launch-practice|app-launching/);
});
