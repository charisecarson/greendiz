const { chromium } = require('playwright');
const path = require('path'), cp = require('child_process'), fs = require('fs');
const P = '/home/user/greendiz/vdoh/tools/promo';
const B = require(P + '/scripts/brand');
const OUT = P + '/work/st', RAWS = P + '/work/stills'; fs.mkdirSync(RAWS, { recursive: true });
const w = ms => new Promise(r => setTimeout(r, ms));
const TH = 1334, ST = 54;
async function status() {
  const g = B.geo(624), mk = c => `<div style="position:absolute;left:0;top:0;width:624px;height:${g.st}px">${B.statusHTML(g, c)}</div>`;
  console.log('st', g.st);
  await B.shot(mk('#1B1B1B'), 624, TH, OUT + '/st-light.png', { transparent: true });
  await B.shot(mk('#F1EEE8'), 624, TH, OUT + '/st-dark.png', { transparent: true });
}
function framed(raw, name, dark) {
  const st = OUT + (dark ? '/st-dark.png' : '/st-light.png');
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-i', st, '-filter_complex', `[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:${54}[t];[t][b]vstack[v];[v][1:v]overlay=0:0[w]`, '-map', '[w]', '-frames:v', '1', OUT + '/' + name + '.png']);
}
(async () => {
  if (!fs.existsSync(OUT + '/st-light.png')) await status();
  const br = await chromium.launch();
  const mk = async dark => { const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true, colorScheme: dark ? 'dark' : 'light', locale: 'ru-RU' }); await c.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} }); const p = await c.newPage(); await p.goto('http://localhost:8765/', { waitUntil: 'networkidle' }); return p; };
  const snap = async (p, n, dark) => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n, dark); return raw; };
  const peak = async p => { for (let i = 0; i < 200; i++) { if (/Выдох/.test(await p.locator('body').innerText())) return; await w(60); } };
  const choose = async (p, l) => { await p.click('[data-set]'); await w(700); await p.locator('button.viz', { hasText: l }).first().click(); await w(300); await p.click('button[aria-label="Закрыть"]'); await w(800); };
  let p = await mk(false);
  await w(1200);
  await p.click('[data-set]'); await w(900);
  await p.locator('button.rhythm', { hasText: 'Успокоиться' }).click(); await w(400);
  await snap(p, 'b-set1', false);
  await p.evaluate(() => { const e = document.querySelector('#pop') || document.querySelector('.pop'); e.scrollTop = e.scrollHeight; });
  await w(600); await snap(p, 'b-set2', false);
  await p.click('button[aria-label="Закрыть"]'); await w(900);
  await peak(p); await w(120); await snap(p, 'b-cat', false); console.log('cat ok');
  for (const [k, l] of [['dandelion', 'Одуванчик'], ['spiral', 'Спираль'], ['bubble', 'Пузырь'], ['rings', 'Кольца'], ['water', 'Вода'], ['rosette', 'Розетка'], ['particles', 'Частицы'], ['wave', 'Волна'], ['lungs', 'Лёгкие']]) {
    await choose(p, l); await peak(p); await w(150);
    const raw = RAWS + '/t-' + k + '.png'; await p.screenshot({ path: raw });
    cp.execFileSync('convert', [raw, '-crop', '624x480+0+208', '+repage', OUT + '/tile-' + k + '.png']);
    if (k === 'dandelion') await snap(p, 'b-dand-l', false);
    console.log('ok', k);
  }
  const d = await mk(true); await w(500); await d.click('[data-set]'); await w(800); await d.locator('button.rhythm', { hasText: 'Успокоиться' }).click();
  await d.locator('button.viz', { hasText: 'Одуванчик' }).click(); await w(300); await d.click('button[aria-label="Закрыть"]'); await w(900); await peak(d); await w(150); await snap(d, 'b-dand-d', true);
  await choose(p, 'Круг'); await peak(p); await w(150); cp.execFileSync('convert', [RAWS + '/b-cat.png', '-crop', '624x480+0+208', '+repage', OUT + '/tile-circle.png']);
  await br.close(); await B.closeBrowser();
})().catch(e => { console.error(e); process.exit(1); });
