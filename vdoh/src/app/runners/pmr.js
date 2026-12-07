import { $, $$ } from '../core/dom.js';
import { shell } from '../shell/state.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { ICON } from '../core/icons.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { pauseToggle } from '../practice/controls.js';
import { figureSVG } from './shared-body.js';
import { AudioKit } from '../../audio.js';

export function pmr(p, host, done, resume) {
  const G = [
    { z: 'hands', t: 'Кисти', d: 'Сожми кулаки' }, { z: 'arms', t: 'Руки', d: 'Согни руки в локтях и напряги их' },
    { z: 'shoulders', t: 'Плечи', d: 'Подними плечи к ушам' }, { z: 'face', t: 'Лицо', d: 'Зажмурься и наморщи нос' },
    { z: 'belly', t: 'Живот', d: 'Втяни и напряги живот' }, { z: 'legs', t: 'Бёдра', d: 'Напряги бёдра, прижми колени друг к другу' },
    { z: 'feet', t: 'Стопы', d: 'Потяни носки на себя' }
  ];
  const PREP = 3, TENSE = 5, REL = 20, BREATH = 5, STEP = PREP + TENSE + REL, FULL = G.length * STEP;
  const s = screen(host, `
        <div class="pmr-top">
          <div class="pmr-breath" aria-hidden="true"><div class="pmr-bc"><i data-bc></i></div><small data-bw>вдох</small></div>
          ${figureSVG({ zones: ['hands', 'arms', 'shoulders', 'face', 'belly', 'legs', 'feet'], cls: 'fig-pmr' })}
          <div class="pmr-count"><span data-n aria-hidden="true"></span><small data-ph></small></div></div>
        <svg class="rope" viewBox="0 0 320 90" aria-hidden="true"><path d="M10 45 Q160 85 310 45"/><circle cx="10" cy="45" r="5"/><circle cx="310" cy="45" r="5"/></svg>
        <div class="run-text"><h2 class="run-title" data-focus aria-live="polite"></h2><p class="run-sub"></p></div>
        <p class="run-meta" data-left></p>
        <div class="run-controls">
          <button class="icon-btn tog" type="button" data-snd aria-pressed="false" aria-label="Включить звук">${ICON.sound}</button>
          <button class="icon-btn" type="button" data-prev aria-label="Предыдущая группа" hidden>${ICON.prev}</button>
          <button class="icon-btn primary" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
          <button class="icon-btn" type="button" data-next aria-label="Следующая группа">${ICON.next}</button>
        </div>`);
  const rope = $('.rope path', s), rope$ = $('.rope', s), nEl = $('[data-n]', s), phEl = $('[data-ph]', s);
  const titleEl = $('.run-title', s), subEl = $('.run-sub', s), leftEl = $('[data-left]', s), pauseBtn = $('[data-pause]', s);
  let t = (resume?.index || 0) * STEP, paused = false, lastKey = '', lastSec = -1, sag = 40, bt = 0, lastWord = '';
  const bcEl = $('[data-bc]', s), bwEl = $('[data-bw]', s), smooth = x => x * x * (3 - 2 * x);
  const initialGroup = resume?.index || 0;
  practiceCheckpoint('pmr:' + initialGroup, () => shell.nav.run({ index: initialGroup }));
  const jump = g => { t = Math.max(0, Math.min(G.length - 1, g)) * STEP; lastKey = ''; };
  const previous = $('[data-prev]', s);
  previous.disabled = true;
  previous.addEventListener('click', () => jump(Math.floor(t / STEP) - 1));
  $('[data-next]', s).addEventListener('click', () => { const g = Math.floor(t / STEP); if (g >= G.length - 1) done(); else jump(g + 1); });
  const sndBtn = $('[data-snd]', s);
  const syncSnd = on => { sndBtn.setAttribute('aria-pressed', String(on)); sndBtn.setAttribute('aria-label', on ? 'Выключить звук' : 'Включить звук'); };
  sndBtn.addEventListener('click', () => Snd.set(!Snd.on));
  Snd.listener = syncSnd; syncSnd(Snd.on);
  pauseBtn.addEventListener('click', () => { paused = !paused; pauseToggle(pauseBtn, paused); });
  const stop = loop((dt, now) => {
    if (!paused) { t += dt; bt += dt; }
    if (t >= FULL) { done(); return; }
    const g = Math.min(G.length - 1, Math.max(0, Math.floor(t / STEP))), inG = Math.max(0, t - g * STEP), cur = G[g];
    practiceCheckpoint('pmr:' + g, () => shell.nav.run({ index: g }));
    previous.disabled = g === 0;
    const ph = inG < PREP ? 'prep' : inG < PREP + TENSE ? 'tense' : 'rel';
    const key = g + ph;
    if (key !== lastKey) {
      lastKey = key;
      bt = 0; lastWord = '';
      bwEl.style.visibility = ph === 'rel' ? '' : 'hidden';
      $$('.fig-pmr .zone', s).forEach(z => { z.classList.toggle('cur', z.dataset.z === cur.z && ph !== 'rel'); z.classList.toggle('on', z.dataset.z === cur.z && ph === 'tense'); });
      rope$.dataset.ph = ph;
      if (ph === 'prep') { setLabel(titleEl, cur.d); setLabel(subEl, `${cur.t}. Приготовься — напряжение начнётся после отсчёта.`); phEl.textContent = 'приготовься'; }
      if (ph === 'tense') { setLabel(titleEl, 'Держи'); setLabel(subEl, cur.d + ' — примерно вполсилы, без боли.'); phEl.textContent = 'напряжение'; if (Snd.on) AudioKit.chime(587.33, { gain: .08 }); }
      if (ph === 'rel') { setLabel(titleEl, 'Отпусти'); setLabel(subEl, `Заметь, как уходит напряжение. ${g < G.length - 1 ? 'Дальше: ' + G[g + 1].t.toLowerCase() + '.' : 'Это последняя группа.'}`); phEl.textContent = 'расслабление'; vib(60); if (Snd.on) AudioKit.chime(392, { gain: .08 }); }
    }
    const left = ph === 'prep' ? PREP - inG : ph === 'tense' ? PREP + TENSE - inG : STEP - inG;
    const sec = Math.ceil(left);
    if (sec !== lastSec) { lastSec = sec; nEl.textContent = sec; if (!paused && ph !== 'rel') vib(ph === 'tense' ? 25 : 12); }
    if (ph === 'rel') {
      const bc = bt % (BREATH * 2), inhale = bc < BREATH, bl = inhale ? smooth(bc / BREATH) : 1 - smooth((bc - BREATH) / BREATH);
      bcEl.style.setProperty('--br', (.4 + .6 * bl).toFixed(3));
      const word = inhale ? 'вдох' : 'выдох';
      if (word !== lastWord) { lastWord = word; bwEl.textContent = word; }
    } else bcEl.style.setProperty('--br', '.4');
    const target = ph === 'tense' ? 0 : ph === 'prep' ? 30 : 42;
    sag += (target - sag) * Math.min(1, dt * (ph === 'tense' ? 9 : 1.6));
    const tr = ph === 'tense' && !paused ? Math.sin(now * 55) * 1.6 : 0;
    rope.setAttribute('d', `M10 ${45 + tr} Q160 ${(45 + sag + tr * -1).toFixed(1)} 310 ${45 - tr}`);
    leftEl.textContent = `Группа ${g + 1} из ${G.length}`;
    setProgress(t / FULL);
  });
  return () => stop();
}
