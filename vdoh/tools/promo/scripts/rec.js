const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const BASE = process.env.BASE || 'http://localhost:8765';
const W = 390, H = Number(process.env.VH || 800);

async function open({ dark = false, url = '/' } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: dark ? 'dark' : 'light', locale: 'ru-RU', timezoneId: 'Europe/Moscow' });
  await ctx.addInitScript(() => { try { localStorage.setItem('vdoh-intro-seen', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  return { browser, ctx, page };
}

async function startRec(page) {
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const rec = { cdp, frames, run: true, paused: false, skew: 0, pauseAt: 0, pause() { this.paused = true; this.pauseAt = Date.now() / 1000; }, resume() { this.skew += Date.now() / 1000 - this.pauseAt; this.paused = false; } };
  rec.loop = (async () => {
    while (rec.run) {
      if (rec.paused) { await new Promise(r => setTimeout(r, 20)); continue; }
      const t = Date.now() / 1000 - rec.skew;
      try {
        const ev = await cdp.send('Runtime.evaluate', { expression: '[scrollX, scrollY]', returnByValue: true });
        const [sx, sy] = (ev.result && ev.result.value) || [0, 0];
        const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, optimizeForSpeed: true, clip: { x: sx, y: sy, width: W, height: H, scale: Number(process.env.SC||1.6) } });
        frames.push({ t, data: r.data });
      } catch (e) { break; }
    }
  })();
  return rec;
}

async function stopRec(rec, outMp4, { fps = 30, trimStart = 0, duration = 0 } = {}) {
  rec.run = false; await rec.loop;
  const frames = rec.frames;
  if (frames.length < 2) throw new Error('мало кадров: ' + frames.length);
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'rec-'));
  let list = '';
  frames.forEach((f, i) => {
    const fn = path.join(dir, String(i).padStart(5, '0') + '.jpg');
    fs.writeFileSync(fn, Buffer.from(f.data, 'base64'));
    const dur = i < frames.length - 1 ? Math.max(0.001, frames[i + 1].t - f.t) : 0.04;
    list += `file '${fn}'\nduration ${dur.toFixed(4)}\n`;
  });
  list += `file '${path.join(dir, String(frames.length - 1).padStart(5, '0') + '.jpg')}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);
  const args = ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', `fps=${fps},format=yuv420p`];
  if (trimStart) args.splice(3, 0, '-ss', String(trimStart));
  if (duration) args.push('-t', String(duration));
  args.push('-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-movflags', '+faststart', outMp4);
  cp.execFileSync('ffmpeg', args, { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  return frames.length;
}

const wait = ms => new Promise(r => setTimeout(r, ms));
module.exports = { open, startRec, stopRec, wait, W, H, BASE };
