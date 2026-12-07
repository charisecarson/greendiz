import { $, $$ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc, plural } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { askConfirm } from '../core/popup.js';
import { atLimit, LIMIT_TEXT, withReplace } from '../core/limits.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { screen } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { bindSlider, sliderHTML } from '../practice/controls.js';
import { ratingHTML, ratingView } from '../practice/rating.js';
import { DUMP, dumpCopy, dumpLabel, dumpPlate, START_NEXT } from './shared-tasks.js';
import { practiceEnv } from '../practice/env.js';
import { AudioKit } from '../../audio.js';

export function dump(p, host, done) {
  let items = [], timers = [], runT = 0, savedRun = false, first = -1, step = '', when = 'today';
  const feel = { before: null, after: null };
  const lines = v => v.split('\n').map(x => x.trim()).filter(Boolean);
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const doIdx = () => items.map((x, i) => x.k === 'do' ? i : -1).filter(i => i >= 0);
  const back = () => (doIdx().length ? pick() : rate(items.length - 1));
  const write = () => {
    stop();
    practiceCheckpoint('dump:write', () => write());
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что крутится в голове?</h2>
          <p class="sh-lead">Пиши как есть, по одной мысли на строку. Хватит и пяти-шести.</p>
          <label class="sr-only" for="dumpField">Мысли, по одной на строку</label>
          <textarea class="field" id="dumpField" rows="8" placeholder="Не успеваю с отчётом&#10;Неловко вышло вчера на встрече&#10;Записаться к врачу"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <p class="field-hint" data-hint aria-live="polite"></p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Разобрать</button></div>`);
    const field = $('#dumpField', s), hint = $('[data-hint]', s), next = $('[data-next]', s);
    if (items.length) field.value = items.map(x => x.t).join('\n');
    const upd = () => {
      const n = lines(field.value).length;
      next.disabled = !n || n > DUMP.max;
      hint.textContent = !n ? '' : n > DUMP.max ? `Многовато: оставь до ${DUMP.max}` : `${n} ${plural(n, ['мысль', 'мысли', 'мыслей'])} из ${DUMP.max}`;
    };
    field.addEventListener('input', upd);
    upd();
    next.addEventListener('click', () => {
      const old = new Map(items.map(x => [x.t, x]));
      items = lines(field.value).map(t => old.get(t) || { t, k: '' });
      rateBefore();
    });
  };
  const rateBefore = () => {
    practiceCheckpoint('dump:feel', () => rateBefore());
    const q = 'Насколько сейчас забита голова?';
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${q}</h2>
          <p class="sh-lead">Оценка нужна, чтобы сравнить после разбора. Она нигде не сохраняется.</p>
          ${sliderHTML(q, feel.before, 'ясная', 'сплошная каша')}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next${feel.before === null ? ' disabled' : ''}>Дальше</button>
            <button class="btn btn-ghost btn-wide" type="button" data-skip>Пропустить оценку</button>
            <button class="link-btn" type="button" data-prev>Изменить список</button>
          </div>`);
    const next = $('[data-next]', s);
    bindSlider(s, v => { feel.before = v; next.disabled = false; });
    next.addEventListener('click', () => rate(0));
    $('[data-skip]', s).addEventListener('click', () => { feel.before = feel.after = null; rate(0); });
    $('[data-prev]', s).addEventListener('click', write);
  };
  const rate = k => {
    stop();
    practiceCheckpoint('dump:rate:' + k, () => rate(k));
    const it = items[k];
    const s = screen(host, `
          <p class="q-period"><span>Мысль ${k + 1} из ${items.length}</span></p>
          <h2 class="q-text" data-focus>${esc(it.t)}</h2>
          <p class="sh-lead">Что с этим можно сделать?</p>
          <div class="opts">${DUMP.k.map(([id, name, sub]) => `<button class="opt dm-opt${it.k === id ? ' sel' : ''}" type="button" data-k="${id}"><span><b>${name}</b><small>${sub}</small></span></button>`).join('')}</div>
          <div class="q-nav"><button class="link-btn" type="button" data-back>${k ? 'Предыдущая мысль' : 'Назад'}</button></div>`);
    $$('[data-k]', s).forEach(b => b.addEventListener('click', () => {
      $$('[data-k]', s).forEach(x => x.classList.toggle('sel', x === b));
      it.k = b.dataset.k; vib(10);
      stop();
      later(() => (k + 1 < items.length ? rate(k + 1) : (doIdx().length ? pick() : summary())), 240);
    }));
    $('[data-back]', s).addEventListener('click', () => (k ? rate(k - 1) : rateBefore()));
  };
  const pick = () => {
    stop();
    const ids = doIdx();
    if (!ids.includes(first)) first = ids.length === 1 ? ids[0] : -1;
    practiceCheckpoint('dump:pick', () => pick());
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>С чего начнёшь?</h2>
          <p class="sh-lead">${ids.length > 1 ? 'Выбери одно дело' : 'Вот твоё дело'} и придумай самый первый шаг — такой, чтобы хватило пяти минут. Остальное подождёт.</p>
          ${ids.length > 1 ? `<div class="opts">${ids.map(i => `<button class="opt${i === first ? ' sel' : ''}" type="button" data-i="${i}"><span>${esc(items[i].t)}</span></button>`).join('')}</div>` : `<div class="voice-quote dm-quote">${esc(items[ids[0]].t)}</div>`}
          <label class="mini-h" for="dumpStep">Первый шаг. Необязательно</label>
          <input class="field field-line" id="dumpStep" type="text" maxlength="120" autocomplete="off" placeholder="Например: открыть файл и написать план" value="${esc(step)}">
          <h3 class="mini-h">Когда?</h3>
          <div class="hint-chips" role="group" aria-label="Когда">${DUMP.w.map(([id, label]) => `<button class="hint-chip" type="button" data-w="${id}" aria-pressed="${id === when}">${label}</button>`).join('')}</div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next${first < 0 ? ' disabled' : ''}>Дальше</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const next = $('[data-next]', s), field = $('#dumpStep', s);
    $$('[data-i]', s).forEach(b => b.addEventListener('click', () => { first = +b.dataset.i; $$('[data-i]', s).forEach(x => x.classList.toggle('sel', x === b)); vib(10); next.disabled = false; }));
    $$('[data-w]', s).forEach(b => b.addEventListener('click', () => { when = b.dataset.w; $$('[data-w]', s).forEach(x => x.setAttribute('aria-pressed', String(x === b))); vib(10); }));
    field.addEventListener('input', () => { step = field.value.trim(); });
    next.addEventListener('click', () => { step = field.value.trim(); summary(); });
    $('[data-prev]', s).addEventListener('click', () => rate(items.length - 1));
  };
  const persist = note => {
    const keep = items.map((x, i) => ({ x, i })).filter(({ x }) => x.k !== 'let');
    if (!keep.length) {
      if (savedRun) { const list = jget(DUMP.key, []).filter(x => x.t !== runT); if (jset(DUMP.key, list)) savedRun = false; }
      note(''); return;
    }
    const record = { t: runT || (runT = Date.now()), o: items.length - keep.length, items: keep.map(({ x, i }) => ({ t: x.t, k: x.k, ...(i === first ? { first: true, w: when, ...(step ? { s: step } : {}) } : {}) })) };
    const commit = () => {
      const list = jget(DUMP.key, []), at = list.findIndex(x => x.t === runT);
      const ok = at >= 0 ? (list[at] = { ...list[at], ...record }, jset(DUMP.key, list)) : jset(DUMP.key, [record, ...list]);
      savedRun = savedRun || ok; note(ok ? 'ok' : 'fail');
    };
    if (savedRun || !atLimit(DUMP.key)) commit();
    else askConfirm(LIMIT_TEXT, 'Заменить старейшую').then(yes => { if (yes) withReplace([DUMP.key], commit); else note('fail'); });
  };
  const summary = () => {
    stop();
    practiceCheckpoint('dump:summary', () => summary());
    const total = items.length, held = first >= 0, fi = held ? items[first] : null;
    const fq = 'Насколько сейчас забита голова?';
    const lead = held ? (total > 1 ? `Разложено ${total} ${plural(total, ['мысль', 'мысли', 'мыслей'])}. Сегодня нужна только одна — с неё и начнёшь. Остальное записано или отпущено.` : 'Сегодня начнёшь с этой мысли.')
      : `Разложено ${total} ${plural(total, ['мысль', 'мысли', 'мыслей'])}. Всё записано или отпущено — голове ничего не нужно держать прямо сейчас.`;
    const plates = DUMP.k.map(([k, name]) => {
      const list = items.map((x, i) => ({ t: x.t, k: x.k, first: i === first })).filter(x => x.k === k);
      if (!list.length) return '';
      return dumpPlate(k, name, list, k === 'let' ? `<p class="sh-lead" data-rest-text>Эти мысли можно отложить. Если они важны, они никуда не денутся — просто не обязательно держать их в голове прямо сейчас.</p><button class="btn btn-ghost" type="button" data-release>Отпустить</button>` : '');
    }).join('');
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Твой план</h2>
          <p class="sh-lead">${esc(lead)}</p>
          ${fi ? `<div class="tr-card tr-now dm-first"><h3>Начни с этого · ${esc(dumpLabel(DUMP.w, when).toLowerCase())}</h3><p>${esc(step || fi.t)}</p><small>${step ? `Из мысли: «${esc(fi.t)}». ` : ''}Хватит пяти минут.</small></div>` : ''}
          ${plates}
          ${feel.before === null ? '' : `<div class="pl pl-rate" data-after>
            <h3 class="mini-h">${fq}</h3>
            ${sliderHTML(fq, feel.after, 'ясная', 'сплошная каша')}
            ${ratingHTML('ясная', 'сплошная каша')}
            <button class="btn btn-ghost btn-wide" type="button" data-skip-after>Пропустить оценку</button>
          </div>`}
          <p class="tr-saved" data-saved hidden><i aria-hidden="true"></i><span></span></p>
          <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-copy>Скопировать план</button><button class="btn btn-primary btn-wide" type="button" data-done>Завершить</button></div>`);
    shell.stepBack = back;
    const saved = $('[data-saved]', s);
    persist(state => {
      if (!s.isConnected || !saved) return;
      saved.hidden = !state;
      $('span', saved).textContent = state === 'ok' ? 'Сохранено в «Моё → Выгрузки мыслей»' : 'Не сохранено. План можно скопировать.';
      saved.classList.toggle('dm-unsaved', state === 'fail');
    });
    const afterBox = $('[data-after]', s);
    if (afterBox) {
      let diffTimer = null;
      const res = ratingView($('[data-result]', s), 'Путаница');
      res.set(feel.before, feel.after, false);
      bindSlider(afterBox, v => {
        feel.after = v; clearTimeout(diffTimer);
        diffTimer = setTimeout(() => res.set(feel.before, feel.after, true), 500);
      });
      $('[data-skip-after]', s).addEventListener('click', () => { clearTimeout(diffTimer); feel.after = null; afterBox.remove(); });
    }
    $('[data-copy]', s).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(dumpCopy(items, first, step, when)); toast('План скопирован.'); }
      catch (e) { toast('Не получилось скопировать. Выдели текст и скопируй вручную.'); }
    });
    const rel = $('[data-release]', s);
    if (rel) rel.addEventListener('click', () => {
      rel.disabled = true;
      const rows = $$('.pl-let li', s);
      rows.forEach((li, k) => li.animate(
        [{ opacity: 1, transform: 'none', filter: 'blur(0px)' }, { opacity: 0, transform: 'translateY(-22px)', filter: 'blur(10px)' }],
        { duration: 1100, delay: k * 160, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }
      ));
      if (Snd.on) [659.25, 523.25, 392].forEach((f, k) => AudioKit.chime(f, { delay: k * .3, gain: .08 }));
      later(() => {
        $('.pl-let ul', s).hidden = true;
        setLabel($('[data-rest-text]', s), 'Отпущено. Если снова начнут крутиться, можно вернуться сюда и выписать их ещё раз.');
        rel.hidden = true;
      }, 900 + rows.length * 160);
    });
    $('[data-done]', s).addEventListener('click', () => done(practiceEnv.next(START_NEXT)));
  };
  write();
  return stop;
}
