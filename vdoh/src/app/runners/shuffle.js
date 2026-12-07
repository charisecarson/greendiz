import { $, store } from '../core/dom.js';
import { loop } from '../core/loop.js';
import { ICON } from '../core/icons.js';
import { screen } from '../shell/view.js';
import { pauseToggle } from '../practice/controls.js';
import { nightOn } from '../practice/rating.js';
import { SHUF_SEEN_MAX, shufBag, shufCfg, shufSeen } from '../practice/config.js';
import { AudioKit } from '../../audio.js';

export function shuffle(p, host, done) {
  const cfg = shufCfg(), DUR = p.seconds || cfg.min * 60, EACH = cfg.pace;
  const nightOff = nightOn();
  const s = screen(host, `<div class="shuf"><p class="shuf-w" data-w aria-live="off"></p></div>
        <div class="shuf-foot"><p class="shuf-hint" data-h>Представь предмет — просто картинку, без истории.</p>
          <div class="run-controls"><button class="icon-btn" type="button" data-pause aria-label="Пауза">${ICON.pause}</button><button class="btn btn-ghost" type="button" data-done>Завершить</button></div></div>`);
  const w = $('[data-w]', s), h = $('[data-h]', s), pb = $('[data-pause]', s);
  let t = 0, k = -1, paused = false, amb = null;
  const bag = shufBag(cfg.theme, Math.ceil(DUR / EACH) + 1);
  const seen = shufSeen();
  if (cfg.snd !== 'off' && AudioKit.ensure()) amb = AudioKit[cfg.snd](cfg.vol);
  pb.addEventListener('click', () => { paused = !paused; pauseToggle(pb, paused); });
  $('[data-done]', s).addEventListener('click', () => done());
  const stop = loop(dt => {
    if (paused) return;
    t += dt;
    if (t >= DUR) { done(); return; }
    const nk = Math.floor(t / EACH);
    if (nk !== k) {
      k = nk; w.textContent = bag[k % bag.length];
      const at = seen.indexOf(w.textContent);
      if (at >= 0) seen.splice(at, 1);
      seen.push(w.textContent);
      store.set('vdoh-shuf-seen', JSON.stringify(seen.slice(-SHUF_SEEN_MAX)));
      w.animate([{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0)', offset: .25 }, { opacity: 1, offset: .75 }, { opacity: 0, filter: 'blur(6px)' }], { duration: EACH * 1000, easing: 'ease-in-out' });
      if (k === 3) h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 3000, fill: 'forwards' });
    }
    s.style.setProperty('--fade', (1 - .65 * t / DUR).toFixed(3));
  });
  return () => { stop(); if (amb) amb.stop(); nightOff(); };
}
