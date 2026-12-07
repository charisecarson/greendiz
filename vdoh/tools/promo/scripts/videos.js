const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), RAW = path.join(ROOT, 'raw'), WORK = path.join(ROOT, 'work'), OUT = path.join(ROOT, 'out', 'video');
fs.mkdirSync(OUT, { recursive: true });
const ff = a => cp.execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
function make(name, { ss = 0, t = 0, speed = 1, dark = false } = {}) {
  const st = path.join(WORK, 'st', dark ? 'st-dark.png' : 'st-light.png');
  const sp = speed !== 1 ? `setpts=PTS/${speed},` : '';
  const f = `[0:v]setpts=PTS-STARTPTS,${sp}fps=30,split[a][b];[a]crop=iw:2:0:0,scale=iw:54[t];[t][b]vstack,setsar=1[v];[v][1:v]overlay=0:0:shortest=1[w]`;
  const args = [];
  if (ss) args.push('-ss', String(ss));
  if (t) args.push('-t', String(t));
  args.push('-i', path.join(RAW, name + '.mp4'), '-loop', '1', '-i', st, '-filter_complex', f, '-map', '[w]', '-c:v', 'libx264', '-crf', '22', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', '-an', path.join(OUT, name + '.mp4'));
  ff(args);
  console.log('OK', name);
}
const names = process.argv.slice(2);
for (const n of names.length ? names : ['test-chat']) make(n);
