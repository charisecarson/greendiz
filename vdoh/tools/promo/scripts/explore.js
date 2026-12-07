const { chromium } = require('playwright');
const P = '/home/user/greendiz/vdoh/tools/promo', RAWS = P + '/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ru-RU' });
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const open = async s => { const p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/' + s + '/', { waitUntil: 'networkidle' }); await p.getByText('Начать практику').first().tap(); await w(1500); return p; };
  let p = await open('koleso-emocij');
  const svgs = await p.locator('svg').evaluateAll(a => a.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }));
  console.log(JSON.stringify(svgs.filter(r => r[2] > 250)));
  const big = svgs.find(r => r[2] > 250);
  await p.touchscreen.tap(big[0] + big[2] * 0.72, big[1] + big[3] * 0.25); await w(900); await p.screenshot({ path: RAWS + '/x-wheel1.png' });
  await p.touchscreen.tap(big[0] + big[2] * 0.82, big[1] + big[3] * 0.45); await w(900); await p.screenshot({ path: RAWS + '/x-wheel2.png' });
  p = await open('kompas-cennostej');
  for (let k = 0; k < 4; k++) { await p.locator('button').filter({ hasText: /^(Быть|Говорить|Работать|Отдыхать|Заботиться|Искать|Учиться|Любить|Беречь|Ценить)/ }).first().tap().catch(() => {}); await w(300); await p.getByRole('button', { name: 'Дальше' }).tap().catch(() => {}); await w(900); await p.screenshot({ path: RAWS + '/x-comp' + k + '.png' }); }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
