import { $ } from '../core/dom.js';
import { BreathPlayer } from '../breath/player.js';

(() => {
  const a = $('.author'); if (!a || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { a.classList.remove('waving'); void a.offsetWidth; a.classList.add('waving'); }
  }), { threshold: .6 }).observe(a);
})();

export const heroPlayer = BreathPlayer($('#heroPlayer'), { pattern: 'long', hero: true });
