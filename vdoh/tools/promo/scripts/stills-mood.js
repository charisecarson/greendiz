const { chromium } = require('playwright');
const cp = require('child_process'), fs = require('fs');
const P = '/home/user/greendiz/vdoh/tools/promo';
const OUT = P + '/work/st', RAWS = P + '/work/stills'; fs.mkdirSync(RAWS, { recursive: true });
const w = ms => new Promise(r => setTimeout(r, ms));
function framed(raw, name, dark) {
  const st = OUT + (dark ? '/st-dark.png' : '/st-light.png');
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-i', st, '-filter_complex', '[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:54[t];[t][b]vstack[v];[v][1:v]overlay=0:0[w]', '-map', '[w]', '-frames:v', '1', OUT + '/' + name + '.png']);
}
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true, colorScheme: 'light', locale: 'ru-RU' });
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); localStorage.setItem('vdoh-tip-words', '1'); } catch (e) {} });
  const p = await c.newPage(); await p.goto('http://localhost:8765/', { waitUntil: 'networkidle' }); await w(800);
  const snap = async n => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n, false); };
  await p.evaluate(() => { const m = document.getElementById('mood'); scrollTo(0, m.getBoundingClientRect().top + scrollY - 76); });
  await w(1500); await snap('m-field');
  const box = await p.locator('#mood').boundingBox();
  await p.touchscreen.tap(box.x + box.width * 0.24, box.y + box.height * 0.76); await w(1800);
  await snap('m-tap');
  await p.locator('#moodWords').getByText('устало', { exact: true }).tap(); await w(500);
  await p.locator('#moodWords').getByText('ругаю себя', { exact: true }).tap(); await w(600);
  await p.evaluate(() => { const m = document.getElementById('mood'); scrollTo(0, m.getBoundingClientRect().top + scrollY - 60); });
  await w(1200); await snap('m-words');
  await p.locator('button:has-text("Показать подходящие практики")').first().tap(); await w(2200);
  await snap('m-res1');
  await p.evaluate(() => scrollBy(0, 330)); await w(1200); await snap('m-res2');
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
