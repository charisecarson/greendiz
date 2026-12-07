import { $, $$ } from '../core/dom.js';
import { fmtTime } from '../core/format.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { ICON } from '../core/icons.js';
import { screen } from '../shell/view.js';
import { pauseToggle } from '../practice/controls.js';
import { AudioKit } from '../../audio.js';

export function butterfly(p, host, done) {
  const SETS = 3, WORK = 30, REST = 10, BEAT = .9, CYCLE = WORK + REST, FULL = SETS * WORK + (SETS - 1) * REST;
  const s = screen(host, `
        <div class="stage">
          <div class="stage-bloom" style="--b:.4"></div>
          <svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bf" cx="57" cy="100" r="37"/><circle class="bf" cx="143" cy="100" r="37"/></svg>
        </div>
        <div class="run-text"><h2 class="run-title" data-focus aria-live="polite"></h2><p class="run-sub"></p></div>
        <p class="run-meta" data-left></p>
        <div class="run-controls">
          <button class="icon-btn primary" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
          <button class="btn btn-ghost" type="button" data-finish>Завершить</button>
        </div>`);
  const [L, R] = $$('.bf', s);
  const titleEl = $('.run-title', s), subEl = $('.run-sub', s), leftEl = $('[data-left]', s), pauseBtn = $('[data-pause]', s);
  let t = 0, paused = false, lastBeat = -1, lastMode = '';
  pauseBtn.addEventListener('click', () => { paused = !paused; pauseToggle(pauseBtn, paused); if (paused) { L.classList.remove('on'); R.classList.remove('on'); } lastBeat = -1; });
  $('[data-finish]', s).addEventListener('click', done);
  const stop = loop(dt => {
    if (!paused) t += dt;
    if (t >= FULL) { done(); return; }
    const set = Math.floor(t / CYCLE), inSet = t - set * CYCLE, work = inSet < WORK;
    const mode = (work ? 'w' : 'r') + set;
    if (mode !== lastMode) {
      lastMode = mode;
      if (work) { setLabel(titleEl, `Подход ${set + 1} из ${SETS}`); setLabel(subEl, 'Левая, правая — медленно, в такт кругам.'); }
      else { setLabel(titleEl, 'Пауза'); setLabel(subEl, 'Опусти руки. Вдох — и медленный выдох.'); L.classList.remove('on'); R.classList.remove('on'); }
    }
    if (work && !paused) {
      const beat = Math.floor(inSet / BEAT);
      if (beat !== lastBeat) {
        lastBeat = beat;
        const side = beat % 2;
        L.classList.toggle('on', side === 0);
        R.classList.toggle('on', side === 1);
        if (Snd.on) AudioKit.tap(side ? .75 : -.75);
        vib(18);
      }
    }
    leftEl.textContent = 'Осталось ' + fmtTime(FULL - t);
  });
  return () => stop();
}
