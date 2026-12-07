const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), RAW = path.join(ROOT, 'raw'), ST = path.join(ROOT, 'work', 'st'), OUT = path.join(ROOT, 'out', 'video');
fs.mkdirSync(OUT, { recursive: true });
const ff = a => cp.execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const dur = n => Number(cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(RAW, n + '.mp4')]).toString());
function montage() {
  const parts = [['breath-settings', 0.8, 6.0], ['viz-spiral', 2, 4], ['viz-rosette', 2, 4], ['viz-water', 2, 4], ['viz-dandelion', 3.0, 6.5]];
  const ins = [], f = [];
  parts.forEach(([n, ss, t], i) => { ins.push('-ss', String(ss), '-t', String(t), '-i', path.join(RAW, n + '.mp4')); f.push(`[${i}:v]fps=30,setpts=PTS-STARTPTS[p${i}]`); });
  ff([...ins, '-filter_complex', f.join(';') + ';' + parts.map((_, i) => `[p${i}]`).join('') + `concat=n=${parts.length}:v=1:a=0[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', path.join(RAW, 'views-montage.mp4')]);
}
const SLIDES = [
  { id: 'breath', clip: 'breath-cat', poster: 4.0 },
  { id: 'views', clip: 'views-montage', switchAt: 18.5, poster: 12 },
  { id: 'mood', clip: 'mood', poster: 6.6 },
  { id: 'wheel', clip: 'wheel', poster: 12.5 },
  { id: 'body', clip: 'body', poster: 15 },
  { id: 'compass', clip: 'compass', poster: 21.5 },
  { id: 'scenarios', clip: 'scenarios', speed: 1.3, poster: 12 },
  { id: 'warmup', clip: 'warmup', poster: 9 },
];
function slide(s, tmax) {
  const ins = ['-i', path.join(RAW, s.clip + '.mp4'), '-loop', '1', '-i', path.join(ST, 'st-light.png')];
  let f = `[0:v]setpts=PTS-STARTPTS,${s.speed ? 'setpts=PTS/' + s.speed + ',' : ''}fps=30,split[a][b];[a]crop=iw:2:0:0,scale=iw:54[t];[t][b]vstack,setsar=1[v]`;
  if (s.switchAt) { ins.push('-loop', '1', '-i', path.join(ST, 'st-dark.png')); f += `;[v][1:v]overlay=0:0:shortest=1:enable='lt(t,${s.switchAt})'[o];[o][2:v]overlay=0:0:shortest=1:enable='gte(t,${s.switchAt})'[w]`; }
  else f += ';[v][1:v]overlay=0:0:shortest=1[w]';
  const dest = path.join(OUT, `slide-${s.id}.mp4`);
  ff([...ins, '-filter_complex', f, '-map', '[w]', '-t', String(tmax), '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', dest]);
  ff(['-ss', String(s.poster), '-i', dest, '-frames:v', '1', '-q:v', '3', path.join(OUT, `slide-${s.id}.jpg`)]);
}
const only = process.argv.slice(2);
montage();
for (const s of SLIDES) { if (only.length && !only.includes(s.id)) continue; const d = dur(s.clip); slide(s, Math.floor(d / (s.speed || 1) * 10) / 10 - 0.1); console.log('slide', s.id, d.toFixed(1)); }
