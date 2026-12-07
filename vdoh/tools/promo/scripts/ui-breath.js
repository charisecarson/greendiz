const { chromium } = require('playwright');
const OUT = '/home/user/greendiz/vdoh/tools/promo/work/st';
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ru-RU' });
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const p = await c.newPage(); await p.goto('http://localhost:8765/', { waitUntil: 'networkidle' }); await w(600);
  await p.click('[data-set]'); await w(900);
  await p.locator('button.rhythm', { hasText: 'Успокоиться' }).click(); await w(300);
  const el = { 'ui-rhythm': '.rhythms', 'ui-sound': '.vizes:has([data-s])', 'ui-vib': '.switch', 'ui-viz': '.vizes:has([data-z])' };
  for (const [n, sel] of Object.entries(el)) { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await w(300); await l.screenshot({ path: `${OUT}/${n}.png` }); const b = await l.boundingBox(); console.log(n, Math.round(b.width), Math.round(b.height)); }
  await br.close();
})();
