import { $, $$ } from '../core/dom.js';
import { esc } from '../core/format.js';

const FELT = new Set(['exhale', 'box', 'sigh', 'ground', 'ret']);
const FELT_OPTS = [['up', 'Легче'], ['same', 'Так же'], ['down', 'Тяжелее']];
export const RES_NOTE = {
  up: ['Стало легче', 'Запомни, что именно помогло: к этому можно вернуться в другой раз.'],
  same: ['Без перемен', 'Не каждая практика действует сразу. Можно повторить или выбрать другую — телу иногда нужно больше времени.'],
  down: ['Стало заметнее', 'Это не провал и не «сделано неправильно». Можно выбрать более мягкую практику или просто побыть с этим минуту.']
};
export function doneHTML(p, o = {}) {
  return `
          ${o.cover ? `<div class="cover${p.ex ? ' warm-finish' : ' cover-done'}" aria-hidden="true">${o.cover}</div>` : ''}
          <div class="cover-card${p.nightSteps ? ' shuf-end' : ''}">
            ${o.top || ''}
            <h2 class="sh-h" data-focus>${esc(p.doneTitle || 'Готово')}</h2>
            <p class="sh-lead">${esc(o.lead || p.outro || 'Заметь, что изменилось — в теле, в дыхании, в мыслях. Даже небольшая разница считается.')}</p>
            ${o.extra || ''}
            ${FELT.has(p.id) ? `<div class="felt" data-felt-box>
              <h3 class="mini-h">Как сейчас, по сравнению с началом?</h3>
              <div class="opts" role="group" aria-label="Как сейчас, по сравнению с началом">${FELT_OPTS.map(([k, t]) => `<button class="opt" type="button" data-felt="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
              <p class="felt-note" data-felt-note aria-live="polite"></p>
            </div>` : ''}
            ${o.rating || ''}
            <div class="sh-actions">
              ${o.back || ''}
              ${o.extend ? '<button class="btn btn-primary btn-wide" type="button" data-extend>Ещё две минуты</button>' : ''}
              ${o.home ? '<button class="btn btn-primary btn-wide" type="button" data-home>На главную</button>' : ''}
              <div class="done-pair">
                <button class="btn btn-ghost" type="button" data-again>Повторить</button>
                <button class="btn btn-ghost" type="button" data-fav>${o.fav ? 'Уже в избранном' : 'В избранное'}</button>
              </div>
            </div>
          </div>`;
}
export function bindFelt(s) {
  $$('[data-felt]', s).forEach(b => b.addEventListener('click', () => {
    $$('[data-felt]', s).forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    $('[data-felt-note]', s).textContent = RES_NOTE[b.dataset.felt][1];
  }));
}
export const doneCover = (title, glyph) => `<span class="cover-name">${esc(title)}</span><span class="cover-kind">готово</span>${glyph}`;
