const { chromium } = require('playwright');
const cp = require('child_process'), fs = require('fs');
const P = '/home/user/greendiz/vdoh/tools/promo';
const OUT = P + '/work/st', RAWS = P + '/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
function framed(raw, name) {
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-i', OUT + '/st-light.png', '-filter_complex', '[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:54[t];[t][b]vstack[v];[v][1:v]overlay=0:0[w]', '-map', '[w]', '-frames:v', '1', OUT + '/' + name + '.png']);
}
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true, colorScheme: 'light', locale: 'ru-RU' });
  c.setDefaultTimeout(5000);
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const open = async s => { const p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/' + s + '/', { waitUntil: 'networkidle' }); await p.getByText('Начать практику').first().tap(); await w(1500); return p; };
  const snap = async (p, n) => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n); };
  let p = await open('koleso-emocij');
  const big = (await p.locator('svg').evaluateAll(a => a.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }))).find(r => r[2] > 250);
  await p.touchscreen.tap(big[0] + big[2] * 0.72, big[1] + big[3] * 0.25); await w(700);
  await p.touchscreen.tap(big[0] + big[2] * 0.82, big[1] + big[3] * 0.45); await w(900); await snap(p, 'p-wheel');
  p = await open('karta-tela');
  await p.touchscreen.tap(195, 300); await w(800);
  await p.getByText('сжато', { exact: true }).tap(); await w(300); await p.getByText('колотится', { exact: true }).tap(); await w(500);
  await p.getByRole('button', { name: 'Готово' }).tap(); await w(1200); await p.evaluate(() => scrollTo(0, 0)); await w(600); await snap(p, 'p-body');
  p = await open('kompas-cennostej');
  const FR = [0.8, 0.45, 0.65, 0.3];
  for (let k = 0; k < 4; k++) {
    await p.locator('main button, #sheetBody button').filter({ hasText: /^(?!Дальше|Пропустить|Трудно|Назад|Выход|Свой|Добавить|Не предлагать).+/ }).first().tap(); await w(400);
    await p.evaluate(() => scrollTo(0, 99999)); await w(300);
    const sl = await p.locator('input[type=range], [role=slider]').first().boundingBox().catch(() => null) || { x: 20, y: 529, width: 350, height: 10 };
    await p.touchscreen.tap(sl.x + sl.width * FR[k], sl.y + sl.height / 2); await w(400);
    await p.locator('button:has-text("Дальше")').first().tap(); await w(1000);
  }
  await p.evaluate(() => scrollTo(0, 0)); await w(500); await snap(p, 'p-compass');
  p = await open('tri-scenariya');
  await p.locator('textarea').first().fill('Не успею сдать проект вовремя'); await w(300);
  await p.locator('button:has-text("Дальше")').first().tap(); await w(1200); await snap(p, 'p-scen');
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
