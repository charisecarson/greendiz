import { $, $$ } from '../core/dom.js';
import { HEAD_ICON } from '../core/icons.js';
import { screen } from '../shell/view.js';
import { bindSlider, sliderHTML } from './controls.js';
import { nightOn, RATE_Q } from './rating.js';
import { SHUF_MIN, SHUF_PACE, SHUF_SND, shufCfg, shufSet } from './config.js';
import { SHUFFLE_THEMES } from '../../data/shelves.js';
import { AudioKit } from '../../audio.js';

export function rateBeforeScreen(host, rating, begin) {
  const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>${RATE_Q('сейчас')}</h2>
          <p class="sh-lead">Если отметишь, после практики покажу разницу. Можно начать и без оценки, она нигде не сохраняется.</p>
          ${sliderHTML(RATE_Q('сейчас'), rating.before)}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-begin>Начать</button>
          </div>`);
  bindSlider(s, v => { rating.before = v; });
  $('[data-begin]', s).addEventListener('click', () => { begin(); });
}

export function shufSetupScreen(host, setRun, begin) {
  let c = shufCfg(), prev = null;
  const stopPrev = () => { if (prev) { const a = prev; prev = null; a.stop(); } };
  const playPrev = () => { stopPrev(); if (c.snd !== 'off' && AudioKit.ensure()) prev = AudioKit[c.snd](c.vol); };
  const fieldset = (key, legend, list, cols) => `<fieldset><legend>${legend}</legend><div class="charge-choices shuf-cols-${cols}">${list.map(([v, n]) => `<button type="button" data-shuf="${key}" data-v="${v}" aria-pressed="${String(c[key]) === String(v)}">${n}</button>`).join('')}</div></fieldset>`;
  const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Настрой практику</h2>
          <p class="sh-lead">Выбор запомнится на этом устройстве.</p>
          <div class="shuf-settings">
            ${fieldset('min', 'Длительность', SHUF_MIN.map(m => [m, `${m} мин`]), 3)}
            ${fieldset('pace', 'Темп', SHUF_PACE, 3)}
            ${fieldset('theme', 'Слова', SHUFFLE_THEMES, 2)}
            ${fieldset('snd', 'Звук', SHUF_SND, 3)}
            <div class="shuf-vol" data-vol-box${c.snd === 'off' ? ' hidden' : ''}>
              <label class="pop-label cocoon-label" for="shufVol"><span>Громкость</span><b data-vol-out>${Math.round(c.vol * 100)}%</b></label>
              <input class="cocoon-vol" id="shufVol" type="range" min="5" max="100" step="5" value="${Math.round(c.vol * 100)}" aria-valuetext="${Math.round(c.vol * 100)}%">
            </div>
          </div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-begin>Начать</button></div>`);
  const hide = () => { if (document.hidden) stopPrev(); };
  document.addEventListener('visibilitychange', hide);
  setRun(() => { document.removeEventListener('visibilitychange', hide); stopPrev(); });
  const volEl = $('#shufVol', s), volOut = $('[data-vol-out]', s), volBox = $('[data-vol-box]', s);
  $$('[data-shuf]', s).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.shuf;
    shufSet({ [k]: k === 'min' || k === 'pace' ? +b.dataset.v : b.dataset.v, vol: c.vol });
    c = shufCfg();
    $$(`[data-shuf="${k}"]`, s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    if (k === 'snd') { volBox.hidden = c.snd === 'off'; playPrev(); }
  }));
  volEl.addEventListener('input', () => {
    const v = Math.round(+volEl.value) / 100;
    c.vol = v;
    volOut.textContent = `${Math.round(v * 100)}%`;
    volEl.setAttribute('aria-valuetext', volOut.textContent);
    if (prev) prev.setVolume(v);
  });
  volEl.addEventListener('change', () => shufSet({ vol: c.vol }));
  $('[data-begin]', s).addEventListener('click', () => { shufSet({ vol: c.vol }); stopPrev(); begin(); });
}

export function shufDoneScreen(host, { fav, extend, other, addFav, close }) {
  nightOn();
  const s = screen(host, `
          <div class="cover-card shuf-end">
            <div class="shuf-cat" aria-hidden="true">${HEAD_ICON.cat.replace('class="bp-ch bp-cat"', 'class="bp-ch bp-cat sleepy"')}</div>
            <h2 class="sh-h" data-focus>Спокойной ночи</h2>
            <p class="sh-lead">Если ещё не спишь — это нормально. Можно просто полежать с закрытыми глазами.</p>
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-extend>Ещё 5 минут</button></div>
            <p class="shuf-tip">Если не спится уже давно, можно ненадолго встать: посидеть при тусклом свете, выпить воды и вернуться, когда придёт сонливость.</p>
            <h3 class="shuf-more-h">Другое перед сном</h3>
            <div class="shuf-more"><button class="btn btn-ghost" type="button" data-other="heavy">Тяжесть и тепло</button><button class="btn btn-ghost" type="button" data-other="cocoon">Звуковой кокон</button></div>
            <div class="shuf-links"><button class="link-btn" type="button" data-fav>${fav ? 'Уже в избранном' : 'В избранное'}</button><button class="link-btn" type="button" data-close>Закрыть</button></div>
          </div>`);
  $('[data-extend]', s).addEventListener('click', extend);
  $$('[data-other]', s).forEach(b => b.addEventListener('click', () => other(b.dataset.other)));
  const fb = $('[data-fav]', s);
  fb.addEventListener('click', () => addFav(fb));
  if (fav) fb.disabled = true;
  $('[data-close]', s).addEventListener('click', close);
  return s;
}
