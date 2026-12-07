const { chromium } = require('playwright');
const cp = require('child_process'), fs = require('fs');
const P = '/home/user/greendiz/vdoh/tools/promo';
const OUT = P + '/work/st', RAWS = P + '/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
const K = Number(process.env.D || 1.6) / 1.6;
function framed(raw, name) {
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-i', OUT + '/st-light.png', '-filter_complex', `[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:${Math.round(54 * K)}[t];[t][b]vstack[v];[1:v]scale=iw*${K}:-1[s];[v][s]overlay=0:0[w]`, '-map', '[w]', '-frames:v', '1', OUT + '/' + (process.env.D ? 'hi-' : '') + name + '.png']);
}
const ANS = ['Несколько дней', 'Больше половины дней', 'Почти не было', 'Несколько дней', 'Больше половины дней', 'Несколько дней', 'Почти не было'];
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: Number(process.env.D || 1.6), isMobile: true, hasTouch: true, colorScheme: 'light', locale: 'ru-RU' });
  c.setDefaultTimeout(5000);
  await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const snap = async (p, n) => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n); };
  let p = await c.newPage(); await p.goto('http://localhost:8765/testy/', { waitUntil: 'networkidle' }); await w(800); await snap(p, 't-list');
  p = await c.newPage(); await p.goto('http://localhost:8765/testy/trevoga/', { waitUntil: 'networkidle' }); await w(800); await snap(p, 't-start');
  await p.getByText('Пройти тест').first().tap(); await w(2500);
  for (let i = 0; i < 7; i++) {
    await p.getByRole('button', { name: ANS[i], exact: true }).last().tap(); await w(i === 6 ? 3000 : 1800);
    if (i === 2) await snap(p, 't-chat');
  }
  await snap(p, 't-res1');
  await p.evaluate(() => (document.scrollingElement || document.documentElement).scrollBy(0, 560)); await w(900); await snap(p, 't-res2');
  console.log((await p.locator('body').innerText()).slice(0, 500).replace(/\n+/g, '|'));
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
