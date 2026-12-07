const { chromium } = require('playwright');
const P = '/home/user/greendiz/vdoh/tools/promo', RAWS = P + '/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ru-RU' });
  c.setDefaultTimeout(4000);
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const open = async s => { const p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/' + s + '/', { waitUntil: 'networkidle' }); await p.getByText('Начать практику').first().tap(); await w(1500); return p; };
  const p = await open('kompas-cennostej');
  for (let k = 0; k < 5; k++) {
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.className.includes('opt') || x.closest('[class*=choice]')); });
    const opts = await p.locator('button').allInnerTexts();
    if (k === 0) console.log(JSON.stringify(opts));
    await p.locator('button', { hasText: /^(Быть внимательным|Работать|Развиваться|Заботиться|Отдыхать|Находить)/ }).first().tap().catch(e => console.log('opt', k)); await w(400);
    await p.locator('button:has-text("Дальше")').first().scrollIntoViewIfNeeded().catch(() => {});
    await p.locator('button:has-text("Дальше")').first().tap().catch(e => console.log('next', k)); await w(1000);
    await p.screenshot({ path: RAWS + '/x-comp' + k + '.png' });
  }
  console.log((await p.locator('body').innerText()).slice(0, 300));
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
