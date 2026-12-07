import { $, $$, root } from './dom.js';
import { esc } from './format.js';

export const pop = $('#pop'), popScrim = $('#popScrim');
export const popLayer = { push() {}, drop(then) { if (then) then(); } };
let popOnClose = null, popHideTimer = null;
export const CLOSE_ICO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export function openPop(title, html, bind, onClose, full = false) {
  clearTimeout(popHideTimer);
  const was = !pop.hidden && pop.classList.contains('open');
  pop.innerHTML = `<div class="pop-grip" aria-hidden="true"></div><div class="pop-head"><h2 id="popTitle">${esc(title)}</h2>
      <button class="icon-btn sm" type="button" data-pop-close aria-label="Закрыть">${CLOSE_ICO}</button></div>${html}`;
  popOnClose = onClose || null;
  pop.classList.toggle('full', !!full);
  pop.classList.remove('picker');
  if (!was) {
    popLayer.push(() => closePop(true));
    pop.hidden = false; popScrim.hidden = false;
    root.classList.add('lock');
    requestAnimationFrame(() => requestAnimationFrame(() => { pop.classList.add('open'); popScrim.classList.add('open'); }));
  }
  $('[data-pop-close]', pop).addEventListener('click', () => closePop());
  if (bind) bind(pop);
  setTimeout(() => { const f = $('[data-pop-close]', pop); if (f) f.focus({ preventScroll: true }); }, 60);
}
export function swipeDownClose(el) {
  el.style.transition = ''; el.style.transform = '';
  if (el._swipeBound) return;
  el._swipeBound = true;
  const opt = {};
  let y0 = 0, dy = 0, drag = false, t0 = 0;
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; drag = false; t0 = Date.now(); }, { ...opt, passive: true });
  el.addEventListener('touchmove', e => {
    const d = e.touches[0].clientY - y0;
    if (!drag && !(d > 0 && el.scrollTop <= 0)) return;
    drag = true; dy = Math.max(0, d);
    e.preventDefault();
    el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`;
  }, { ...opt, passive: false });
  const end = () => {
    if (!drag) return;
    drag = false;
    const fast = dy / Math.max(1, Date.now() - t0) > 0.5;
    if (dy > 90 || (fast && dy > 30)) {
      el.style.transition = 'transform .25s ease-out'; el.style.transform = 'translateY(105%)';
      closePop();
      setTimeout(() => { if (!el.classList.contains('open')) { el.style.transition = ''; el.style.transform = ''; } }, 520);
    } else { el.style.transition = 'transform .25s ease-out'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 260); }
  };
  el.addEventListener('touchend', end, opt);
  el.addEventListener('touchcancel', end, opt);
}
export function closePop(fromHistory, then) {
  if (pop.hidden) { if (then) then(); return; }
  if (fromHistory !== true) popLayer.drop(then);
  pop.classList.remove('open'); popScrim.classList.remove('open');
  if (!document.body.classList.contains('menu-open')) root.classList.remove('lock');
  const f = popOnClose; popOnClose = null; if (f) f();
  popHideTimer = setTimeout(() => { pop.hidden = true; popScrim.hidden = true; pop.innerHTML = ''; }, 460);
  if (fromHistory === true && then) then();
}
popScrim.addEventListener('click', () => closePop());

let confirmOpen = null;
export function askConfirm(text, ok, safe = false) {
  if (confirmOpen) return Promise.resolve(false);
  return new Promise(resolve => {
    const focus = document.activeElement, box = document.createElement('div');
    box.className = 'confirm';
    box.innerHTML = `<section role="alertdialog" aria-modal="true" aria-labelledby="confirmText"><p id="confirmText"${text.length > 60 ? ' class="long"' : ''}>${esc(text)}</p><button class="btn ${safe ? 'btn-primary' : 'btn-ink'} btn-wide" type="button" data-confirm-ok>${esc(ok)}</button><button class="btn btn-ghost btn-wide" type="button" data-confirm-no>Отмена</button></section>`;
    const surfaces = [...document.body.children].filter(x => x.tagName !== 'SCRIPT'), before = surfaces.map(x => x.inert);
    document.body.appendChild(box); surfaces.forEach(x => x.inert = true);
    const close = yes => {
      box.remove(); surfaces.forEach((x, i) => x.inert = before[i]); confirmOpen = null;
      document.removeEventListener('keydown', key, true); removeEventListener('popstate', back);
      if (focus && focus.isConnected !== false) focus.focus?.({ preventScroll: true });
      resolve(yes);
    };
    const back = () => close(false);
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(false); }
      else if (e.key === 'Tab') { const b = $$('button', box); e.preventDefault(); (document.activeElement === b[0] ? b[1] : b[0]).focus(); }
    };
    document.addEventListener('keydown', key, true); addEventListener('popstate', back);
    confirmOpen = box;
    $('[data-confirm-ok]', box).addEventListener('click', () => close(true));
    $('[data-confirm-no]', box).addEventListener('click', () => close(false));
    $('[data-confirm-no]', box).focus();
  });
}
addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden && pop.classList.contains('open')) { e.stopPropagation(); closePop(); } }, true);
