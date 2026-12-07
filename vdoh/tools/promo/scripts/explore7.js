const { chromium } = require('playwright');
const RAWS = '/home/user/greendiz/vdoh/tools/promo/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ru-RU' });
  c.setDefaultTimeout(5000);
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); localStorage.setItem('vdoh-tip-words', '1'); } catch (e) {} });
  const p = await c.newPage(); await p.goto('http://localhost:8765/moe/', { waitUntil: 'networkidle' }); await w(800);
  await p.screenshot({ path: RAWS + '/m0.png' });
  console.log((await p.locator('main').innerText()).slice(0, 700).replace(/\n+/g, '|'));
  for (const s of ['diary', 'history', 'saved']) { await p.goto('http://localhost:8765/moe/' + s + '/', { waitUntil: 'networkidle' }); await w(600); await p.screenshot({ path: RAWS + '/m-' + s + '.png' }); console.log(s, (await p.locator('main').innerText()).slice(0, 300).replace(/\n+/g, '|')); }
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
