import { DO, GLYPH } from './data/catalog.js';
import { exCount, exMinutes } from './data/steps.js';
import { EXERCISE_SETS } from './data/exercises.js';

export const StartScreen = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, f) => { const a = n % 10, b = n % 100; return f[(b > 10 && b < 20) ? 2 : a === 1 ? 0 : (a >= 2 && a <= 4) ? 1 : 2]; };
  const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const duration = p => p.durationLabel || (p.durationSeconds ? `${fmtTime(p.durationSeconds)} движения` : `${p.min} ${plural(p.min, ['минута', 'минуты', 'минут'])}`);
  const modeNote = k => `${exMinutes(k)} мин. · ${exCount(EXERCISE_SETS[k].length)}`;
  const kindName = p => (DO.find(d => d[0] === p.kind) || [])[1] || '';

  const banner = (kind, glyph, title, lead, extra) => `<div class="cover cover-hero"><div class="cover-top"><span class="cover-kind">${esc(kind)}</span><svg class="glyph" viewBox="0 0 56 56" aria-hidden="true">${glyph}</svg></div>
            <h1 class="sh-h">${esc(title)}</h1>
            <p class="sh-lead">${esc(lead)}</p>
            ${extra}
          </div>`;

  const hero = p => banner(kindName(p), GLYPH[p.id] || GLYPH.exhale, p.title, p.desc, `<div class="p-facts"><span class="tag">${esc(duration(p))}</span>${p.quiet ? '' : '<span class="tag">лучше без свидетелей</span>'}</div>`);

  const settings = p => {
    if (!p.modes && !p.ex) return '';
    const mode = Object.keys(p.modes || {})[0];
    const modes = p.modes ? `<fieldset><legend>Режим</legend>
              <div class="charge-choices" role="group" aria-label="Режим">${Object.entries(p.modes).map(([k, m]) => `<button type="button" data-mode="${k}" data-note="${esc(modeNote(k))}" aria-pressed="${k === mode}" disabled>${esc(m.t)}</button>`).join('')}</div>
              <p class="charge-settings-note" data-mode-note>${esc(modeNote(mode))}</p>
            </fieldset>` : '';
    const sounds = p.ex ? `<fieldset><legend>Звук</legend>
              <div class="charge-choices" role="group" aria-label="Звук"><button type="button" data-ex-sound="1" aria-pressed="true" disabled>Со звуком</button><button type="button" data-ex-sound="0" aria-pressed="false" disabled>Без звука</button></div>
              <p class="charge-settings-note">Сигнал при смене стороны и в начале упражнения.</p>
            </fieldset>` : '';
    return `<div class="charge-settings" data-static-settings>${modes}${sounds}</div>`;
  };

  const go = (p, o) => `<div class="cover-go practice-start">
              <a class="btn btn-primary btn-wide" href="${esc(o.href)}" data-launch>${esc(p.startLabel || 'Начать практику')}</a>
              <button class="icon-btn" type="button" data-static-fav aria-pressed="false" aria-label="Добавить в избранное" disabled>${o.heart}</button>
              <button class="icon-btn" type="button" data-static-share aria-label="Поделиться практикой" disabled>${o.share}</button>
            </div>`;

  const how = p => `<div class="acc">
              <details class="why how-details"><summary>Как делать</summary><ul class="howto">${p.how.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
              ${p.why ? `<details class="why"><summary>Как и почему это работает</summary><p>${esc(p.why)}</p></details>` : ''}
            </div>`;

  const hide = o => `<div class="foot-box"><p class="sh-note" role="status" data-static-status hidden></p>
            <div class="foot-row"><a class="link-btn foot-back" href="/praktiki/" data-site-back>${o.prev}Назад</a><button class="link-btn" type="button" data-static-hide disabled>Не предлагать эту практику</button></div></div>`;

  const card = (p, o) => `${settings(p)}${go(p, o)}${how(p)}${o.after || ''}${hide(o)}`;

  return { hero, banner, card, duration, modeNote };
})();
