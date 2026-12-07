import { $ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { ICON } from '../core/icons.js';

export function pauseToggle(btn, paused) {
  btn.innerHTML = paused ? ICON.play : ICON.pause;
  btn.setAttribute('aria-label', paused ? 'Продолжить' : 'Пауза');
}

export function forkHTML(on) {
  const all = on === 'all', cls = k => all || on === k ? ' class="on"' : '';
  const branch = (k, d, x, name) => `<path${cls(k)} d="${d}"/><circle${cls(k)} cx="${x}" cy="30" r="${all || on === k ? 7 : 5}"/><text${cls(k)} x="${x}" y="14" text-anchor="middle">${name}</text>`;
  return `<svg class="fork" viewBox="0 0 240 110" aria-hidden="true" focusable="false"><path${on === 'base' ? ' class="on"' : ''} d="M120 104V74"/>${branch('worst', 'M120 74Q120 44 34 30', 34, 'худший')}${branch('real', 'M120 74V30', 120, 'средний')}${branch('best', 'M120 74Q120 44 206 30', 206, 'лучший')}</svg>`;
}
export function sliderHTML(label, val, lo = 'совсем нет', hi = 'очень сильно') {
  const set = val !== null && val !== undefined;
  return `<div class="sl${set ? '' : ' unset'}" style="--p:${set ? val / 10 : .5}" data-sl>
      <div class="sl-val" aria-hidden="true"><span class="sl-num">${set ? val : '—'}</span><span class="sl-of">/10</span><span class="sl-hint"${set ? ' hidden' : ''}>Выбери от 0 до 10</span></div>
      <div class="sl-box"><div class="sl-rail"></div><div class="sl-fill"></div><div class="sl-ticks" aria-hidden="true">${'<i></i>'.repeat(11)}</div>
        <input class="sl-in" type="range" min="0" max="10" step="1" value="${set ? val : 5}" aria-label="${esc(label)}" aria-valuetext="${set ? `${val} из 10` : 'не выбрано'}"></div>
      <div class="s10-legend" aria-hidden="true"><span>${esc(lo)}</span><span>${esc(hi)}</span></div>
    </div>`;
}
export function bindSlider(root, cb) {
  const box = $('[data-sl]', root), input = $('.sl-in', box);
  const commit = () => {
    const v = Math.min(10, Math.max(0, Math.round(+input.value) || 0));
    box.classList.remove('unset');
    box.style.setProperty('--p', String(v / 10));
    $('.sl-num', box).textContent = v;
    $('.sl-hint', box).hidden = true;
    input.setAttribute('aria-valuetext', `${v} из 10`);
    cb(v);
  };
  const grab = () => {
    const a = document.activeElement;
    if (a && a !== input && a.matches?.('textarea, input')) a.blur();
    if (document.activeElement !== input) input.focus({ preventScroll: true });
  };
  input.addEventListener('pointerdown', e => {
    grab();
    if (!box.classList.contains('unset') || e.button > 0) return;
    const r = input.getBoundingClientRect(), t = 30;
    if (r.width <= t) return;
    input.value = String(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left - t / 2) / (r.width - t))) * 10));
    commit();
  });
  input.addEventListener('input', () => { grab(); commit(); });
  input.addEventListener('pointerup', () => { if (box.classList.contains('unset')) commit(); });
}
