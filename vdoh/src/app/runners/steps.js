import { $ } from '../core/dom.js';
import { clamp01, ease } from '../core/format.js';
import { shell } from '../shell/state.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { ICON } from '../core/icons.js';
import { screen } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { pauseToggle } from '../practice/controls.js';
import { AudioKit } from '../../audio.js';

export function steps(p, host, done, resume) {
  const steps = p.steps, C = 2 * Math.PI * 88;
  const s = screen(host, `
        <div class="stage">
          <div class="stage-bloom"></div>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle class="stage-guide" cx="100" cy="100" r="88"/>
            <circle class="stage-prog" cx="100" cy="100" r="88" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/>
            <circle class="stage-circle" cx="100" cy="100" r="56"/>
          </svg>
          <div class="stage-center"><span class="stage-count big" aria-hidden="true"></span></div>
        </div>
        <div class="run-text"><h2 class="run-title" data-focus aria-live="polite"></h2><p class="run-sub"></p></div>
        <p class="run-meta" data-n></p>
        <div class="run-controls">
          <button class="icon-btn tog" type="button" data-snd aria-pressed="false" aria-label="Включить звук">${ICON.sound}</button>
          <button class="icon-btn" type="button" data-prev aria-label="Предыдущий шаг">${ICON.prev}</button>
          <button class="icon-btn primary" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
          <button class="icon-btn" type="button" data-next aria-label="Следующий шаг">${ICON.next}</button>
        </div>`);
  const stage = $('.stage', s), circle = $('.stage-circle', s), prog = $('.stage-prog', s), countEl = $('.stage-count', s);
  const titleEl = $('.run-title', s), subEl = $('.run-sub', s), nEl = $('[data-n]', s);
  const prevBtn = $('[data-prev]', s), pauseBtn = $('[data-pause]', s);
  let i = 0, t = 0, paused = false, r = 56, b = .3, finished = false, tapT = 0, tapS = false, wob = 0;
  const sndBtn = $('[data-snd]', s);
  const syncSnd = on => { sndBtn.setAttribute('aria-pressed', String(on)); sndBtn.setAttribute('aria-label', on ? 'Выключить звук' : 'Включить звук'); };
  sndBtn.addEventListener('click', () => Snd.set(!Snd.on));
  Snd.listener = syncSnd; syncSnd(Snd.on);
  const breathLevel = (br, x) => {
    const cyc = br.i + br.o, n = x / cyc;
    if (n >= br.c) return br.o ? 0 : 1;
    const u = x - Math.floor(n) * cyc;
    return u < br.i ? ease(u / br.i) : 1 - ease((u - br.i) / br.o);
  };
  function go(k) {
    if (k >= steps.length) { finished = true; done(); return; }
    i = Math.max(0, k); t = 0;
    const stepIndex = i;
    practiceCheckpoint('steps:' + i, () => shell.nav.run({ index: stepIndex }));
    const st = steps[i];
    stage.dataset.k = st.k || '';
    setLabel(titleEl, st.t);
    setLabel(subEl, st.d);
    nEl.textContent = `Шаг ${i + 1} из ${steps.length}`;
    prevBtn.disabled = i === 0;
    if (Snd.on) AudioKit.chime(st.k === 'release' ? 392 : st.k === 'tense' ? 587.33 : 523.25, { gain: .1 });
    vib(st.k === 'tense' ? 60 : 25);
  }
  prevBtn.addEventListener('click', () => go(i - 1));
  $('[data-next]', s).addEventListener('click', () => go(i + 1));
  pauseBtn.addEventListener('click', () => { paused = !paused; pauseToggle(pauseBtn, paused); });
  go(resume?.index || 0);
  const stop = loop((dt, now) => {
    if (finished) return;
    if (!paused) t += dt;
    if (t >= steps[i].s) { go(i + 1); if (finished) return; }
    const st = steps[i];
    if (!paused) {
      wob += dt * 8;
      const lv = st.br ? breathLevel(st.br, t) : 0;
      const target = st.br ? 44 + 32 * lv : st.k === 'tense' ? 34 : st.k === 'release' ? 74 : st.k === 'move' ? 58 + Math.sin(wob) * 5 : 56;
      const tb = st.br ? .15 + .8 * lv : st.k === 'tense' ? .08 : st.k === 'release' ? .95 : .4;
      const rate = st.br ? 9 : st.k === 'tense' ? 6 : st.k === 'move' ? 12 : 1.3;
      r += (target - r) * Math.min(1, dt * rate);
      b += (tb - b) * Math.min(1, dt * (st.br ? 9 : 1.4));
      circle.setAttribute('r', r.toFixed(1));
      stage.style.setProperty('--b', b.toFixed(3));
    }
    prog.setAttribute('stroke-dashoffset', (C * (1 - clamp01(t / st.s))).toFixed(1));
    if (st.k === 'move' && Snd.on && !paused) { tapT = (tapT || 0) + dt; if (tapT > .5) { tapT = 0; tapS = !tapS; AudioKit.tap(tapS ? .6 : -.6); } }
    const left = String(Math.max(1, Math.ceil(st.s - t)));
    if (countEl.textContent !== left) countEl.textContent = left;
  });
  return () => stop();
}
