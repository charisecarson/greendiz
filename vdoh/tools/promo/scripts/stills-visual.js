const { chromium } = require('playwright');
const cp = require('child_process'), fs = require('fs');
const P = '/home/user/greendiz/vdoh/tools/promo';
const OUT = P + '/work/st', RAWS = P + '/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
function framed(raw, name, dark) {
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-i', OUT + (dark ? '/st-dark.png' : '/st-light.png'), '-filter_complex', '[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:54[t];[t][b]vstack[v];[v][1:v]overlay=0:0[w]', '-map', '[w]', '-frames:v', '1', OUT + '/' + name + '.png']);
}
(async () => {
  const br = await chromium.launch();
  for (const dark of [false, true]) {
    const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true, colorScheme: dark ? 'dark' : 'light', locale: 'ru-RU' });
    await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); localStorage.setItem('vdoh-tip-words', '1'); } catch (e) {} });
    const sfx = dark ? 'd' : 'l';
    const snap = async (p, n) => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n, dark); };
    let p = await c.newPage(); await p.goto('http://localhost:8765/praktiki/kompas-cennostej/', { waitUntil: 'networkidle' }); await w(800); await snap(p, 'v-start-' + sfx);
    p = await c.newPage(); await p.goto('http://localhost:8765/', { waitUntil: 'networkidle' }); await w(800);
    await p.evaluate(() => { const m = document.getElementById('mood'); scrollTo(0, m.getBoundingClientRect().top + scrollY - 76); }); await w(1500);
    const box = await p.locator('#mood').boundingBox();
    await p.touchscreen.tap(box.x + box.width * 0.24, box.y + box.height * 0.76); await w(1800);
    await p.locator('#moodWords').getByText('устало', { exact: true }).tap(); await w(600);
    await p.evaluate(() => { const m = document.getElementById('mood'); scrollTo(0, m.getBoundingClientRect().top + scrollY - 60); }); await w(1200);
    await snap(p, 'v-mood-' + sfx);
    await c.close();
  }
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
