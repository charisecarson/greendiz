import { $, $$ } from '../core/dom.js';
import { clamp01, fmtTime } from '../core/format.js';
import { toast } from '../core/ui.js';
import { setLabel, Settings, Snd, vib } from '../core/device.js';
import { loop, phaseAt } from '../core/loop.js';
import { CHARACTER, CHARACTER_CAT, HEAD_ICON, ICON, LUNG, LUNG_BRANCHES, TOGGLE_RING } from '../core/icons.js';
import { BREATH_VIEWS, Players } from './views.js';
import { openBreathSettings } from './settings.js';
import { BREATH, PHASE_LABEL } from '../../data/breath.js';
import { AudioKit } from '../../audio.js';

let playerSeq = 0;
function breathCycles(key) {
  const b = BREATH[key], total = b.seq.reduce((sum, x) => sum + x[1], 0);
  return b.cycles || Math.max(1, Math.round(b.min * 60 / total));
}
export const breathSeconds = key => breathCycles(key) * BREATH[key].seq.reduce((sum, x) => sum + x[1], 0);
export function BreathPlayer(host, { pattern = 'long', hero = false, duration = 0, onDone = null } = {}) {
  const id = ++playerSeq;
  host.innerHTML = `
      <div class="bp">
        <div class="bp-stage">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <defs><clipPath id="bpc${id}"><circle cx="120" cy="120" r="111"/></clipPath></defs>
            <g data-v="circle">
              <circle class="bp-disc" cx="120" cy="120" r="70"/>
              <circle class="bp-guide" cx="120" cy="120" r="112"/>
              <g clip-path="url(#bpc${id})" data-char-host></g>
            </g>
            <g data-v="wave" hidden>
              <path class="bp-wave-base" d="M14 196H226"/>
              <path class="bp-wave-path" d=""/>
              <circle class="bp-wave-dot" r="9" cx="14" cy="196"/>
            </g>
            <g data-v="dandelion" hidden></g>
            <g data-v="spiral" hidden></g>
            <g data-v="rings" hidden></g>
            <g data-v="water" hidden></g>
            <g data-v="rosette" hidden></g>
            <g data-v="lungs" hidden>
              <g class="bp-lungs">
                ${[0, 1].map(side => `<g${side ? ' transform="translate(240 0) scale(-1 1)"' : ''}>
                  <g class="bp-lung">
                    <defs><clipPath id="bpf${id}-${side}"><rect class="bp-lung-fill-level" x="20" y="58" width="200" height="0"/></clipPath></defs>
                    <path class="bp-lung-bg" d="${LUNG}"/>
                    <path class="bp-lung-branches" d="${LUNG_BRANCHES}"/>
                    <g clip-path="url(#bpf${id}-${side})">
                      <path class="bp-lung-fill" d="${LUNG}"/>
                      <path class="bp-lung-in" d="${LUNG_BRANCHES}"/>
                    </g>
                    <path class="bp-lung-line" d="${LUNG}"/>
                  </g>
                </g>`).join('')}
              </g>
              <path class="bp-airway" d="M115 28 L125 28 L125 82 C125 89 131 94 138 99 L133 109 C126 105 123 102 120 98 C117 102 114 105 107 109 L102 99 C109 94 115 89 115 82 Z"/>
            </g>
          </svg>
          <div class="bp-bubble" data-v="bubble" hidden></div>
          <canvas class="bp-canvas" data-v="particles" hidden></canvas>
          <button class="ch-switch" type="button" data-char aria-label="Показать кота">${TOGGLE_RING}<span class="ch-ico"></span></button>
        </div>
        <div class="bp-text"><span class="bp-phase" aria-live="polite"></span><span class="bp-count" aria-hidden="true"></span><span class="bp-hint"></span></div>
        <div class="bp-controls">
          <span class="bp-cnt" data-cycles aria-hidden="true"></span>
          <button class="icon-btn tog" type="button" data-snd aria-pressed="false" aria-label="Включить звук">${ICON.sound}</button>
          <button class="icon-btn big" type="button" data-play aria-label="Пауза">${ICON.pause}</button>
          <button class="icon-btn" type="button" data-set aria-haspopup="dialog" aria-label="Настройки дыхания">${ICON.sliders}</button>
          <span class="bp-cnt r" data-time aria-hidden="true"></span>
        </div>
        <div class="bp-phases" aria-hidden="true"></div>
        ${onDone ? '<button class="link-btn" type="button" data-finish>Завершить</button>' : ''}
      </div>`;
  const el = $('.bp', host);
  const disc = $('.bp-disc', el), wavePath = $('.bp-wave-path', el), waveDot = $('.bp-wave-dot', el);
  const lungFills = $$('.bp-lung-fill-level', el), lungs = $$('.bp-lung', el);
  let view = null, viewKind = '', lastDraw = -1, idle = false;
  const chHost = $('[data-char-host]', el), chSwitch = $('[data-char]', el), chIco = $('.ch-ico', el);
  let chBody = null, chHand = null, chHead = null, chKind = '', eyeTimer = null;
  function applyChar() {
    const kind = Settings.char;
    if (chKind !== kind) {
      clearTimeout(eyeTimer);
      chKind = kind;
      chHost.innerHTML = kind === 'cat' ? CHARACTER_CAT : CHARACTER;
      chBody = $('.ch-body', chHost); chHand = $('.ch-hand', chHost); chHead = $('.ch-head', chHost);
      if (kind === 'cat') { const cat = $('.bp-cat', chHost); eyeTimer = setTimeout(() => cat.classList.add('sleepy'), 1300); }
      chIco.innerHTML = HEAD_ICON[kind === 'cat' ? 'girl' : 'cat'];
      chIco.dataset.k = kind === 'cat' ? 'girl' : 'cat';
      chSwitch.setAttribute('aria-label', kind === 'cat' ? 'Показать человека' : 'Показать кота');
      render(st.level, 0);
    }
    chSwitch.hidden = Settings.viz !== 'circle';
  }
  chSwitch.addEventListener('click', () => Settings.set('char', Settings.char === 'cat' ? 'girl' : 'cat'));
  const phaseEl = $('.bp-phase', el), countEl = $('.bp-count', el), hintEl = $('.bp-hint', el);
  const playBtn = $('[data-play]', el), sndBtn = $('[data-snd]', el), cyclesEl = $('[data-cycles]', el), timeEl = $('[data-time]', el), phasesEl = $('.bp-phases', el);
  const st = { key: pattern, seq: null, total: 0, t: 0, lead: 2.4, lastIdx: -1, level: 0, running: true, visible: true, elapsed: 0, spin: 0, cycles: 1, limit: 0, done: false, sound: Snd.on, armed: !hero, amb: null };
  let shownCycles = '', shownTime = '', shownFill = [];
  const W = { x0: 14, x1: 226, top: 50, bot: 196 };

  function setPattern(key) {
    st.key = key; st.seq = BREATH[key].seq; st.total = st.seq.reduce((s, x) => s + x[1], 0);
    st.t = 0; st.lead = 2.4; st.lastIdx = -1; st.elapsed = 0;
    st.cycles = duration ? Math.max(1, Math.round(duration / st.total)) : breathCycles(key);
    st.limit = st.cycles * st.total;
    phasesEl.innerHTML = st.seq.map(x => `<span style="flex:${x[1]}"><b></b></span>`).join('');
    shownFill = []; shownCycles = ''; shownTime = '';
    let d = '';
    for (let i = 0; i <= 96; i++) {
      const tau = st.total * i / 96, { level } = phaseAt(st.seq, st.total, tau);
      d += (i ? 'L' : 'M') + (W.x0 + (W.x1 - W.x0) * i / 96).toFixed(1) + ' ' + (W.bot - (W.bot - W.top) * level).toFixed(1);
    }
    wavePath.setAttribute('d', d);
    setLabel(phaseEl, BREATH[key].start); setLabel(hintEl, ''); countEl.textContent = '';
    paintMeta();
    render(st.level, 0);
    if (st.done) { st.done = false; if (!st.running) setRunning(true); }
  }
  function paintMeta() {
    const cycles = Math.min(st.cycles, Math.floor(st.elapsed / st.total) + 1) + '/' + st.cycles;
    if (cycles !== shownCycles) { shownCycles = cycles; cyclesEl.textContent = cycles; }
    const time = fmtTime(st.limit - st.elapsed);
    if (time !== shownTime) { shownTime = time; timeEl.textContent = time; }
    const within = st.done ? st.total : st.t % st.total;
    let start = 0;
    phasesEl.childNodes.forEach((seg, i) => {
      const d = st.seq[i][1], fill = clamp01((within - start) / d).toFixed(3);
      start += d;
      if (shownFill[i] !== fill) { shownFill[i] = fill; seg.firstChild.style.transform = `scaleX(${fill})`; }
    });
  }
  function mountView() {
    if (viewKind === Settings.viz) return;
    if (view && view.destroy) view.destroy();
    const old = viewKind && BREATH_VIEWS[viewKind] && $(`[data-v="${viewKind}"]`, el);
    if (old) old.replaceChildren();
    viewKind = Settings.viz; lastDraw = -1;
    const host = $(`[data-v="${viewKind}"]`, el);
    view = BREATH_VIEWS[viewKind] && host ? BREATH_VIEWS[viewKind](host, id) : null;
  }
  function sync() {
    applyChar();
    $$('[data-v]', el).forEach(g => g.toggleAttribute('hidden', g.getAttribute('data-v') !== Settings.viz));
    mountView();
    if (st.amb) { st.amb.stop(); st.amb = null; }
    if (st.sound && st.running && st.armed) {
      if (AudioKit.ensure()) st.amb = (AudioKit[Settings.snd] || AudioKit.birds)();
    }
    sndBtn.setAttribute('aria-pressed', String(st.sound));
    sndBtn.setAttribute('aria-label', st.sound ? 'Выключить звук' : 'Включить звук');
  }
  function setRunning(run) {
    st.running = run;
    playBtn.innerHTML = run ? ICON.pause : ICON.play;
    playBtn.setAttribute('aria-label', run ? 'Пауза' : 'Продолжить');
    if (run && st.done) { st.done = false; st.t = 0; st.elapsed = 0; st.lead = 2.4; shownFill = []; }
    if (!run) { setLabel(phaseEl, 'Пауза'); setLabel(hintEl, 'нажми, когда захочется продолжить'); countEl.textContent = ''; }
    else { st.lastIdx = -1; }
    sync();
  }
  function setSound(on) {
    st.sound = on; st.armed = true;
    Snd.set(on);
    if (on && !AudioKit.ensure()) { st.sound = false; toast('Звук недоступен в этом браузере.'); }
    sync();
  }
  playBtn.addEventListener('click', () => setRunning(!st.running));
  sndBtn.addEventListener('click', () => setSound(!st.sound));
  $('[data-set]', el).addEventListener('click', () => openBreathSettings({ key: st.key, set: hero ? k => { setPattern(k); } : null }));
  const fin = $('[data-finish]', el);
  if (fin) fin.addEventListener('click', () => onDone && onDone());

  function render(level, now) {
    if (view) {
      if (view.fps && lastDraw >= 0 && now - lastDraw < 1 / view.fps - .004) return;
      lastDraw = now;
      view.draw(level, now, st.spin);
      return;
    }
    if (Settings.viz === 'circle') {
      disc.setAttribute('r', (66 + level * 45).toFixed(1));
      if (chBody) {
        if (chKind === 'cat') {
          chBody.setAttribute('transform', `translate(120 242) scale(${(1 + .10 * level).toFixed(4)} ${(1 + .13 * level).toFixed(4)}) translate(-120 -242)`);
          chHead.setAttribute('transform', 'translate(0 2)');
        } else {
          chBody.setAttribute('transform', `translate(0 ${(-4 * level).toFixed(2)})`);
          chHand.setAttribute('transform', `translate(${(1.5 * level).toFixed(2)} ${(-9 * level).toFixed(2)})`);
          chHead.setAttribute('transform', `translate(0 ${(4 - 3 * level).toFixed(2)})`);
        }
      }
    } else if (Settings.viz === 'wave') {
      const cyc = st.total ? ((st.t % st.total) / st.total) : 0;
      waveDot.setAttribute('cx', (W.x0 + (W.x1 - W.x0) * cyc).toFixed(1));
      waveDot.setAttribute('cy', (W.bot - (W.bot - W.top) * level).toFixed(1));
    } else if (Settings.viz === 'lungs') {
      lungFills.forEach(fill => fill.setAttribute('height', (146 * level).toFixed(2)));
      const sx = 1 + level * .22, sy = 1 + level * .10;
      lungs.forEach(lung => lung.setAttribute('transform', `translate(112 105) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-112 -105)`));
    }
  }

  setPattern(pattern);
  sync();
  render(.3, 0);

  const player = { el, hero, sync, setRunning, setPattern, get running() { return st.running; }, stop: null };
  Players.add(player);
  const stop = loop((dt, now) => {
    const paused = !st.running || !st.visible;
    if (!paused) {
      if (st.lead > 0) {
        st.lead -= dt;
        st.level += (0 - st.level) * Math.min(1, dt * 1.6);
        if (st.lead <= 0) st.lastIdx = -1;
      } else {
        st.t += dt; st.elapsed += dt; st.spin += dt;
        const { idx, ph, level, remain } = phaseAt(st.seq, st.total, st.t);
        st.level = level;
        if (idx !== st.lastIdx) {
          st.lastIdx = idx;
          setLabel(phaseEl, PHASE_LABEL[ph]);
          setLabel(hintEl, BREATH[st.key].hint[ph] || '');
          vib(ph === 'out' ? 22 : 38);
          if (st.sound && !hero) AudioKit.tone({ in: 392, in2: 440, hold: 330, out: 293.66, rest: 330 }[ph] || 330);
        }
        const c = String(Math.max(1, Math.ceil(remain)));
        if (countEl.textContent !== c) countEl.textContent = c;
      }
      if (st.elapsed >= st.limit) {
        if (onDone) { onDone(); return; }
        if (!st.done) { st.done = true; setRunning(false); }
      }
    } else if (!st.running) {
      st.level += (.3 - st.level) * Math.min(1, dt * 1.2);
    }
    if (st.amb) st.amb.setBreath(st.level);
    const away = !st.visible, still = away || !st.running;
    if (idle !== still) { idle = still; el.classList.toggle('idle', idle); }
    if (!away) { paintMeta(); render(st.level, now); }
  });
  let io = null;
  if (hero && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(es => es.forEach(e => { st.visible = e.isIntersecting; }), { threshold: .15 });
    io.observe(el);
  }
  player.stop = () => { if (view && view.destroy) view.destroy(); clearTimeout(eyeTimer); stop(); if (io) io.disconnect(); if (st.amb) { st.amb.stop(); st.amb = null; } Players.delete(player); };
  player.globalSound = on => { st.sound = on; st.armed = true; sync(); };
  player.pauseSound = () => { if (st.sound) { st.sound = false; sync(); } };
  return player;
}
