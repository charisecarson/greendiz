const { chromium } = require('playwright');
const RAWS = '/home/user/greendiz/vdoh/tools/promo/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
const FR = [0.8, 0.45, 0.65, 0.3, 0.55];
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'ru-RU' });
  c.setDefaultTimeout(4000);
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/kompas-cennostej/', { waitUntil: 'networkidle' }); await p.getByText('Начать практику').first().tap(); await w(1500);
  for (let k = 0; k < 5; k++) {
    await p.locator('.opt, [class*=opt], button').filter({ hasText: /./ }).evaluateAll(() => 0);
    const first = p.locator('main button, #sheetBody button').filter({ hasText: /^(?!Дальше|Пропустить|Трудно|Назад|Выход|Свой|Добавить|Не предлагать).+/ }).first();
    await first.tap(); await w(400);
    await p.evaluate(() => scrollTo(0, 99999)); await w(300);
    const sl = await p.locator('input[type=range], [role=slider]').first().boundingBox().catch(() => null);
    const tr = sl || { x: 20, y: 529, width: 350, height: 10 };
    await p.touchscreen.tap(tr.x + tr.width * FR[k], tr.y + tr.height / 2); await w(400);
    await p.locator('button:has-text("Дальше")').first().tap(); await w(1000);
    await p.evaluate(() => scrollTo(0, 0)); await w(300);
    await p.screenshot({ path: RAWS + '/x-comp' + k + '.png' });
  }
  console.log((await p.locator('body').innerText()).slice(0, 200).replace(/\n/g, '|'));
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
