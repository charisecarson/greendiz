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
  const snap = async (p, n) => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n); };
  const p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/zaryadka/', { waitUntil: 'networkidle' }); await w(800);
  await p.getByText('Короткая', { exact: true }).tap(); await w(600); await snap(p, 'z-start');
  await p.evaluate(() => scrollTo(0, 262)); await w(700); await snap(p, 'z-start2'); await p.evaluate(() => scrollTo(0, 0)); await w(400);
  await p.getByText('Начать зарядку').first().tap(); await w(2500);
  const next = async () => { await p.touchscreen.tap(257, 738); await w(1500); };
  await snap(p, 'z-ex1');
  for (let i = 0; i < 3; i++) await next();
  await snap(p, 'z-ex2');
  for (let i = 0; i < 4; i++) await next();
  await snap(p, 'z-ex3');
  for (let i = 0; i < 4; i++) await next();
  await snap(p, 'z-ex4');
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
