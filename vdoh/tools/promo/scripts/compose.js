const fs = require('fs'), path = require('path'), cp = require('child_process');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), WORK = path.join(ROOT, 'work'), RAW = path.join(ROOT, 'raw'), OUT = path.join(ROOT, 'out');

const FORMATS = {
  reel: { W: 1080, H: 1920, SW: 600, phoneY: 520, capTop: 90 },
  reel2: { W: 1080, H: 1920, SW: 670, phoneY: 478, capTop: 56, ar: 1344 / 624 },
  card2: { W: 1000, H: 1500, SW: 500, phoneY: 450, capTop: 56, ar: 1344 / 624 },
  card: { W: 1000, H: 1500, SW: 560, phoneY: 430, capTop: 66 },
  post: { W: 1080, H: 1350, SW: 600, phoneY: 540, capTop: 64 },
};

function captionV2(t, f, c) {
  const s = (f.W - 144) / 936;
  const auto = Math.min(108, Math.floor(108 * 15.5 / c.title.replace(/<[^>]*>/g, '').length));
  return `<div style="position:absolute;left:72px;top:${f.capTop}px;right:72px">
    <div>${B.LOGO(t, Math.round(84 * s))}</div>
    <div style="margin-top:${Math.round(34 * s)}px;font-family:Lora;font-weight:500;font-size:${Math.round((c.vsize || auto) * s)}px;line-height:1.02;letter-spacing:-.02em;color:${t.ink}">${c.title}</div>
    ${c.accent ? `<div style="margin-top:-2px;font-family:Caveat;font-weight:500;font-size:${Math.round(62 * s)}px;color:${t.ultra};line-height:1.05">${c.accent}</div>` : ''}
  </div>`;
}

function captionHTML(t, f, c) {
  if (f.capTop === 56) return captionV2(t, f, c);
  const big = f.W === 1000 ? 70 : (f.H === 1350 ? 68 : 76);
  return `<div style="position:absolute;left:72px;top:${f.capTop}px;right:72px">
    <div>${B.LOGO(t, 46)}</div>
    <div style="margin-top:${f.W === 1000 ? 34 : 52}px;font-family:Lora;font-weight:500;font-size:${big}px;line-height:1.06;letter-spacing:-.02em;color:${t.ink}">${c.title}</div>
    ${c.accent ? `<div style="margin-top:14px;font-family:Caveat;font-weight:500;font-size:${f.W === 1000 ? 46 : 52}px;color:${t.ultra};line-height:1.1">${c.accent}</div>` : ''}
    ${c.sub ? `<div style="margin-top:16px;font-family:Onest;font-size:${f.W === 1000 ? 29 : 33}px;line-height:1.35;color:${t.soft};max-width:820px">${c.sub}</div>` : ''}
  </div>`;
}

async function layers(key, fmtName, themeName, c) {
  const f = FORMATS[fmtName], t = B.THEMES[themeName], g = B.geo(f.SW, undefined, f.ar);
  const x = Math.round((f.W - g.OW) / 2), y = f.phoneY;
  const R2 = f.capTop === 56;
  const deco = R2 ? `<div style="position:absolute;left:${f.W / 2 - 660 * f.W / 1080}px;top:${f.H - 660 * f.W / 1080}px;width:${1320 * f.W / 1080}px;height:${1320 * f.W / 1080}px;border-radius:50%;background:${t.ultraSoft};opacity:${themeName === 'night' ? 0.55 : 0.75}"></div>
  <svg style="position:absolute;left:0;top:0" width="${f.W}" height="${f.H}"><circle cx="${f.W / 2}" cy="${f.H}" r="${730 * f.W / 1080}" fill="none" stroke="${t.ink}" stroke-width="5" stroke-dasharray="10 26" opacity=".75"/></svg>`
  : `<div style="position:absolute;left:${f.W / 2 - 520}px;top:${y + g.OH * 0.42 - 520}px;width:1040px;height:1040px;border-radius:50%;background:${t.ultraSoft};opacity:${themeName === 'night' ? 0.55 : 0.75}"></div>
  <div style="position:absolute;left:${f.W / 2 - 570}px;top:${y + g.OH * 0.42 - 570}px;width:1140px;height:1140px;border-radius:50%;border:3px dashed ${t.ink};opacity:.35"></div>`;
  const back = `<div style="position:absolute;inset:0;background:${t.bg};overflow:hidden">${deco}</div>${captionHTML(t, f, c)}${B.phoneHTML(g, x, y, t, t.bg)}`;
  const lf = (color) => `<div style="position:absolute;left:${x + g.bezel}px;top:${y + g.bezel}px;width:${g.SW}px;height:${g.SH}px">${B.statusHTML(g, color)}</div>`;
  const base = path.join(WORK, `L-${key}`);
  await B.shot(back, f.W, f.H, base + '-back.png');
  await B.shot(lf('#1B1B1B'), f.W, f.H, base + '-fl.png', { transparent: true });
  await B.shot(lf('#F1EEE8'), f.W, f.H, base + '-fd.png', { transparent: true });
  const maskFile = path.join(WORK, `mask-${f.SW}.png`);
  if (!fs.existsSync(maskFile)) cp.execFileSync('convert', ['-size', `${g.SW}x${g.SH}`, 'xc:black', '-fill', 'white', '-draw', `roundrectangle 0,0,${g.SW - 1},${g.SH - 1},${g.R},${g.R}`, maskFile]);
  return { f, g, x, y, base, maskFile };
}

