const { chromium } = require('playwright');
const cp = require('child_process'), fs = require('fs');
const P = '/home/user/greendiz/vdoh/tools/promo';
const OUT = P + '/work/st', RAWS = P + '/work/stills';
const w = ms => new Promise(r => setTimeout(r, ms));
const K = Number(process.env.D || 1.6) / 1.6;
function framed(raw, name) {
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-i', OUT + '/st-light.png', '-filter_complex', `[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:${Math.round(54 * K)}[t];[t][b]vstack[v];[1:v]scale=iw*${K}:-1[s];[v][s]overlay=0:0[w]`, '-map', '[w]', '-frames:v', '1', OUT + '/' + (process.env.D ? 'hi-' : '') + name + '.png']);
}
(async () => {
  const br = await chromium.launch();
  const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: Number(process.env.D || 1.6), isMobile: true, hasTouch: true, colorScheme: 'light', locale: 'ru-RU' });
  c.setDefaultTimeout(5000);
  await c.addInitScript(() => {
    try {
      localStorage.setItem('vdoh-intro-seen', '1');
      if (localStorage.getItem('vdoh-diary')) return;
      const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const rows = [
        [1, { m: 1, energy: 1, sleepHours: 7.5, n: 'Утро началось спокойно. Прогулка перед работой.', feelings: ['спокойно'] }],
        [2, { m: 0, energy: 1, sleepHours: 6.5, n: 'Обычный день, немного устало.', feelings: ['устало'] }],
        [3, { m: -1, energy: 0, sleepHours: 6, n: 'Много задач, тревожно. Помогло дыхание.', feelings: ['тревожно'] }],
        [4, { m: -2, energy: 0, sleepHours: 5.5, n: 'Тяжёлый день, мысли по кругу.', feelings: ['тревожно', 'устало'] }],
        [5, { m: 0, energy: 1, sleepHours: 7, n: 'Стало полегче после зарядки.', feelings: [] }],
        [6, { m: 1, energy: 2, sleepHours: 8, n: 'Вечер с чаем и книгой.', feelings: ['спокойно'] }],
      ];
      const diary = {};
      for (const [ago, v] of rows) { const d = new Date(); d.setDate(d.getDate() - ago); diary[key(d)] = v; }
      localStorage.setItem('vdoh-diary', JSON.stringify(diary));
      const day = 86400000, d0 = new Date(); d0.setHours(14, 20, 0, 0); const now = d0.getTime();
      localStorage.setItem('vdoh-results', JSON.stringify({ anxiety: [{ t: now - 20 * day, v: 11 }, { t: now - 9 * day, v: 9 }, { t: now - 2 * day, v: 7 }], stress: [{ t: now - 12 * day, v: 6 }, { t: now - 3 * day, v: 5 }], wellbeing: [{ t: now - 5 * day, v: 14 }] }));
    } catch (e) {}
  });
  const snap = async (p, n) => { const raw = RAWS + '/' + n + '.png'; await p.screenshot({ path: raw }); framed(raw, n); };
  const go = async (u) => { const p = await c.newPage(); await p.goto('http://localhost:8765' + u, { waitUntil: 'networkidle' }); await w(900); return p; };
  let p = await go('/moe/'); await snap(p, 'mo-hub');
  p = await go('/moe/diary/'); await snap(p, 'mo-diary');
  await p.getByText('Статистика', { exact: true }).first().tap().catch(e => console.log('stat tab', e.message)); await w(1200); await snap(p, 'mo-stats');
  p = await go('/moe/history/'); await snap(p, 'mo-history');
  await br.close();
})().catch(e => { console.error(e.message); process.exit(1); });
