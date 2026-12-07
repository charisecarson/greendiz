import { $, $$ } from '../core/dom.js';
import { esc, fmtTime } from '../core/format.js';
import { openPop } from '../core/popup.js';
import { canVibrate, Settings, vib } from '../core/device.js';
import { breathSeconds } from './player.js';
import { BREATH, BREATH_GOALS } from '../../data/breath.js';

const SND_ICON = {
  birds: ['Птицы', '<path d="M2 15c2.8-6 7-6 10-2 3-4 7.2-4 10 2"/>'],
  relax: ['Релакс', '<path d="M2 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>'],
  rain: ['Дождь', '<path d="M8 4c-2 4-3.4 6-3.4 7.6a3.4 3.4 0 0 0 6.8 0C11.4 10 10 8 8 4zM16.5 10.5c-1.8 3.4-3 5.2-3 6.6a3 3 0 0 0 6 0c0-1.4-1.2-3.2-3-6.6z"/>'],
  forest: ['Лес', '<path d="M8 3l-5 9h3l-3 6h10l-3-6h3zM8 18v3M18 8l-3 6h2l-2 4h6l-2-4h2zM18 18v3"/>'],
  breath: ['Дыхание', '<path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3M3 19h6"/>']
};
export function openBreathSettings(rhythm) {
  const VIZ = {
    circle: ['Круг', '<circle cx="12" cy="12" r="9" stroke-dasharray="1.6 2.6"/><circle cx="12" cy="12" r="5" fill="currentColor"/>'],
    dandelion: ['Одуванчик', '<path d="M11.7 9.4Q11.9 7.2 11.3 5.1"/><circle cx="11.1" cy="3.8" r="1.00" fill="currentColor" stroke="none"/><path d="M13.2 9.7Q13.6 8.4 14.4 7.4"/><circle cx="15.0" cy="6.4" r="0.85" fill="currentColor" stroke="none"/><path d="M14.3 10.7Q16.4 10.2 17.9 8.7"/><circle cx="19.1" cy="8.1" r="1.00" fill="currentColor" stroke="none"/><path d="M14.6 12.2Q15.8 11.9 17.0 12.4"/><circle cx="18.1" cy="12.5" r="0.85" fill="currentColor" stroke="none"/><path d="M14.0 13.6Q15.4 15.3 17.4 16.3"/><circle cx="18.4" cy="17.2" r="1.00" fill="currentColor" stroke="none"/><path d="M12.8 14.5Q13.6 15.6 13.7 16.9"/><circle cx="14.1" cy="18.0" r="0.85" fill="currentColor" stroke="none"/><path d="M11.4 14.5Q10.5 16.5 10.5 18.6"/><circle cx="10.2" cy="19.9" r="1.00" fill="currentColor" stroke="none"/><path d="M10.1 13.8Q9.5 14.9 8.3 15.4"/><circle cx="7.5" cy="16.2" r="0.85" fill="currentColor" stroke="none"/><path d="M9.4 12.5Q7.3 12.4 5.2 13.2"/><circle cx="3.9" cy="13.4" r="1.00" fill="currentColor" stroke="none"/><path d="M9.6 11.0Q8.3 10.8 7.2 10.0"/><circle cx="6.2" cy="9.5" r="0.85" fill="currentColor" stroke="none"/><path d="M10.5 9.8Q9.8 7.8 8.2 6.4"/><circle cx="7.5" cy="5.3" r="1.00" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/>'],
    spiral: ['Спираль', '<path d="M12.1 11.8 L12.2 11.7 L12.4 11.7 L12.5 11.7 L12.7 11.8 L12.9 11.9 L13.0 12.1 L13.1 12.4 L13.1 12.7 L13.0 13.0 L12.8 13.3 L12.5 13.6 L12.2 13.8 L11.8 13.9 L11.4 13.9 L10.9 13.9 L10.4 13.7 L10.0 13.4 L9.6 12.9 L9.4 12.4 L9.2 11.8 L9.2 11.2 L9.3 10.5 L9.6 9.9 L10.0 9.3 L10.6 8.9 L11.3 8.5 L12.1 8.3 L12.9 8.3 L13.7 8.5 L14.6 8.8 L15.3 9.4 L15.9 10.1 L16.3 11.0 L16.6 11.9 L16.6 12.9 L16.4 14.0 L16.0 15.0 L15.3 15.9 L14.5 16.6 L13.5 17.2 L12.3 17.5 L11.1 17.5 L9.9 17.3 L8.7 16.9 L7.6 16.1 L6.7 15.1 L6.1 14.0 L5.6 12.6 L5.5 11.2 L5.7 9.8 L6.3 8.4 L7.1 7.2 L8.2 6.1 L9.5 5.3 L11.0 4.8 L12.6 4.6 L14.2 4.8 L15.8 5.3 L17.2 6.2 L18.5 7.4 L19.4 8.9 L20.0 10.5 L20.3 12.3 L20.2 14.2 L19.6 15.9 L18.7 17.6 L17.4 19.0 L15.8 20.1 L14.0 20.9 L12.0 21.2"/>'],
    bubble: ['Пузырь', '<circle cx="12" cy="12" r="9"/><path d="M7.5 11a4.7 4.7 0 0 1 3.3-3.8"/>'],
    rings: ['Кольца', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'],
    water: ['Вода', '<circle cx="12" cy="12" r="9"/><path d="M5 13.2c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 5 0"/>'],
    rosette: ['Розетка', '<circle cx="16.5" cy="12" r="4.5"/><circle cx="14.250" cy="15.9" r="4.5"/><circle cx="9.750" cy="15.9" r="4.5"/><circle cx="7.5" cy="12" r="4.5"/><circle cx="9.750" cy="8.1" r="4.5"/><circle cx="14.250" cy="8.1" r="4.5"/>'],
    particles: ['Частицы', '<circle cx="13.8" cy="12.0" r="0.7" fill="currentColor" stroke="none"/><circle cx="9.8" cy="14.1" r="0.9" fill="currentColor" stroke="none"/><circle cx="12.3" cy="8.1" r="1.0" fill="currentColor" stroke="none"/><circle cx="14.8" cy="15.7" r="1.0" fill="currentColor" stroke="none"/><circle cx="6.8" cy="11.1" r="1.1" fill="currentColor" stroke="none"/><circle cx="16.9" cy="8.9" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.4" cy="18.1" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.9" cy="6.0" r="1.2" fill="currentColor" stroke="none"/><circle cx="18.8" cy="14.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.9" cy="14.9" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.4" cy="4.7" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.5" cy="20.0" r="1.4" fill="currentColor" stroke="none"/><circle cx="4.4" cy="7.6" r="1.4" fill="currentColor" stroke="none"/><circle cx="20.9" cy="10.0" r="1.5" fill="currentColor" stroke="none"/>'],
    wave: ['Волна', '<path d="M2 17c3 0 4-10 7-10s4 10 7 10 3-5 6-5"/>'],
    lungs: ['Лёгкие', '<path d="M11 6C8 5 4 9 4 15c0 4 2 5 4 5 2-1 3-2 3-5zM13 6c3-1 7 3 7 9 0 4-2 5-4 5-2-1-3-2-3-5z"/><path d="M12 2v7"/>']
  };
  openPop('Настройки дыхания', `
      ${rhythm.set ? `<div class="pop-block"><span class="pop-label">Что нужно сейчас</span><div class="rhythms">${BREATH_GOALS.map(([k, n]) =>
      `<button class="rhythm" type="button" data-r="${k}" aria-pressed="${k === rhythm.key}"><b>${esc(n)}</b><span>${BREATH[k].count.replaceAll('-', '–')}<em class="rh-time"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${fmtTime(breathSeconds(k))}</em></span></button>`).join('')}</div>
        <p class="pop-note">Дыши мягко, без усилия. От задержек и глубокого вдоха может закружиться голова. При болезнях сердца или лёгких, во время беременности лучше «Успокоиться».</p></div>` : ''}
      <div class="pop-block"><span class="pop-label">Как показывать</span><div class="vizes snds vz">${Object.entries(VIZ).map(([k, [n, ic]]) =>
      `<button class="viz" type="button" data-z="${k}" aria-pressed="${k === Settings.viz}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</button>`).join('')}</div></div>
      <div class="pop-block"><span class="pop-label">Звук</span><div class="vizes snds">${Object.entries(SND_ICON).map(([k, [n, ic]]) =>
      `<button class="viz" type="button" data-s="${k}" aria-pressed="${k === Settings.snd}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</button>`).join('')}</div>
        <p class="pop-note">Звук включается кнопкой с динамиком под визуализацией.</p></div>
      ${canVibrate ? `<div class="pop-block"><label class="switch"><input type="checkbox" data-vib ${Settings.vib ? 'checked' : ''}><span class="track" aria-hidden="true"></span>
        <span>Вибрация при смене фаз<small>Можно закрыть глаза</small></span></label></div>` : ''}`,
    p => {
      $$('[data-r]', p).forEach(b => b.addEventListener('click', () => {
        $$('[data-r]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        rhythm.set(b.dataset.r); rhythm.key = b.dataset.r;
      }));
      $$('[data-z]', p).forEach(b => b.addEventListener('click', () => {
        $$('[data-z]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        Settings.set('viz', b.dataset.z);
      }));
      $$('[data-s]', p).forEach(b => b.addEventListener('click', () => {
        $$('[data-s]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        Settings.set('snd', b.dataset.s);
      }));
      const v = $('[data-vib]', p);
      if (v) v.addEventListener('change', () => { Settings.set('vib', v.checked); if (v.checked) vib(40); });
    }, null, true);
}
