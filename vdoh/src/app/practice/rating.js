import { $ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { setLabel } from '../core/device.js';
import { sheet } from '../shell/view.js';
import { RES_NOTE } from './done-screen.js';

let nightOwner = null;
export const nightOn = () => { const t = {}; nightOwner = t; sheet.classList.add('night'); return () => { if (nightOwner === t) { nightOwner = null; sheet.classList.remove('night'); } }; };
export const RATED = new Set(['butterfly', 'pmr']);
export const RATE_Q = when => `Насколько сильны ${when} тревога или напряжение?`;
const RES_X0 = 18, RES_STEP = 30.4;
function ratingResult(before, after, what = 'Напряжение') {
  if (before === null || after === null) return null;
  const k = after < before ? 'up' : after === before ? 'same' : 'down';
  const text = {
    up: `Было ${before}, стало ${after}. Разница есть, и она получилась благодаря тебе.`,
    same: `Было ${before}, стало ${after}. ${what} не выросло: иногда удержаться на месте — уже достаточно.`,
    down: `Было ${before}, стало ${after}. Так бывает: когда замедляешься, то, что раньше глушилось, становится слышнее.`
  }[k];
  return { k, delta: k === 'same' ? '0' : (k === 'up' ? '−' : '+') + Math.abs(after - before), title: RES_NOTE[k][0], note: RES_NOTE[k][1], text };
}
export function ratingHTML(lo = 'совсем нет', hi = 'очень сильно') {
  const ticks = Array.from({ length: 11 }, (_, i) => `<circle class="tick" cx="${RES_X0 + i * RES_STEP}" cy="35" r="1.3"/>`).join('');
  return `<div class="rc" data-result aria-live="polite" hidden>
      <div class="rc-top"><span class="rc-title" data-r="title"></span><span class="rc-delta" data-r="delta" aria-hidden="true"></span></div>
      <svg class="rc-sc" viewBox="0 0 340 82" aria-hidden="true" focusable="false">
        <rect class="rail" x="8" y="30" width="324" height="10" rx="5"/>
        <rect class="seg" data-r="seg" x="0" y="30" width="1" height="10"/>
        ${ticks}
        <circle class="ring" data-r="ring" cx="0" cy="35" r="19"/>
        <g class="mv" data-r="b"><circle class="mk-b" cx="0" cy="35" r="10"/></g>
        <g class="mv" data-r="a"><circle class="mk-a" cx="0" cy="35" r="10"/></g>
        <text class="mv" data-r="lb" x="0" y="16"></text>
        <text class="mv lbl-a" data-r="la" x="0" y="16"></text>
        <text x="8" y="76">${esc(lo)}</text><text x="332" y="76" text-anchor="end">${esc(hi)}</text>
      </svg>
      <p class="rc-txt" data-diff data-r="text"></p>
      <p class="rc-note" data-r="note"></p>
    </div>`;
}
export function ratingView(el, what) {
  const r = k => $(`[data-r="${k}"]`, el);
  const px = v => RES_X0 + v * RES_STEP;
  const move = (node, x) => { node.style.transform = `translateX(${x}px)`; };
  const label = (node, v, y, txt) => {
    const edge = v <= 1 ? -1 : v >= 9 ? 1 : 0;
    node.setAttribute('text-anchor', edge < 0 ? 'start' : edge > 0 ? 'end' : 'middle');
    node.setAttribute('y', y);
    node.textContent = txt;
    move(node, px(v) + edge * 10);
  };
  let last = '';
  return {
    set(before, after, animate) {
      const res = ratingResult(before, after, what);
      if (!res) { el.hidden = true; last = ''; return; }
      const was = el.hidden, same = res.k === 'same', near = Math.abs(after - before) < 2;
      el.hidden = false;
      el.dataset.k = res.k;
      r('delta').textContent = res.delta;
      r('title').textContent = res.title;
      r('note').textContent = res.note;
      if (animate && !was) setLabel(r('text'), res.text); else r('text').textContent = res.text;
      move(r('b'), px(before)); move(r('a'), px(after)); move(r('ring'), px(after));
      r('b').firstChild.setAttribute('r', same ? 11 : 10);
      r('a').firstChild.setAttribute('r', same ? 6 : 10);
      r('seg').style.transform = `translateX(${px(Math.min(before, after))}px) scaleX(${Math.abs(after - before) * RES_STEP})`;
      if (same) { label(r('lb'), after, 12, `до и после · ${after}`); r('la').textContent = ''; }
      else { label(r('lb'), before, 16, `до · ${before}`); label(r('la'), after, near ? 62 : 16, `после · ${after}`); }
      if (animate && (was || res.k !== last)) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
      last = res.k;
    }
  };
}
