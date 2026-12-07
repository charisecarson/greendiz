const fs = require('fs'), path = require('path'), cp = require('child_process');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), RAW = path.join(ROOT, 'raw'), OUTD = path.join(ROOT, 'out', 'portfolio'), WORK = path.join(ROOT, 'work');
fs.mkdirSync(OUTD, { recursive: true });
const ff = a => cp.execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const SW = 624, g0 = B.geo(SW), ST = g0.st + (g0.st % 2), g = { ...g0, st: ST }, TH = 1280 + ST;

async function statusPNGs() {
  const mk = c => `<div style="position:absolute;left:0;top:0;width:${SW}px;height:${ST}px">${B.statusHTML(g, c)}</div>`;
  await B.shot(mk('#1B1B1B'), SW, TH, path.join(WORK, 'st-light.png'), { transparent: true });
  await B.shot(mk('#F1EEE8'), SW, TH, path.join(WORK, 'st-dark.png'), { transparent: true });
}

function montage() {
  const parts = [['breath-settings', 0.8, 6.0], ['viz-spiral', 2, 3], ['viz-rosette', 2, 3], ['viz-water', 2, 3], ['viz-dandelion', 3.0, 6.0]];
  const ins = [], f = [];
  parts.forEach(([n, ss, t], i) => { ins.push('-ss', String(ss), '-t', String(t), '-i', path.join(RAW, n + '.mp4')); f.push(`[${i}:v]fps=30,setpts=PTS-STARTPTS[p${i}]`); });
  const out = path.join(RAW, 'views-montage.mp4');
  ff([...ins, '-filter_complex', f.join(';') + ';' + parts.map((_, i) => `[p${i}]`).join('') + `concat=n=${parts.length}:v=1:a=0[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out]);
}

const SLIDES = [
  { id: 'breath', clip: 'breath-cat', t: 14.4, speed: 1, poster: 4.0 },
  { id: 'views', clip: 'views-montage', t: 21, speed: 1, status: { at: 15.5 }, poster: 12 },
  { id: 'mood', clip: 'mood', t: 12, speed: 1, poster: 6.6 },
  { id: 'voice', clip: 'voice', t: 17.7, speed: 1.25, poster: 15.5 },
  { id: 'scenarios', clip: 'scenarios', t: 27.4, speed: 1.7, poster: 15 },
  { id: 'needs', clip: 'needs', t: 25.2, speed: 1.5, poster: 19 },
  { id: 'compass', clip: 'compass', t: 27, speed: 1.7, poster: 21.5 },
  { id: 'warmup', clip: 'warmup', t: 43.6, speed: 2.3, poster: 3 },
];

function slide(s) {
  const speedF = s.speed !== 1 ? `setpts=PTS/${s.speed},` : '';
  const f = `[0:v]setpts=PTS-STARTPTS,${speedF}fps=30,split[a][b];[a]crop=iw:2:0:0,scale=iw:${ST}[t];[t][b]vstack,setsar=1[v]`;
  const ins = ['-t', String(s.t), '-i', path.join(RAW, s.clip + '.mp4')];
  let filt = f, extra;
  if (typeof s.status === 'object') {
    const at = s.status.at / s.speed;
    ins.push('-loop', '1', '-i', path.join(WORK, 'st-light.png'), '-loop', '1', '-i', path.join(WORK, 'st-dark.png'));
    filt += `;[v][1:v]overlay=0:0:shortest=1:enable='lt(t,${at})'[o];[o][2:v]overlay=0:0:shortest=1:enable='gte(t,${at})'[w]`;
  } else { ins.push('-loop', '1', '-i', path.join(WORK, 'st-light.png')); filt += ';[v][1:v]overlay=0:0:shortest=1[w]'; }
  const dest = path.join(OUTD, `slide-${s.id}.mp4`);
  ff([...ins, '-filter_complex', filt, '-map', '[w]', '-t', String(s.t / s.speed), '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', dest]);
  ff(['-ss', String(s.poster / s.speed), '-i', dest, '-frames:v', '1', '-q:v', '4', path.join(OUTD, `slide-${s.id}.jpg`)]);
}

function stills() {
  const grab = (clip, t, out, crop) => ff(['-ss', String(t), '-i', path.join(RAW, clip + '.mp4'), '-frames:v', '1', ...(crop ? ['-vf', crop] : []), '-q:v', '3', path.join(OUTD, out)]);
  grab('shelves', 2.5, 'shot-shelves.jpg'); grab('needs', 19, 'shot-needs.jpg'); grab('voice', 15.5, 'shot-voice.jpg');
  grab('compass', 21.5, 'shot-compass.jpg'); grab('warmup', 3, 'shot-warmup.jpg');
  grab('viz-dandelion', 2.6, 'shot-dandelion-light.jpg'); grab('viz-dandelion', 6.2, 'shot-dandelion-dark.jpg');
  for (const n of ['spiral', 'bubble', 'rings', 'water', 'rosette', 'particles', 'wave', 'lungs']) grab('viz-' + n, 3.2, `view-${n}.jpg`, 'crop=624:480:0:262');
  grab('viz-dandelion', 2.6, 'view-dandelion.jpg', 'crop=624:480:0:262');
  grab('breath-cat', 4.0, 'view-circle.jpg', 'crop=624:480:0:262');
}

(async () => {
  const what = process.argv[2] || 'all';
  await statusPNGs();
  if (what === 'all' || what === 'slides') { montage(); for (const s of SLIDES) { slide(s); console.log('slide', s.id); } }
  if (what === 'all' || what === 'stills') stills();
  await B.closeBrowser();
})().catch(e => { console.error(e); process.exit(1); });
