import { $, $$ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc, fmtTime } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { ICON } from '../core/icons.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { bindSlider, pauseToggle, sliderHTML } from '../practice/controls.js';
import { recsHTML } from './shared-render.js';
import { practiceEnv } from '../practice/env.js';
import { AudioKit } from '../../audio.js';

export function wave(p, host, done) {
  const WHAT = ['Купить', 'Съесть', 'Закурить или выпить', 'Сорваться на кого-то', 'Другое'];
  const TIPS = [
    'Заметь, где в теле ощущается желание: в руках, в груди, в животе.',
    'Желание — не приказ. Его можно просто наблюдать.',
    'Дыши медленно: выдох чуть длиннее вдоха.',
    'Волна поднимается и спадает сама. Задача — только переждать.',
    'Если мысли уговаривают «ну один раз можно» — просто отметь: вот мысль.',
    'Каждая выдержанная минута уже считается.'
  ];
  const BRANCH = [
    { cta: 'Разобраться в желании', head: 'Пара вопросов о покупке', item: 'Что именно хочется купить?', q: [
      ['q1', 'Через месяц это будет нужно?', ['Да, точно', 'Сложно сказать', 'Скорее нет']],
      ['q2', 'Есть ли дома что-то похожее?', ['Нет', 'Есть, но хочется новое', 'Да']],
      ['q3', 'Хочется купить, чтобы стало легче?', ['Нет, это просто нужно', 'Отчасти', 'Да, похоже на то'], 'Скука, грусть, усталость, тревога — частые причины внезапных покупок.']] },
    { cta: 'Разобраться в желании', head: 'Пара вопросов о еде', item: 'Что хочется съесть?', q: [
      ['q1', 'Когда была последняя еда?', ['Меньше трёх часов назад', 'Три–пять часов назад', 'Больше пяти часов назад']],
      ['q2', 'Что хочется?', ['Обычная еда подойдёт', 'Чего-то определённого: сладкого, жирного, хрустящего', 'Просто что-нибудь жевать']],
      ['q3', 'Что было перед тем, как потянуло?', ['Стресс, тревога или злость', 'Скука или усталость', 'Грусть или одиночество', 'Ничего особенного, просто голодно']]] },
    { cta: 'Разобраться в желании', head: 'Пара вопросов о желании', q: [
      ['q1', 'Что сейчас происходит?', ['Стресс или тревога', 'Усталость или скука', 'Компания или привычная ситуация', 'Ничего особенного, просто привычка']],
      ['q2', 'Чего ожидаешь от курения или алкоголя?', ['Снять напряжение', 'Отвлечься', 'Расслабиться, заслужить отдых', 'Не знаю']],
      ['q3', 'Это совпадает с тем, как хочется вести себя сегодня?', ['Да, это мой осознанный выбор', 'Сомневаюсь', 'Нет, хочу обойтись без этого']]] },
    { cta: 'Разобраться в порыве', head: 'Пара вопросов о порыве', q: [
      ['q1', 'Что хочется сделать?', ['Сказать резкое', 'Написать резкое сообщение', 'Хлопнуть дверью и уйти', 'Другое']],
      ['q2', 'Чего хочется от этого человека или ситуации?', ['Чтобы услышали', 'Чтобы перестали', 'Чтобы стало легче', 'Не знаю']],
      ['q3', 'Что будет, если позволишь себе сорваться?', ['Станет легче', 'Станет хуже: вина или ссора', 'Не знаю']]] }
  ];
  const qs = () => (BRANCH[st.what] || {}).q || [];
  const TOTAL = 600, NUDGE = 120;
  const st = { what: null, item: '', before: null, marks: [], after: null, sum: '', q1: '', q2: '', q3: '' };
  let stop = null;
  const points = () => [...(st.before === null ? [] : [{ t: 0, v: st.before }]), ...st.marks, ...(st.after ? [st.after] : [])];
  const graphHTML = (pts, now) => {
    const X = t => 14 + 298 * Math.min(1, t / TOTAL), Y = v => 160 - v * 14;
    const last = pts[pts.length - 1];
    const line = pts.length > 1 ? `<path class="wg-user" d="${pts.map((m, i) => `${i ? 'L' : 'M'}${X(m.t).toFixed(1)} ${Y(m.v).toFixed(1)}`).join('')}"/>` : '';
    const ext = now !== null && last ? `<path class="wg-ext" d="M${X(last.t).toFixed(1)} ${Y(last.v).toFixed(1)}L${X(now).toFixed(1)} ${Y(last.v).toFixed(1)}"/>` : '';
    const dots = pts.map(m => `<circle class="wg-dot" cx="${X(m.t).toFixed(1)}" cy="${Y(m.v).toFixed(1)}" r="9"/><text class="wg-num" x="${X(m.t).toFixed(1)}" y="${(Y(m.v) + 3.8).toFixed(1)}" text-anchor="middle">${m.v}</text>`).join('');
    const cur = now === null ? '' : `<circle class="wg-now" cx="${X(now).toFixed(1)}" cy="${Y(last ? last.v : 0).toFixed(1)}" r="6"/>`;
    return `<svg viewBox="0 0 320 190" aria-hidden="true">
          <path class="wg-axis" d="M14 20V160H312"/>
          <path class="wg-ideal" d="M14 62C34 42 52 38 76 40C150 46 230 88 310 94"/>
          <text class="wg-small" x="62" y="30" text-anchor="middle">пик</text><text class="wg-small" x="252" y="66" text-anchor="middle">спад</text>
          ${line}${ext}${dots}${cur}
          <text class="wg-small" x="14" y="180">0</text><text class="wg-small" x="163" y="180" text-anchor="middle">5</text><text class="wg-small" x="312" y="180" text-anchor="end">10 мин</text>
        </svg>`;
  };
  const graphLabel = pts => `График силы желания за десять минут. Отметок: ${pts.length}.${pts.length ? ` Последняя: ${pts[pts.length - 1].v} из 10.` : ''}`;
  const start = () => {
    practiceCheckpoint('wave:start', () => start());
    if (stop) { stop(); stop = null; }
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что тянет сделать?</h2>
          <div class="opts">${WHAT.map((w, i) => `<button class="opt${st.what === i ? ' sel' : ''}" type="button" data-w="${i}">${esc(w)}</button>`).join('')}</div>
          <div data-item hidden>
            <label class="mini-h" for="itemField" data-item-label>Что именно хочется купить?</label>
            <input class="field field-line" id="itemField" type="text" autocomplete="off">
          </div>
          <h3 class="mini-h">Насколько сильно сейчас?</h3>
          ${sliderHTML('Сила желания', st.before)}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>
            <button class="btn btn-ghost btn-wide" type="button" data-skip disabled>Пропустить оценку</button>
          </div>`);
    $('#itemField', s).value = st.item;
    const next = $('[data-next]', s), skip = $('[data-skip]', s), itemBox = $('[data-item]', s);
    const upd = () => {
      const br = BRANCH[st.what];
      next.disabled = st.what === null || st.before === null; skip.disabled = st.what === null;
      itemBox.hidden = !(br && br.item);
      if (br && br.item) $('[data-item-label]', s).textContent = br.item;
      next.textContent = st.what === null ? 'Дальше' : br ? br.cta : 'Наблюдать 10 минут';
    };
    $$('[data-w]', s).forEach(b => b.addEventListener('click', () => {
      if (st.what !== +b.dataset.w) { ['q1', 'q2', 'q3'].forEach(id => { st[id] = ''; }); st.sum = ''; }
      st.what = +b.dataset.w;
      $$('[data-w]', s).forEach(x => x.classList.toggle('sel', x === b));
      upd();
    }));
    bindSlider(s, v => { st.before = v; upd(); });
    upd();
    const go = () => { st.item = $('#itemField', s).value.trim(); if (BRANCH[st.what]) questions(); else ride(); };
    next.addEventListener('click', go);
    skip.addEventListener('click', () => { st.before = null; go(); });
  };
  const ride = () => {
    practiceCheckpoint('wave:ride', () => ride());
    st.marks = []; st.after = null;
    const s = screen(host, `
          <p class="wave-time" data-time>10:00</p>
          <p class="wave-tip" data-tip aria-live="polite">${esc(TIPS[0])}</p>
          <div class="wave-graph" data-graph role="img"></div>
          <div class="wave-check" data-check hidden></div>
          <button class="btn btn-ghost btn-wide wave-mark" type="button" data-mark>Отметить, как сейчас</button>
          <div class="run-controls">
            <button class="icon-btn" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
            <button class="btn btn-ghost" type="button" data-end>Волна спала</button>
          </div>`);
    shell.stepBack = start;
    const tEl = $('[data-time]', s), tipEl = $('[data-tip]', s), graph = $('[data-graph]', s), check = $('[data-check]', s), markBtn = $('[data-mark]', s), pauseBtn = $('[data-pause]', s);
    let t = 0, paused = false, lastTs = null, lastMark = 0, tipIdx = 0, drawn = -1;
    const draw = () => { const pts = points(); graph.innerHTML = graphHTML(pts, t); graph.setAttribute('aria-label', graphLabel(pts)); };
    const closeCheck = () => { check.hidden = true; markBtn.hidden = false; markBtn.focus({ preventScroll: true }); };
    markBtn.addEventListener('click', () => {
      check.innerHTML = `<h3 class="mini-h">Как сейчас?</h3>${sliderHTML('Сила желания сейчас', null)}
            <div class="wave-check-acts"><button class="btn btn-primary" type="button" data-log disabled>Записать</button><button class="btn btn-ghost" type="button" data-cancel>Отмена</button></div>`;
      const log = $('[data-log]', check);
      let value = null;
      bindSlider(check, v => { value = v; log.disabled = false; });
      log.addEventListener('click', () => {
        st.marks.push({ t: Math.round(t), v: value }); lastMark = t; drawn = -1;
        vib(12);
        if (value <= 2) setLabel(tipEl, 'Похоже, волна спадает. Можно закончить или побыть ещё немного.');
        closeCheck();
      });
      $('[data-cancel]', check).addEventListener('click', closeCheck);
      markBtn.hidden = true; check.hidden = false; check.classList.remove('rise'); void check.offsetWidth; check.classList.add('rise');
    });
    pauseBtn.addEventListener('click', () => { paused = !paused; pauseToggle(pauseBtn, paused); });
    $('[data-end]', s).addEventListener('click', () => { if (stop) stop(); stop = null; finalRate(t); });
    stop = loop((_, ts) => {
      const dt = lastTs === null ? 0 : Math.max(0, ts - lastTs);
      lastTs = ts;
      if (paused) return;
      t += dt;
      if (t >= TOTAL) { stop(); stop = null; vib([20, 60, 20]); if (Snd.on) AudioKit.chime(523.25, { gain: .07 }); finalRate(TOTAL); return; }
      tEl.textContent = fmtTime(TOTAL - t);
      setProgress(t / TOTAL);
      const idx = Math.floor(t / 40) % TIPS.length;
      if (idx !== tipIdx) { tipIdx = idx; setLabel(tipEl, TIPS[idx]); }
      markBtn.classList.toggle('nudge', t - lastMark >= NUDGE);
      const sec = Math.floor(t);
      if (sec !== drawn) { drawn = sec; draw(); }
    });
  };
  const finalRate = tEnd => {
    practiceCheckpoint('wave:final', () => finalRate(tEnd));
    setProgress(1);
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${tEnd >= TOTAL ? 'Десять минут прошли' : 'Волна спала'}</h2>
          <p class="sh-lead">Отметь, насколько сильно желание сейчас. Это последняя точка на графике.</p>
          ${sliderHTML('Сила желания сейчас', st.after ? st.after.v : null)}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-log${st.after ? '' : ' disabled'}>Записать</button>
            <button class="btn btn-ghost btn-wide" type="button" data-skip>Пропустить оценку</button>
          </div>`);
    shell.stepBack = start;
    const log = $('[data-log]', s);
    let value = st.after ? st.after.v : null;
    bindSlider(s, v => { value = v; log.disabled = false; });
    const next = () => summary();
    log.addEventListener('click', () => { st.after = { t: Math.round(tEnd), v: value }; next(); });
    $('[data-skip]', s).addEventListener('click', () => { st.after = null; next(); });
  };
  const questions = () => {
    practiceCheckpoint('wave:questions', () => questions());
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${esc(BRANCH[st.what].head)}</h2>
          <p class="sh-lead">Отвечай честно, без оценки. Ответы вернутся в итоге, рядом с волной.</p>
          ${qs().map(([id, title, opts, note]) => `<h3 class="mini-h">${esc(title)}</h3>${note ? `<p class="sh-note">${esc(note)}</p>` : ''}
            <div class="hint-chips" role="group" aria-label="${esc(title)}">${opts.map((o, i) => `<button class="hint-chip" type="button" data-q="${id}" data-o="${i}" aria-pressed="${st[id] === o}">${esc(o)}</button>`).join('')}</div>`).join('')}
          ${st.what === 0 ? `<label class="mini-h" for="sumField">Сколько стоит? Необязательно</label>
          <input class="field field-line" id="sumField" type="number" inputmode="numeric" min="0" placeholder="0">` : ''}
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Наблюдать 10 минут</button><button class="link-btn" type="button" data-skip>Пропустить вопросы</button></div>`);
    shell.stepBack = start;
    const sum = $('#sumField', s), next = $('[data-next]', s);
    if (sum) sum.value = st.sum;
    const upd = () => { next.disabled = !qs().every(([id]) => st[id]); };
    $$('[data-q]', s).forEach(b => b.addEventListener('click', () => {
      const q = qs().find(x => x[0] === b.dataset.q);
      st[q[0]] = q[2][+b.dataset.o];
      $$(`[data-q="${q[0]}"]`, s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      upd();
    }));
    upd();
    const go = () => { st.sum = sum ? sum.value : ''; ride(); };
    next.addEventListener('click', go);
    $('[data-skip]', s).addEventListener('click', () => { qs().forEach(([id]) => { st[id] = ''; }); go(); });
  };
  const finalRateBack = () => finalRate(st.after ? st.after.t : TOTAL);
  const insight = () => {
    const answered = qs().length && qs().every(([id]) => st[id]);
    if (!answered) return { text: '', recs: [], help: '' };
    const o = i => qs()[i][2];
    if (st.what === 0) {
      const feel = st.q3 !== o(2)[0];
      const notes = [st.q1 === o(0)[2] && 'Через месяц это, похоже, уже не понадобится.', st.q2 === o(1)[2] && 'Похожее дома уже есть.', feel && 'Похоже, покупка должна помочь с настроением. Можно позаботиться о нём иначе.'].filter(Boolean);
      return { text: notes.length ? notes.join(' ') : 'По ответам похоже, что вещь правда нужна. Пауза поможет в этом убедиться.', recs: feel ? [['jar', 'когда нужно, чтобы всё улеглось само'], ['shake', 'когда хочется выплеснуть напряжение движением'], ['wheel', 'когда нужно понять, чего на самом деле хочется']] : [], help: '' };
    }
    if (st.what === 1) {
      const emotion = st.q3 !== o(2)[3], hunger = st.q1 !== o(0)[0] && st.q2 === o(1)[0];
      const text = hunger && !emotion ? 'Похоже на настоящий голод. Спокойно поесть — хорошее решение, без вины.'
        : emotion && !hunger ? 'Похоже, тянет не столько еда, сколько способ справиться с чувством. Можно сначала побыть с ним, а потом решить про еду.'
        : emotion && hunger ? 'Похоже, тут и голод, и чувства. Можно сначала поесть спокойно, а потом заметить, что осталось.'
        : 'Похоже, это скорее привычка или вкус. Можно переждать волну и решить про еду после.';
      return { text, recs: emotion ? [['wheel', 'когда нужно понять, что за чувство'], ['jar', 'когда нужно, чтобы всё улеглось само'], ['voice', 'когда после еды хочется ругать себя']] : [], help: '' };
    }
    if (st.what === 2) {
      const why = st.q1 === o(0)[0] ? 'За желанием, похоже, стоит напряжение: его можно снизить иначе, например дыханием.'
        : st.q1 === o(0)[1] ? 'За желанием, похоже, стоит усталость или скука: помогает смена обстановки или небольшое движение.'
        : 'Это похоже на привычную связку: сигнал и действие. Пауза её размыкает.';
      const text = ['Желание — это волна: она спадает, даже если ничего не делать.', why, st.q3 !== o(2)[0] && 'Ты уже на половине пути: осталось переждать волну.'].filter(Boolean).join(' ');
      return { text, recs: [['sigh', 'когда нужно быстро сбавить обороты'], ['jar', 'когда нужно, чтобы всё улеглось само'], ['ground', 'когда нужно вернуться в «здесь и сейчас»']], help: 'Если желание возвращается очень часто и с ним трудно справляться, расскажи об этом специалисту.' };
    }
    const text = st.q3 === o(2)[1] ? 'Ты уже знаешь, чем это обычно заканчивается. Пока волна спадает, ничего не случится, а сказать можно позже, спокойнее.'
      : st.q2 === o(1)[0] ? 'Хочется, чтобы тебя услышали. Это можно сказать спокойно, когда волна спадёт.'
      : 'Порыв — тоже волна: она спадает, а что и как сказать, можно решить потом.';
    return { text, recs: [['timeout', 'когда нужно остыть до разговора'], ['ask', 'когда нужно сказать о своём спокойно']], help: 'Если волна не спадает или страшно за себя или другого человека, открой «Где получить помощь».' };
  };
  const summary = () => {
    practiceCheckpoint('wave:summary', () => summary());
    const b = st.before, a = st.after ? st.after.v : null, both = b !== null && a !== null, better = both && a < b;
    const buy = st.what === 0, ins = insight(), answered = ins.text !== '';
    const diff = both ? (better ? `Было ${b}, стало ${a}. Желание правда менялось, и это видно.` : `Было ${b}, сейчас ${a}. Иногда волна держится дольше десяти минут. Можно переждать ещё раз или отвлечься на что-то другое.`) : '';
    const text = [diff, ins.text].filter(Boolean).join(' ') || 'Волна прошла, а решение осталось за тобой.';
    const pts = points();
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${both ? (better ? 'Волна спадает' : 'Волна ещё здесь') : 'Волна позади'}</h2>
          <div class="wave-graph" role="img" aria-label="${esc(graphLabel(pts))}">${graphHTML(pts, null)}</div>
          <div class="kind-card"><p>${esc(text)}</p></div>
          ${answered ? `<h3 class="mini-h">Твои ответы</h3><dl class="wave-answers">${qs().map(([id, title]) => `<div><dt>${esc(title)}</dt><dd>${esc(st[id])}</dd></div>`).join('')}${buy && +st.sum ? `<div><dt>Сколько стоит</dt><dd>${+st.sum} ₽</dd></div>` : ''}</dl>` : ''}
          ${ins.recs.length ? recsHTML(ins.recs) : ''}
          ${ins.help ? `<p class="sh-note">${esc(ins.help)}</p>` : ''}
          <div class="sh-actions">
            ${buy ? '<button class="btn btn-primary btn-wide" type="button" data-defer>Отложить на 48 часов</button>' : ''}
            <button class="btn ${buy ? 'btn-ghost' : 'btn-primary'} btn-wide" type="button" data-done>Завершить</button>
            ${ins.help ? '<button class="btn btn-ghost btn-wide" type="button" data-help>Где получить помощь</button>' : ''}
          </div>`);
    shell.stepBack = finalRateBack;
    const d = $('[data-defer]', s);
    if (d) d.addEventListener('click', () => {
      const list = jget('vdoh-deferred', []);
      list.push({ what: st.item || 'Покупка', sum: Math.max(0, Math.round(+st.sum || 0)), until: Date.now() + 48 * 3600e3 });
      if (!jset('vdoh-deferred', list)) return;
      toast('Отложено. Решение будет в «Моём».');
      done();
    });
    $('[data-done]', s).addEventListener('click', done);
    const hb = $('[data-help]', s); if (hb) hb.addEventListener('click', () => practiceEnv.help());
    practiceEnv.bind(s);
  };
  start();
  return () => { if (stop) stop(); };
}
