import { $, $$, store } from '../core/dom.js';
import { clamp01, esc, fmtTime } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { setLabel, vib } from '../core/device.js';
import { ICON } from '../core/icons.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { pauseToggle } from '../practice/controls.js';
import { COCOON_GAIN, COCOON_SOUNDS, FOCUS_BG, FOCUS_LENS, FOCUS_NOTE, FOCUS_ORD, FOCUS_PLANT, FOCUS_REPLY, FOCUS_REST, FOCUS_RUN, focusCfg, focusLoad, focusSet } from '../practice/config.js';
import { PLANT } from './shared-plant.js';
import { AudioKit } from '../../audio.js';

export function focus(p, host, done) {
  let cfg = focusCfg(), len = cfg.len, task = '', n = 0, returns = 0, thoughts = [], rec = null, paused = false, muted = false;
  let tickT = null, subT = null, bgNode = null, bgGen = 0, bgOn = false, bgKind = '', bgLevel = null, ringing = false, plantEl = null, lastQ = -1, onVis = null;
  const plantKind = () => FOCUS_PLANT[len];
  const catsHTML = () => ['sleep', 'stretch', 'sit'].map(k => `<img class="fcat fcat-${k}" src="/img/focus/cat-${k}.svg" alt="" decoding="async">`).join('');
  const sceneHTML = (pose, g, fin) => `<div class="fscene${fin ? ' bloomed' : ''}" data-pose="${pose}"><div class="fplant">${PLANT[plantKind()](g, fin)}</div>${pose ? catsHTML() : ''}</div>`;
  const session = on => { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch (e) {} };
  const bgStop = keep => {
    bgGen++; bgOn = false; bgLevel = null;
    try { if (bgNode) bgNode.stop(); } catch (e) {}
    bgNode = null; session(false);
    if (keep) { ringing = true; AudioKit.holdLater(6000); } else if (!ringing) AudioKit.hold(false);
  };
  const bgStart = () => {
    if (!cfg.kind || muted) return;
    const ctx = AudioKit.ensure();
    if (!ctx) { toast('Звук недоступен в этом браузере.'); return; }
    bgStop(); ringing = false; session(true); AudioKit.hold(true);
    const id = bgGen, level = ctx.createGain(), k = cfg.kind;
    level.gain.value = cfg.vol; level.connect(ctx.destination); bgOn = true; bgKind = k; bgLevel = level;
    const attach = (node, out) => {
      const f = ctx.createGain(), now = ctx.currentTime;
      f.gain.setValueAtTime(0, now); f.gain.linearRampToValueAtTime(1, now + 1.5);
      out.connect(f); f.connect(level); node.start(0); bgNode = node;
    };
    if (COCOON_SOUNDS.some(x => x[0] === k)) {
      AudioKit.sample(k).then(buf => {
        if (id !== bgGen) return;
        const node = ctx.createBufferSource(), boost = ctx.createGain();
        node.buffer = buf; node.loop = true; boost.gain.value = COCOON_GAIN[k] || 1; node.connect(boost);
        attach(node, boost);
      }, () => { if (id === bgGen) toast('Не удалось загрузить звук. Проверь интернет: после первой загрузки он играет и без сети.'); });
    } else { const r = AudioKit.shaped(k); attach(r.src, r.out); }
  };
  const setVol = () => { if (bgLevel) bgLevel.gain.value = cfg.vol; };
  const ring = () => { const g = .03 + .09 * (cfg.kind ? cfg.vol : .7); [392, 523.25, 659.25].forEach((f, i) => AudioKit.chime(f, { delay: i * .22, gain: g })); };
  const saveRun = () => store.set(FOCUS_RUN, JSON.stringify(rec));
  const clearRun = () => { rec = null; store.del(FOCUS_RUN); };
  const left = () => rec.end === null ? rec.rem : Math.max(0, rec.end - Date.now());
  const stopTick = () => {
    clearTimeout(tickT); tickT = null; clearTimeout(subT); subT = null;
    if (onVis) { document.removeEventListener('visibilitychange', onVis); onVis = null; }
  };
  const adopt = r => { rec = r; len = r.len; task = r.task; n = r.n; returns = r.returns; cfg = { ...cfg, kind: r.kind, vol: r.vol, bell: r.bell }; };
  const screenNote = () => cfg.bell ? (cfg.kind ? 'Экран можно выключить: в конце прозвучит сигнал.' : 'Если выключишь экран, сигнала может не быть, но время сохранится.') : 'Время сохранится, даже если выключишь экран.';

  const setup = () => {
    practiceCheckpoint('focus:setup', () => setup());
    stopTick(); bgStop(); paused = false; muted = false;
    cfg = { ...focusCfg(), len };
    const s = screen(host, `${sceneHTML('', 1, true)}
          <h2 class="sh-h sh-h-sm" data-focus style="text-align:center">Одна задача, один отрезок</h2>
          <label class="mini-h" for="fTask">Над чем работаешь? Необязательно</label><input class="field field-line" id="fTask" type="text" maxlength="80" autocomplete="off">
          <p class="pop-label" style="margin-top:16px" id="fLenL">Длина спринта, минут</p>
          <div class="seg seg-len" role="group" aria-labelledby="fLenL">${FOCUS_LENS.map(w => `<button type="button" data-w="${w}" aria-pressed="${w === len}">${w}</button>`).join('')}</div>
          <p class="sh-note focus-note" data-pnote aria-live="polite">${FOCUS_NOTE[plantKind()]}</p>
          <p class="pop-label" style="margin-top:16px" id="fBgL">Фон</p>
          <div class="seg seg-touch" role="group" aria-labelledby="fBgL">${FOCUS_BG.map(([k, name]) => `<button type="button" data-bg="${k}" aria-pressed="${k === cfg.kind}">${name}</button>`).join('')}</div>
          <div data-vol${cfg.kind ? '' : ' hidden'}><label class="pop-label cocoon-label" for="fVol"><span>Громкость</span></label><input class="cocoon-vol" id="fVol" type="range" min="5" max="100" step="5" value="${Math.round(cfg.vol * 100)}"></div>
          <label class="switch cocoon-bell"><input type="checkbox" data-bell${cfg.bell ? ' checked' : ''}><span class="track" aria-hidden="true"></span><span>Звонок в конце</span></label>
          <p class="sh-note focus-note" data-screen>${screenNote()}</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-go>Начать</button></div>`);
    const field = $('#fTask', s), volBox = $('[data-vol]', s), note = $('[data-screen]', s);
    field.value = task;
    field.addEventListener('input', () => { task = field.value; });
    $$('[data-w]', s).forEach(b => b.addEventListener('click', () => {
      len = +b.dataset.w; focusSet({ len });
      $$('[data-w]', s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('.fplant', s).innerHTML = PLANT[plantKind()](1, true);
      $('[data-pnote]', s).textContent = FOCUS_NOTE[plantKind()];
    }));
    $$('[data-bg]', s).forEach(b => b.addEventListener('click', () => {
      cfg.kind = b.dataset.bg; focusSet({ kind: cfg.kind });
      $$('[data-bg]', s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      volBox.hidden = !cfg.kind; note.textContent = screenNote();
      muted = false;
      if (cfg.kind) bgStart(); else bgStop();
    }));
    const vol = $('#fVol', s);
    vol.addEventListener('input', () => { cfg.vol = +vol.value / 100; setVol(); });
    vol.addEventListener('change', () => { cfg.vol = +vol.value / 100; setVol(); focusSet({ vol: cfg.vol }); });
    $('[data-bell]', s).addEventListener('change', e => { cfg.bell = e.target.checked; focusSet({ bell: cfg.bell }); note.textContent = screenNote(); });
    $('[data-go]', s).addEventListener('click', () => { if (cfg.kind || cfg.bell) AudioKit.ensure(); startSprint(); });
  };

  const startSprint = () => {
    task = task.trim(); returns = 0; paused = false; muted = false;
    rec = { v: 1, len, task, end: Date.now() + len * 60000, rem: null, returns: 0, n, kind: cfg.kind, vol: cfg.vol, bell: cfg.bell };
    saveRun(); runScreen();
  };
  const restoreRun = () => {
    const r = focusLoad();
    if (!r) { setup(); return; }
    adopt(r);
    if (r.end !== null && Date.now() >= r.end) finishSprint(); else runScreen();
  };

  const runScreen = () => {
    practiceCheckpoint('focus:run', () => restoreRun());
    stopTick(); lastQ = -1; paused = rec.end === null;
    const s = screen(host, `${sceneHTML(paused ? 'stretch' : 'sleep', 0, false)}
          <p class="focus-time" data-time role="timer"></p>
          <div class="run-text"><h2 class="run-title" data-focus>${esc(task || 'Работаем')}</h2><p class="run-sub focus-sub" data-sub aria-live="polite"></p></div>
          <div class="focus-slot"><p class="run-meta" data-ret hidden></p></div>
          <div class="focus-acts"><button class="btn btn-ghost" type="button" data-away>Внимание ушло</button><button class="btn btn-ghost" type="button" data-park aria-expanded="false" aria-controls="fParkBox">Мысль мешает</button></div>
          <div class="focus-park" id="fParkBox" data-box hidden>
            <label class="mini-h" for="fPark">Что мешает? Запиши, вернёшься к этому после спринта</label>
            <input class="field field-line" id="fPark" type="text" maxlength="200" autocomplete="off">
            <p class="sh-note focus-note">Мысли хранятся, пока открыта страница.</p>
            <div class="focus-btns"><button class="btn btn-primary" type="button" data-put>Отложить</button><button class="link-btn" type="button" data-cancel>Отмена</button></div>
          </div>
          <div data-controls>
            <div class="run-controls">
              <button class="icon-btn" type="button" data-snd aria-pressed="false" aria-label="Фоновый звук">${ICON.sound}</button>
              <button class="icon-btn primary" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
              <button class="icon-btn" type="button" data-sndset aria-expanded="false" aria-controls="fSnd" aria-label="Настройки звука">${ICON.sliders}</button>
            </div>
            <div class="focus-snd" id="fSnd" data-sndbox hidden>
              <p class="pop-label" id="fSndL">Фон</p>
              <div class="seg seg-touch" role="group" aria-labelledby="fSndL">${FOCUS_BG.map(([k, name]) => `<button type="button" data-sbg="${k}" aria-pressed="${k === cfg.kind}">${name}</button>`).join('')}</div>
              <label class="pop-label cocoon-label" for="fSndVol"><span>Громкость</span></label><input class="cocoon-vol" id="fSndVol" type="range" min="5" max="100" step="5" value="${Math.round(cfg.vol * 100)}">
            </div>
            <div class="focus-endrow"><button class="btn btn-ghost" type="button" data-end>Закончить</button></div>
          </div>
          <div class="focus-confirm" data-confirm hidden><p>Закончить раньше? Растение не засчитается.</p><div class="focus-btns"><button class="btn btn-ghost" type="button" data-stay>Продолжить</button><button class="btn btn-primary" type="button" data-quit>Закончить</button></div></div>`);
    shell.stepBack = setup;
    plantEl = $('.fplant', s);
    const scene = $('.fscene', s), tm = $('[data-time]', s), sub = $('[data-sub]', s), ret = $('[data-ret]', s);
    const away = $('[data-away]', s), park = $('[data-park]', s), box = $('[data-box]', s), field = $('#fPark', s), pb = $('[data-pause]', s), snd = $('[data-snd]', s);
    const base = () => paused ? 'Пауза. Время остановлено.' : 'Растение растёт, пока идёт спринт.';
    const say = (text, ms) => { setLabel(sub, text); clearTimeout(subT); subT = ms ? setTimeout(() => { subT = null; setLabel(sub, base()); }, ms) : null; };
    const showRet = () => { ret.hidden = !rec.returns; ret.textContent = `Возвращений: ${rec.returns}`; };
    const lock = () => { away.disabled = park.disabled = paused; if (paused) box.hidden = true; };
    sub.textContent = base(); pauseToggle(pb, paused); showRet(); lock();
    const refresh = () => {
      const rem = left(), g = clamp01(1 - rem / (rec.len * 60000)), q = Math.round(g * 300);
      tm.textContent = fmtTime(rem / 1000);
      if (q !== lastQ) { lastQ = q; plantEl.innerHTML = PLANT[plantKind()](g, false); setProgress(g); }
    };
    const tick = () => {
      tickT = null;
      if (rec.end !== null && Date.now() >= rec.end) { finishSprint(); return; }
      refresh();
      if (!paused) tickT = setTimeout(tick, 250);
    };
    onVis = () => { if (!document.hidden) { clearTimeout(tickT); tick(); } };
    document.addEventListener('visibilitychange', onVis);
    tick();
    if (!(bgOn && bgKind === cfg.kind)) bgStart();
    away.addEventListener('click', () => {
      rec.returns++; returns = rec.returns; saveRun(); showRet(); vib(20);
      say(`Бывает. Вернись ${task ? 'к: ' + task : 'к задаче'}\nОдин длинный выдох: выдохни медленно, дольше, чем вдох.`, 9000);
    });
    const openBox = on => {
      box.hidden = !on; park.setAttribute('aria-expanded', String(on));
      if (on) field.focus(); else { field.value = ''; park.focus(); }
    };
    park.addEventListener('click', () => openBox(box.hidden));
    $('[data-cancel]', s).addEventListener('click', () => openBox(false));
    const put = () => {
      const t = field.value.trim();
      if (!t) { field.focus(); return; }
      if (thoughts.length >= 30) { toast('Уже отложено 30 мыслей — на этот спринт хватит.'); return; }
      thoughts.push(t.slice(0, 200)); openBox(false); say('Отложено. Вернись к задаче.', 3000);
    };
    $('[data-put]', s).addEventListener('click', put);
    field.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); put(); } });
    pb.addEventListener('click', () => {
      if (!paused) { rec.rem = Math.max(1, rec.end - Date.now()); rec.end = null; paused = true; bgStop(); clearTimeout(tickT); tickT = null; }
      else { rec.end = Date.now() + rec.rem; rec.rem = null; paused = false; bgStart(); }
      saveRun(); pauseToggle(pb, paused); lock(); scene.setAttribute('data-pose', paused ? 'stretch' : 'sleep'); say(base(), 0);
      tick();
    });
    const sbox = $('[data-sndbox]', s), setBtn = $('[data-sndset]', s), svol = $('#fSndVol', s);
    const syncSnd = () => snd.setAttribute('aria-pressed', String(!!cfg.kind && !muted));
    const openSnd = on => { sbox.hidden = !on; setBtn.setAttribute('aria-expanded', String(on)); if (on) sbox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    syncSnd();
    setBtn.addEventListener('click', () => openSnd(sbox.hidden));
    snd.addEventListener('click', () => {
      if (!cfg.kind) { openSnd(true); return; }
      muted = !muted; syncSnd();
      if (muted) bgStop(); else if (!paused) bgStart();
    });
    $$('[data-sbg]', s).forEach(b => b.addEventListener('click', () => {
      cfg.kind = b.dataset.sbg; muted = false; focusSet({ kind: cfg.kind }); rec.kind = cfg.kind; saveRun();
      $$('[data-sbg]', s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      syncSnd();
      if (!cfg.kind || paused) bgStop(); else bgStart();
    }));
    svol.addEventListener('input', () => { cfg.vol = +svol.value / 100; setVol(); });
    svol.addEventListener('change', () => { cfg.vol = +svol.value / 100; setVol(); focusSet({ vol: cfg.vol }); rec.vol = cfg.vol; saveRun(); });
    const ctl = $('[data-controls]', s), cf = $('[data-confirm]', s);
    const ask = on => { ctl.hidden = on; cf.hidden = !on; (on ? $('[data-stay]', s) : $('[data-end]', s)).focus(); };
    $('[data-end]', s).addEventListener('click', () => ask(true));
    $('[data-stay]', s).addEventListener('click', () => ask(false));
    $('[data-quit]', s).addEventListener('click', () => { stopTick(); bgStop(); clearRun(); done(); });
  };

  const finishSprint = () => {
    const late = rec.end === null ? 0 : Date.now() - rec.end;
    stopTick();
    if (late < 15000 && cfg.bell) { ring(); vib([30, 80, 30]); bgStop(true); } else bgStop();
    returns = rec.returns;
    clearRun();
    n++;
    resultScreen();
  };

  const resultScreen = () => {
    practiceCheckpoint('focus:result', () => resultScreen());
    stopTick();
    const s = screen(host, `${sceneHTML('sit', 1, true)}
          <h2 class="sh-h sh-h-sm" data-focus style="text-align:center">Спринт позади</h2>
          <p class="focus-sum"><b>${len} минут одной задачи</b>${task ? `<span>${esc(task)}</span>` : ''}</p>
          ${returns ? `<p class="focus-ret">Возвращений к задаче: ${returns}. Возвращаться — это и есть тренировка.</p>` : ''}
          <h3 class="mini-h">Что вышло?</h3>
          <div class="focus-res" role="group" aria-label="Что вышло?">${[['done', 'Сделано'], ['moved', 'Что-то сдвинулось'], ['fail', 'Не вышло, и это нормально']].map(([k, t]) => `<button class="chip" type="button" data-res="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
          <div class="focus-reply" data-reply aria-live="polite" hidden><p data-rt></p><button class="btn btn-ghost" type="button" data-five hidden>Да, 5 минут</button></div>
          <section class="focus-th" data-th></section>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-rest>Передохнуть</button><button class="btn btn-ghost btn-wide" type="button" data-again>Ещё спринт</button><button class="link-btn" type="button" data-end>Закончить</button></div>`);
    const reply = $('[data-reply]', s), rt = $('[data-rt]', s), five = $('[data-five]', s), th = $('[data-th]', s);
    $$('[data-res]', s).forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      $$('[data-res]', s).forEach(x => x.setAttribute('aria-pressed', String(on && x === b)));
      reply.hidden = !on;
      if (on) { rt.textContent = FOCUS_REPLY[b.dataset.res]; five.hidden = b.dataset.res !== 'fail'; }
    }));
    five.addEventListener('click', () => { len = 5; if (cfg.kind || cfg.bell) AudioKit.ensure(); startSprint(); });
    const drawThoughts = () => {
      if (!thoughts.length) { th.innerHTML = th.dataset.had ? '<p class="sh-note">Всё отпущено.</p>' : ''; return; }
      th.dataset.had = '1';
      th.innerHTML = `<h3 class="mini-h">Что всплывало во время спринта</h3><ul class="focus-tl">${thoughts.map(t => `<li><span>${esc(t)}</span><button class="link-btn" type="button" data-rel>Отпустить</button></li>`).join('')}</ul>
            <button class="btn btn-ghost btn-wide" type="button" data-copy>Скопировать список</button><p class="sh-note focus-note">Список нигде не сохраняется.</p>`;
      const snap = [...thoughts];
      $$('[data-rel]', th).forEach((b, i) => b.addEventListener('click', () => {
        const li = b.closest('li'), t = snap[i];
        if (li.classList.contains('melt')) return;
        li.classList.add('melt'); b.disabled = true;
        thoughts.splice(thoughts.indexOf(t), 1);
        setTimeout(() => { li.remove(); if (!$('li:not(.melt)', th)) drawThoughts(); }, 900);
      }));
      $('[data-copy]', th).addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(thoughts.map(t => '— ' + t).join('\n')); toast('Список скопирован.'); }
        catch (e) { toast('Не получилось скопировать.'); }
      });
    };
    drawThoughts();
    $('[data-rest]', s).addEventListener('click', restChoice);
    $('[data-again]', s).addEventListener('click', setup);
    $('[data-end]', s).addEventListener('click', () => done());
  };

  const restChoice = () => {
    practiceCheckpoint('focus:rest', () => restChoice());
    const tip = n % 4 === 0 && n ? `<p class="sh-note focus-tip">${FOCUS_ORD[n] ? `Это был ${FOCUS_ORD[n]} спринт.` : `Позади ${n} спринтов.`} Сделай длинный перерыв на 15–30 минут, лучше вдали от экрана.</p>` : '';
    const s = screen(host, `${sceneHTML('stretch', 1, true)}
          <h2 class="sh-h sh-h-sm" data-focus style="text-align:center">Передышка</h2>
          <p class="sh-lead" style="text-align:center">Выбери, что сделать сейчас</p>
          ${tip}
          <div class="focus-opts">${FOCUS_REST.map(([k, t, d]) => `<button class="focus-opt" type="button" data-r="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`);
    shell.stepBack = resultScreen;
    $$('[data-r]', s).forEach(b => b.addEventListener('click', () => restStep(b.dataset.r, 0)));
  };
  const restStep = (key, i) => {
    practiceCheckpoint('focus:step', () => restStep(key, i));
    const item = FOCUS_REST.find(x => x[0] === key), steps = item[3], last = i === steps.length - 1;
    const s = screen(host, `${sceneHTML('stretch', 1, true)}
          <p class="sh-note focus-note" style="text-align:center">${item[1]} · шаг ${i + 1} из ${steps.length}</p>
          <h2 class="focus-step" data-focus aria-live="polite">${esc(steps[i])}</h2>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>${last ? 'Готово' : 'Дальше'}</button><button class="link-btn" type="button" data-other>Другая передышка</button></div>`);
    shell.stepBack = i ? () => restStep(key, i - 1) : restChoice;
    $('[data-next]', s).addEventListener('click', () => (last ? restDone() : restStep(key, i + 1)));
    $('[data-other]', s).addEventListener('click', restChoice);
  };
  const restDone = () => {
    practiceCheckpoint('focus:rested', () => restDone());
    const s = screen(host, `${sceneHTML('stretch', 1, true)}
          <h2 class="sh-h sh-h-sm" data-focus style="text-align:center">Передышка позади</h2>
          <p class="sh-lead" style="text-align:center">Ещё один спринт?</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-again>Ещё спринт</button><button class="link-btn" type="button" data-end>Закончить</button></div>`);
    shell.stepBack = restChoice;
    $('[data-again]', s).addEventListener('click', setup);
    $('[data-end]', s).addEventListener('click', () => done());
  };

  if (focusLoad()) restoreRun(); else setup();
  return () => { stopTick(); bgStop(); };
}
