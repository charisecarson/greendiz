const fs = require('fs'), path = require('path');
const C = require('./compose'); const B = require('./brand');
const pins = require('./pins');
const args = process.argv.slice(2), vOnly = args.includes('--video'), only = args.filter(a => a[0] !== '-');
(async () => {
  fs.mkdirSync(path.join(C.OUT, 'pinterest'), { recursive: true });
  for (const p of pins) {
    if (only.length && !only.includes(p.key)) continue;
    const c = { title: p.title, accent: p.accent, sub: p.sub };
    const cv = { title: p.vtitle || p.title, vsize: p.vtitle ? 96 : 0, accent: p.accent };
    const st = typeof p.status === 'object' ? p.status : 'light';
    const card = vOnly ? null : await C.still('card-' + p.key, 'card2', p.theme, cv, p.clip + '-v', p.still, { status: p.theme === 'night' ? 'dark' : 'light', out: path.join(C.OUT, 'pinterest', p.key + '-card.png') });
    const vid = await C.video('reel-' + p.key, 'reel2', p.theme, cv, p.clip + '-v', { t: p.t, speed: p.speed, status: st, out: path.join(C.OUT, 'pinterest', p.key + '-video.mp4') });
    console.log('OK', p.key);
  }
  await B.closeBrowser();
})().catch(e => { console.error(e); process.exit(1); });
