import { $, $$ } from '../core/dom.js';
import { jset } from '../core/storage.js';
import { esc } from '../core/format.js';
import { vib } from '../core/device.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { GPS, gpsDone, gpsPriorities } from './shared-tasks.js';
import { practiceEnv } from '../practice/env.js';

export function gps(p, host, done) {
  let chosen = gpsPriorities(), action = '', rate = {}, decision = null, drive = [], driveText = '';
  const label = id => GPS.priorities.find(([k]) => k === id)[1];
  const pin = () => `<blockquote class="voice-quote thought-quote" data-label="твоё действие:">${esc(action)}</blockquote>`;
  const quoted = ids => ids.map(id => `«${label(id)}»`).join(', ');
  function pickPriorities() {
    practiceCheckpoint('gps:priorities', pickPriorities);
    setProgress(0);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Что сейчас для тебя главное?</h2>
          <p class="sh-lead">Выбери от одного до трёх текущих приоритетов.</p>
          <div class="hint-chips" role="group" aria-label="Текущие приоритеты, от одного до трёх">${GPS.priorities.map(([id, l]) => `<button class="hint-chip" type="button" data-p="${id}" aria-pressed="${chosen.includes(id)}">${esc(l)}</button>`).join('')}</div>
          <p class="gps-count" data-count aria-live="polite"></p>
          <p class="sh-note gps-hint" data-hint aria-live="polite"></p>
          <p class="privacy">Выбор запоминается на этом устройстве, его можно изменить.</p>
          <p class="gps-values"><button class="link-btn" type="button" data-values>Не знаю, что для меня главное</button></p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button></div>`);
    const nx = $('[data-next]', s), count = $('[data-count]', s), hint = $('[data-hint]', s);
    const upd = (full = false) => {
      nx.disabled = !chosen.length;
      count.textContent = full ? `Уже выбрано ${GPS.max}. Сними один, чтобы выбрать другой.` : `Выбрано: ${chosen.length} из ${GPS.max}`;
    };
    $$('[data-p]', s).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.p;
      hint.textContent = '';
      if (chosen.includes(id)) chosen = chosen.filter(x => x !== id);
      else {
        if (chosen.length >= GPS.max) { upd(true); return; }
        chosen = [...chosen, id];
        hint.textContent = `${label(id)}: ${GPS.priorities.find(([k]) => k === id)[2]}.`;
      }
      b.setAttribute('aria-pressed', String(chosen.includes(id))); vib(10); upd();
    }));
    upd();
    $('[data-values]', s).addEventListener('click', () => practiceEnv.open('values'));
    nx.addEventListener('click', () => { jset('vdoh-gps', chosen); rate = Object.fromEntries(Object.entries(rate).filter(([k]) => chosen.includes(k))); describe(); });
  }
  function describe() {
    practiceCheckpoint('gps:action', describe);
    setProgress(.2);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Какое действие обдумываешь?</h2>
          <p class="sh-lead">Одно конкретное действие: согласиться, написать, отказаться, купить.</p>
          <label class="sr-only" for="gpsAction">Действие</label>
          <textarea class="field" id="gpsAction" rows="3" maxlength="300" placeholder="Например: согласиться на дополнительный проект"></textarea>
          <div class="hint-chips gps-starts" role="group" aria-label="Начало фразы" data-starts>${GPS.starts.map((t, i) => `<button class="hint-chip" type="button" data-s="${i}">${esc(t.trim())}…</button>`).join('')}</div>
          <p class="privacy">Текст остаётся только на этом устройстве и не сохраняется.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const f = $('#gpsAction', s), nx = $('[data-next]', s), starts = $('[data-starts]', s);
    const bare = v => GPS.starts.some(t => t.trim() === v.trim());
    f.value = action;
    const upd = () => { action = f.value; const v = f.value.trim(); nx.disabled = !v || bare(v); starts.hidden = !!v && !bare(v); };
    f.addEventListener('input', upd); upd();
    $$('[data-s]', s).forEach(b => b.addEventListener('click', () => {
      f.value = GPS.starts[Number(b.dataset.s)]; upd(); f.focus(); f.setSelectionRange?.(f.value.length, f.value.length); vib(10);
    }));
    nx.addEventListener('click', () => { action = f.value.trim(); push(); });
    $('[data-prev]', s).addEventListener('click', () => { action = f.value; pickPriorities(); });
  }
  function push() {
    practiceCheckpoint('gps:push', push);
    setProgress(.4);
    const s = screen(host, `${pin()}<h2 class="sh-h sh-h-sm" data-focus>Что подталкивает прямо сейчас?</h2>
          <p class="sh-lead">Необязательно. Можно выбрать несколько.</p>
          <div class="hint-chips" role="group" aria-label="Что подталкивает к действию">${GPS.drivers.map(([id, l]) => `<button class="hint-chip" type="button" data-w="${id}" aria-pressed="${drive.includes(id)}">${esc(l)}</button>`).join('')}</div>
          <div data-own${drive.includes('own') ? '' : ' hidden'}><label class="sr-only" for="gpsOwn">Свой вариант</label><input class="field" id="gpsOwn" type="text" maxlength="80" autocomplete="off" placeholder="Что ещё подталкивает?"></div>
          <p class="privacy">Ответ нигде не сохраняется.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>Пропустить</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const nx = $('[data-next]', s), own = $('[data-own]', s), field = $('#gpsOwn', s);
    field.value = driveText;
    const upd = () => { nx.textContent = drive.length ? 'Дальше' : 'Пропустить'; own.hidden = !drive.includes('own'); };
    $$('[data-w]', s).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.w;
      drive = drive.includes(id) ? drive.filter(x => x !== id) : [...drive, id];
      b.setAttribute('aria-pressed', String(drive.includes(id))); vib(10); upd();
      if (id === 'own' && drive.includes('own')) field.focus();
    }));
    field.addEventListener('input', () => { driveText = field.value; });
    upd();
    nx.addEventListener('click', check);
    $('[data-prev]', s).addEventListener('click', describe);
  }
  function check() {
    practiceCheckpoint('gps:check', check);
    setProgress(.6);
    const s = screen(host, `${pin()}<h2 class="sh-h sh-h-sm" data-focus>Куда это ведёт?</h2>
          <p class="sh-lead">Что будет с каждым приоритетом, если поступить так?</p>
          <div class="pc-list gps-cards">${chosen.map(id => `<div class="pc"><h3>${esc(label(id))}</h3><div class="hint-chips" role="group" aria-label="${esc(label(id))}">${GPS.ratings.map(([r, l]) => `<button class="hint-chip" type="button" data-r="${id}:${r}" aria-pressed="${rate[id] === r}">${esc(l)}</button>`).join('')}</div></div>`).join('')}</div>
          <p class="sh-note">Расстояние условное: это твоя оценка направления.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const nx = $('[data-next]', s), upd = () => { nx.disabled = !chosen.every(id => rate[id]); };
    $$('[data-r]', s).forEach(b => b.addEventListener('click', () => {
      const [id, r] = b.dataset.r.split(':'); rate[id] = r;
      $$(`[data-r^="${id}:"]`, s).forEach(x => x.setAttribute('aria-pressed', String(x === b))); vib(10); upd();
    }));
    upd();
    nx.addEventListener('click', result);
    $('[data-prev]', s).addEventListener('click', push);
  }
  const verdict = () => {
    const by = r => chosen.filter(id => rate[id] === r);
    const toward = by('toward'), neutral = by('neutral'), away = by('away'), unknown = by('unknown');
    let text;
    if (toward.length && away.length) text = `Приближает: ${quoted(toward)}. Отдаляет: ${quoted(away)}. Вопрос в том, приемлема ли для тебя такая цена.`;
    else if (away.length) text = `Ни к одному из приоритетов действие не приближает. Отдаляет: ${quoted(away)}. Стоит присмотреться к другому варианту или взять паузу.`;
    else if (toward.length) text = `Действие ведёт вперёд: ${quoted(toward)}${neutral.length || unknown.length ? '; остальное либо не меняется, либо пока неясно' : ''}. Отдаляющего среди выбранного нет.`;
    else if (neutral.length) text = 'Действие почти не влияет на выбранное важное. Возможно, оно не так значимо или пора назвать другой приоритет.';
    else text = 'Пока неясно, куда ведёт действие. Это тоже результат: понять можно, прежде чем решать.';
    const q = unknown.length ? `Что нужно узнать, чтобы понять про ${quoted(unknown)}?` : '';
    const heated = drive.filter(id => GPS.heated.includes(id)), names = drive.map(id => GPS.drivers.find(([k]) => k === id)[2]).filter(Boolean);
    if (drive.includes('own') && driveText.trim()) names.push(`«${driveText.trim()}»`);
    let nudge = '';
    if (heated.length) nudge = `Сейчас подталкивает: ${names.join(', ')}. В таком состоянии оценки легко искажаются, поэтому пауза может быть хорошим вариантом.`;
    else if (drive.includes('duty')) nudge = 'Подталкивает «надо». Стоит спросить себя, чьё это «надо» и совпадает ли оно с твоими приоритетами.';
    return { text, q, nudge, away };
  };
  function result() {
    practiceCheckpoint('gps:result', result);
    setProgress(1);
    const v = verdict();
    const groups = [['toward', 'Приближает'], ['neutral', 'Не меняет'], ['away', 'Отдаляет'], ['unknown', 'Пока неясно']].map(([r, h]) => [r, h, chosen.filter(id => rate[id] === r)]).filter(g => g[2].length);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Что показала сверка</h2>
          <div class="gps-summary"><blockquote class="critic-quote">${esc(action)}</blockquote><p class="gps-verdict">${esc(v.text)}</p></div>
          ${v.q ? `<p class="sh-lead">${esc(v.q)}</p>` : ''}
          <ul class="ts-list gps-list">${groups.map(([r, , ids]) => ids.map(id => { const [, l, mark] = GPS.ratings.find(([k]) => k === r); return `<li class="ts-item gps-${r}"><span class="ts-num" aria-hidden="true">${mark}</span><div><p class="ts-title">${esc(label(id))}</p><p class="saved-date">${esc(l)}</p></div></li>`; }).join('')).join('')}</ul>
          <p class="sh-note">Это твои оценки, а не прогноз. Один выбор может по-разному влиять на важное.</p>
          ${v.nudge ? `<p class="gps-nudge">${esc(v.nudge)}</p>` : ''}
          <h3 class="mini-h">Как хочешь поступить?</h3>
          <div class="opts" role="group" aria-label="Мой выбор">${GPS.decisions.map(([d, l]) => `<button class="opt${decision === d ? ' sel' : ''}" type="button" data-d="${d}" aria-pressed="${decision === d}">${esc(l)}</button>`).join('')}</div>
          <div data-after aria-live="polite"></div>
          <p class="sh-note">Если действие связано с вредом себе или другим, это повод поговорить со специалистом.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button><button class="btn btn-ghost btn-wide" type="button" data-help>Где получить помощь</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const after = $('[data-after]', s);
    const show = () => {
      const text = { act: v.away.length ? `Ты выбираешь действие, зная, что оно отдаляет: ${quoted(v.away)}. Это осознанный выбор.` : 'Выбор сверен с тем, что для тебя важно, — это опора.', change: 'Можно сформулировать другое действие и пройти сверку ещё раз.', pause: 'Пауза — тоже выбор. Решать можно, когда станет тише.' }[decision];
      after.innerHTML = decision ? `<p class="sh-lead">${esc(text)}</p>` : '';
    };
    $$('[data-d]', s).forEach(b => b.addEventListener('click', () => {
      decision = b.dataset.d;
      $$('[data-d]', s).forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); }); vib(10); show();
    }));
    show();
    $('[data-done]', s).addEventListener('click', () => done(gpsDone(decision)));
    $('[data-help]', s).addEventListener('click', () => practiceEnv.help());
    $('[data-prev]', s).addEventListener('click', check);
  }
  pickPriorities();
  return () => {};
}
