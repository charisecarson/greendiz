import { $, $$, tapFocus } from '../core/dom.js';
import { esc } from '../core/format.js';
import { Snd } from '../core/device.js';
import { shell } from '../shell/state.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { practiceEnv } from '../practice/env.js';
import { AudioKit } from '../../audio.js';

export function compass(p, host, done) {
  let situation = '', timer = null;
  const Q = [
    { q: 'О чём это чувство?', a: [['О конкретном поступке — или о том, что не сделано', 1], ['Скорее о том, какой я вообще', 'shame']] },
    { q: 'Был ли тогда реальный выбор — с теми знаниями и силами, что были?', a: [['Да, выбор был', 2], ['Нет, выбора почти не было', 'other']] },
    { q: 'Чья это в основном ответственность?', a: [['Моя', 3], ['Общая', 3], ['Скорее чужая', 'other']] },
    { q: 'Можно ли сейчас что-то сделать: извиниться, исправить, возместить?', a: [['Да', 'fix'], ['Отчасти', 'fix'], ['Нет, уже нельзя', 'past']] }
  ];
  const T = {
    fix: { a: 0, title: 'Можно исправить', text: 'Похоже, эта вина по делу: она указывает на поступок, за который ты отвечаешь, и что-то ещё можно сделать. Это хорошая новость — значит, есть выход.', task: 'Какой один шаг можно сделать?', opts: ['Извиниться', 'Исправить то, что можно', 'Спросить, чем помочь'], ph: 'Мой шаг…' },
    other: { a: 90, title: 'Чужая ноша', text: 'Похоже, ты несёшь то, что не полностью зависело от тебя. Брать на себя чужую ответственность — частая ловушка у заботливых людей.', task: 'Допиши фразу — так ноша возвращается на своё место:', ph: 'Это не только моя ответственность, потому что…' },
    shame: { a: 180, title: 'Стыд за себя', text: 'Похоже, дело не в конкретном поступке, а в ощущении «со мной что-то не так». Это уже не вина, а стыд. Исправить его поступком нельзя — ему нужна поддержка, а не наказание.' },
    past: { a: 270, title: 'Уже не изменить', text: 'Похоже, ответственность правда была, но исправить уже ничего нельзя. Так бывает. Вина может стать опытом, а не бесконечным наказанием.', task: 'Что ты возьмёшь с собой на будущее?', ph: 'В следующий раз я…' }
  };
  const start = () => {
    practiceCheckpoint('compass:start', () => start());
    clearTimeout(timer);
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что случилось?</h2>
          <p class="sh-lead">Опиши ситуацию парой слов. Это необязательно — можно просто держать её в голове.</p>
          <label class="sr-only" for="guiltField">Ситуация</label>
          <textarea class="field" id="guiltField" rows="3"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>К вопросам</button></div>`);
    const f = $('#guiltField', s); f.value = situation;
    $('[data-next]', s).addEventListener('click', () => { situation = f.value.trim(); ask(0, []); });
  };
  const ask = (k, path) => {
    clearTimeout(timer);
    setProgress((k + 1) / (Q.length + 1));
    const it = Q[k];
    practiceCheckpoint('compass:ask' + ':' + k, () => ask(k, path));
    const s = screen(host, `
          <p class="q-period"><span>Вопрос ${k + 1}</span></p>
          <h2 class="q-text" style="min-height:0" data-focus>${esc(it.q)}</h2>
          <div class="opts opts-quiz">${it.a.map((o, j) => `<button class="opt" type="button" data-a="${j}"><span class="opt-key" aria-hidden="true">${j + 1}</span>${esc(o[0])}</button>`).join('')}</div>
          <div class="q-nav"><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    $$('[data-a]', s).forEach(b => b.addEventListener('click', () => {
      b.classList.add('sel');
      const go = it.a[+b.dataset.a][1];
      clearTimeout(timer);
      timer = setTimeout(() => (typeof go === 'number' ? ask(go, [...path, k]) : result(go, k, path)), 260);
    }));
    $('[data-prev]', s).addEventListener('click', () => (path.length ? ask(path[path.length - 1], path.slice(0, -1)) : start()));
  };
  const result = (key, k, path) => {
    practiceCheckpoint('compass:result' + ':' + key, () => result(key, k, path));
    setProgress(1);
    const r = T[key];
    const s = screen(host, `
          <div class="compass" aria-hidden="true">
            <svg viewBox="-30 0 260 200">
              <circle cx="100" cy="100" r="78" class="c-ring"/>
              <circle cx="100" cy="100" r="60" class="c-ring c-ring-in"/>
              ${[0, 90, 180, 270].map(d => `<path class="c-tick${d === r.a ? ' on' : ''}" d="M100 18v10" transform="rotate(${d} 100 100)"/>`).join('')}
              <text x="100" y="12" class="c-lab${r.a === 0 ? ' on' : ''}">исправить</text>
              <text x="188" y="104" class="c-lab start${r.a === 90 ? ' on' : ''}">чужое</text>
              <text x="100" y="198" class="c-lab${r.a === 180 ? ' on' : ''}">стыд</text>
              <text x="12" y="104" class="c-lab end${r.a === 270 ? ' on' : ''}">прошлое</text>
              <g class="c-needle" style="--a:${r.a}deg"><path d="M100 36l9 64-9 64-9-64z"/><path class="c-north" d="M100 36l9 64h-18z"/></g>
              <circle cx="100" cy="100" r="5" class="c-pin"/>
            </svg>
          </div>
          <h2 class="sh-h" data-focus>${esc(r.title)}</h2>
          ${situation ? `<p class="sit-line">${esc(situation)}</p>` : ''}
          <p class="sh-lead">${esc(r.text)}</p>
          ${r.task ? `<h3 class="mini-h">${esc(r.task)}</h3>
            ${r.opts ? `<div class="hint-chips">${r.opts.map((o, i) => `<button class="hint-chip" type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div>` : ''}
            <label class="sr-only" for="stepField">${esc(r.task)}</label>
            <textarea class="field" id="stepField" rows="3" placeholder="${esc(r.ph)}"></textarea>
            <p class="privacy">Текст остаётся только на этом устройстве.</p>` : ''}
          <div class="sh-actions">
            ${key === 'shame' ? '<button class="btn btn-primary btn-wide" type="button" data-voice>Перейти к «Голосу поддержки»</button>' : ''}
            <button class="btn ${key === 'shame' ? 'btn-ghost' : 'btn-primary'} btn-wide" type="button" data-done>Готово</button>
            <button class="link-btn" type="button" data-again>Пройти заново</button>
          </div>`);
    shell.stepBack = () => ask(k, path);
    requestAnimationFrame(() => requestAnimationFrame(() => $('.compass', s).classList.add('set')));
    if (Snd.on) AudioKit.chime(440, { delay: .9, gain: .07 });
    const f = $('#stepField', s);
    if (f && r.ph.endsWith('…') && !r.opts) { f.value = r.ph.slice(0, -1) + ' '; f.placeholder = ''; }
    $$('[data-o]', s).forEach(b => b.addEventListener('click', () => { f.value = r.opts[+b.dataset.o]; tapFocus(f); }));
    const v = $('[data-voice]', s);
    if (v) v.addEventListener('click', () => practiceEnv.open('voice'));
    $('[data-done]', s).addEventListener('click', done);
    $('[data-again]', s).addEventListener('click', () => ask(0, []));
  };
  start();
  return () => clearTimeout(timer);
}
