import { $, $$, root } from './dom.js';
import { dropLayer, pushLayer } from './history.js';
import { goTests } from '../home/picker.js';

const header = $('.top');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

export const menu = $('#menu'), burger = $('#burger');
menu.inert = true;
function setMenu(open, fromHistory) {
  if (open === menu.classList.contains('open')) return;
  if (open) pushLayer('menu', () => setMenu(false, true));
  else if (!fromHistory) dropLayer('menu');
  menu.classList.toggle('open', open);
  menu.inert = !open;
  menu.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('menu-open', open);
  root.classList.toggle('lock', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
function closeMenuThen(fn) {
  if (!menu.classList.contains('open')) { fn(); return; }
  menu.classList.remove('open'); menu.inert = true;
  menu.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open'); root.classList.remove('lock');
  burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Открыть меню');
  dropLayer('menu', fn);
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$$('a[href^="#"]', menu).forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const id = a.getAttribute('href').slice(1);
  const go = () => id === 'tests' ? goTests() : scrollToId(id);
  closeMenuThen(go);
}));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

export const openHelpMore = () => { const d = document.getElementById('helpMore'); if (d) d.open = true; };
export function scrollToId(id, focusSel) {
  if (id === 'help') openHelpMore();
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const f = focusSel ? $(focusSel) : null;
  if (f) { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); setTimeout(() => f.focus({ preventScroll: true }), 600); }
}
$$('main a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href').slice(1);
  if (!document.getElementById(id)) return;
  e.preventDefault(); scrollToId(id);
}));
