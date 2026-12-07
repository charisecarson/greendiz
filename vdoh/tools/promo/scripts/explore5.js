const { chromium } = require('playwright');
const RAWS = '/home/user/greendiz/vdoh/tools/promo/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ru-RU' });
  c.setDefaultTimeout(5000);
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/zaryadka/', { waitUntil: 'networkidle' }); await w(800);
  await p.screenshot({ path: RAWS + '/z0.png' });
  await p.evaluate(() => scrollTo(0, 400)); await w(400); await p.screenshot({ path: RAWS + '/z0b.png' });
  console.log((await p.locator('main').innerText()).slice(0, 900).replace(/\n+/g, '|'));
  await p.evaluate(() => scrollTo(0, 0));
  await p.getByText('Начать зарядку').first().tap(); await w(2500); await p.screenshot({ path: RAWS + '/z1.png' });
  await w(5000); await p.screenshot({ path: RAWS + '/z2.png' });
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
