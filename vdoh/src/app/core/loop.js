import { clamp01, ease } from './format.js';
import { toast } from './ui.js';

const DEBUG = /[?&]debug\b/.test(location.search);
let lastErr = 0;
function reportError(e) { if (!DEBUG || Date.now() - lastErr < 3000) return; lastErr = Date.now(); toast('Ошибка: ' + (e && e.message ? e.message : e)); }
addEventListener('error', e => reportError(e.error || e.message));
addEventListener('unhandledrejection', e => reportError(e.reason));
export function loop(fn) {
  let stopped = false, last = performance.now();
  const f = now => {
    if (stopped) return;
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000));
    last = Math.max(last, now);
    try { fn(dt, now / 1000); } catch (e) { console.error(e); reportError(e); }
    if (!stopped) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  return () => { stopped = true; };
}

export function phaseAt(seq, total, tau) {
  tau = ((tau % total) + total) % total;
  let acc = 0;
  for (let i = 0; i < seq.length; i++) {
    const [ph, d, target] = seq[i];
    if (tau < acc + d || i === seq.length - 1) {
      const startLevel = seq[(i - 1 + seq.length) % seq.length][2];
      const k = d <= 0 ? 1 : clamp01((tau - acc) / d);
      return { idx: i, ph, level: startLevel + (target - startLevel) * ease(k), remain: Math.max(0, d - (tau - acc)) };
    }
    acc += d;
  }
  return { idx: 0, ph: seq[0][0], level: 0, remain: seq[0][1] };
}
