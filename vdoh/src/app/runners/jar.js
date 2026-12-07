import { $, root } from '../core/dom.js';
import { setLabel, vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { screen } from '../shell/view.js';

export function jar(p, host, done) {
  const s = screen(host, `<div class="jar"><canvas></canvas><p class="jar-st" data-st aria-live="polite">Кружатся…</p></div>
        <p class="sh-lead" style="text-align:center">Поводи пальцем по банке, наклони или встряхни телефон.</p>
        <div class="sh-actions">
          <button class="btn btn-ghost btn-wide" type="button" data-stir>Встряхнуть</button>
          <button class="btn btn-primary btn-wide" type="button" data-done>Готово</button></div>`);
  const box = $('.jar', s), cv = $('canvas', s), ctx = cv.getContext('2d'), stEl = $('[data-st]', s);
  let W = 0, H = 0, dpr = 1, calm = 0, state = '', asked = false;
  const B = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, r: 2 + Math.random() * Math.random() * 11, a: Math.random() < .22 }));
  const stir = k => B.forEach(b => { b.vx += (Math.random() - .5) * k; b.vy += (Math.random() - .5) * k - k * .2; });
  const rs = () => { const r = box.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; };
  rs(); const ro = new ResizeObserver(rs); ro.observe(box);
  stir(1.4);
  let last = null;
  box.addEventListener('pointermove', e => {
    const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / W, y = (e.clientY - r.top) / H;
    if (last) { const dx = x - last[0], dy = y - last[1]; B.forEach(b => { const d = Math.hypot(b.x - x, b.y - y); if (d < .25) { b.vx += dx * 6; b.vy += dy * 6; } }); }
    last = [x, y];
  });
  box.addEventListener('pointerleave', () => { last = null; });
  const onMotion = e => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m > 17) stir(Math.min(2, (m - 15) / 8)); };
  const g = { x: 0, y: 1 }, gt = { x: 0, y: 1 }, pg = { x: 0, y: 1 };
  const screenAngle = () => { const o = screen.orientation, a = o && typeof o.angle === 'number' ? o.angle : (typeof window.orientation === 'number' ? window.orientation : 0); return (((a % 360) + 360) % 360) * Math.PI / 180; };
  const onTilt = e => {
    if (e.beta == null || e.gamma == null) return;
    const be = e.beta * Math.PI / 180, ga = e.gamma * Math.PI / 180, dx = Math.cos(be) * Math.sin(ga), dy = -Math.sin(be), th = screenAngle(), c = Math.cos(th), sn = Math.sin(th);
    let sx = dx * c - dy * sn, sy = -dy * c - dx * sn;
    const m = Math.hypot(sx, sy);
    if (m < .4) sy += 1 - m / .4;
    gt.x = sx; gt.y = sy;
  };
  addEventListener('devicemotion', onMotion);
  addEventListener('deviceorientation', onTilt);
  const ask = async () => {
    if (asked) return; asked = true;
    try { for (const C of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) if (C && C.requestPermission && await C.requestPermission() !== 'granted') break; } catch (e) { asked = false; }
  };
  $('[data-stir]', s).addEventListener('click', () => { ask(); stir(1.6); vib(20); });
  $('[data-done]', s).addEventListener('click', done);
  let ink = '', ul = '';
  const colors = () => { const cs = getComputedStyle(root); ink = cs.getPropertyValue('--ink').trim(); ul = cs.getPropertyValue('--ultra').trim(); };
  colors();
  let ct = 0;
  const stop = loop(dt => {
    if (!W || !H) return;
    ct += dt; if (ct > .4) { ct = 0; colors(); }
    const k = Math.min(1, dt * 8); g.x += (gt.x - g.x) * k; g.y += (gt.y - g.y) * k;
    const sw = Math.hypot(g.x - pg.x, g.y - pg.y) / Math.max(dt, .001); pg.x = g.x; pg.y = g.y;
    if (sw > 1) stir(Math.min(.6, (sw - 1) * dt * 1.5));
    const asp = H / W, damp = Math.pow(.62, dt), fr = Math.pow(.15, dt);
    let E = 0;
    B.forEach(b => {
      const m = .05 * dt * (b.r / 6);
      b.vx = (b.vx + g.x * asp * m) * damp; b.vy = (b.vy + g.y * m) * damp;
      b.x += b.vx * dt; b.y += b.vy * dt;
      const px = (b.r + 8) / W, py = (b.r + 8) / H;
      if (b.x < px) { b.x = px; b.vx = b.vx < -.05 ? -b.vx * .4 : 0; b.vy *= fr; } else if (b.x > 1 - px) { b.x = 1 - px; b.vx = b.vx > .05 ? -b.vx * .4 : 0; b.vy *= fr; }
      if (b.y < py) { b.y = py; b.vy = b.vy < -.05 ? -b.vy * .4 : 0; b.vx *= fr; } else if (b.y > 1 - py) { b.y = 1 - py; b.vy = b.vy > .05 ? -b.vy * .4 : 0; b.vx *= fr; }
      E += Math.abs(b.vx) + Math.abs(b.vy);
    });
    const nst = E > 3 ? 'Кружатся…' : E > .6 ? 'Оседают…' : 'Улеглось';
    calm = nst === 'Улеглось' ? calm + dt : 0;
    if (nst !== state && (nst !== 'Улеглось' || calm > 1.5)) { state = nst; setLabel(stEl, nst); if (nst === 'Улеглось') vib(20); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    B.forEach(b => {
      ctx.beginPath(); ctx.arc(b.x * W, b.y * H, b.r, 0, 6.283);
      if (b.a) { ctx.fillStyle = ul; ctx.globalAlpha = .85; ctx.fill(); }
      else { ctx.strokeStyle = ink; ctx.globalAlpha = .7; ctx.lineWidth = 1.3; ctx.stroke(); }
    });
    ctx.globalAlpha = 1;
  });
  return () => { stop(); ro.disconnect(); removeEventListener('devicemotion', onMotion); removeEventListener('deviceorientation', onTilt); };
}