function ff(args) { cp.execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' }); }

function chain(L, srcW = 624) {
  const { g, x, y } = L, stSrc = Math.round(g.st * srcW / g.SW);
  return `[1:v]setpts=PTS-STARTPTS,fps=30,split[a][b];[a]crop=iw:2:0:0,scale=iw:${stSrc}[t];[t][b]vstack,scale=${g.SW}:${g.SH}:flags=lanczos,format=yuva420p[sv];[sv][2:v]alphamerge[svm];[0:v][svm]overlay=${x + g.bezel}:${y + g.bezel}:shortest=1[o1]`;
}

// theme of status text: 'light' | 'dark' | {from:'light',to:'dark',at:3.4}
function statusFilter(L, status, last) {
  const x0 = (n) => `[o${n}]`;
  if (typeof status === 'object') return `;[o1][3:v]overlay=0:0:shortest=1:enable='lt(t,${status.at})'[o2];[o2][4:v]overlay=0:0:shortest=1:enable='gte(t,${status.at})'[v]`;
  return `;[o1][3:v]overlay=0:0:shortest=1[v]`;
}

async function video(key, fmtName, themeName, c, clip, { ss = 0, t = 0, status = 'light', out, speed = 1 } = {}) {
  const L = await layers(key, fmtName, themeName, c);
  const stl = status === 'dark' ? '-fd.png' : '-fl.png';
  const inputs = ['-loop', '1', '-i', L.base + '-back.png', ...(ss ? ['-ss', String(ss)] : []), ...(t ? ['-t', String(t)] : []), '-i', path.join(RAW, clip + '.mp4'), '-loop', '1', '-i', L.maskFile];
  const speedF = speed && speed !== 1 ? `setpts=PTS/${speed},` : '';
  let filt = chain(L).replace('[1:v]setpts=PTS-STARTPTS,', '[1:v]setpts=PTS-STARTPTS,' + speedF);
  if (typeof status === 'object') { inputs.push('-loop', '1', '-i', L.base + '-fl.png', '-loop', '1', '-i', L.base + '-fd.png'); }
  else inputs.push('-loop', '1', '-i', L.base + stl);
  filt += statusFilter(L, status);
  const dest = out || path.join(OUT, key + '.mp4');
  ff([...inputs, '-filter_complex', filt, '-map', '[v]', '-t', String(Math.ceil((t || 60) / (speed || 1))), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', dest]);
  return dest;
}

async function still(key, fmtName, themeName, c, clip, tSec, { status = 'light', out } = {}) {
  const L = await layers(key, fmtName, themeName, c);
  const stl = status === 'dark' ? '-fd.png' : '-fl.png';
  const dest = out || path.join(OUT, key + '.png');
  const filt = chain(L).replace('[o1]', '[o1]') + ';[o1][3:v]overlay=0:0[v]';
  ff(['-loop', '1', '-i', L.base + '-back.png', '-ss', String(tSec), '-i', path.join(RAW, clip + '.mp4'), '-loop', '1', '-i', L.maskFile, '-loop', '1', '-i', L.base + stl, '-filter_complex', filt, '-map', '[v]', '-frames:v', '1', dest]);
  return dest;
}
module.exports = { video, still, layers, FORMATS, OUT, WORK, RAW };
