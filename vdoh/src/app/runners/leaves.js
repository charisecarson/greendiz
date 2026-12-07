import { $ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { screen } from '../shell/view.js';
import { AudioKit } from '../../audio.js';

export function leaves(p, host, done) {
  let n = 0;
  const s = screen(host, `<div class="river" aria-hidden="true"><svg viewBox="0 0 400 200" preserveAspectRatio="none">
          ${[40, 80, 120, 160].map((y, k) => `<path class="rw rw${k % 2}" d="M-400 ${y}c50-10 100 10 150 0s100-10 150 0 100 10 150 0 100-10 150 0 100 10 150 0 100-10 150 0"/>`).join('')}</svg><div class="leaves" data-l></div></div>
        <p class="sh-lead" style="text-align:center" data-cnt>Появилась мысль — положи её на лист.</p>
        <label class="sr-only" for="leafTxt">Мысль</label>
        <div class="own-row" style="margin-top:12px"><input class="field field-line" id="leafTxt" type="text" maxlength="120" autocomplete="off" placeholder="Мысль… или просто «ещё мысль»"><button class="btn btn-primary" type="button" data-put>Отпустить</button></div>
        <p class="privacy">Слова не сохраняются — они уплывают вместе с листом.</p>
        <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-more>Ещё мысль — без слов</button><button class="btn btn-ghost btn-wide" type="button" data-done>Готово</button></div>`);
  const L = $('[data-l]', s), f = $('#leafTxt', s), cnt = $('[data-cnt]', s);
  const put = txt => {
    const el = document.createElement('div');
    el.className = 'leaf';
    el.innerHTML = `<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M6 32C30 4 86 2 114 30 86 58 30 58 6 32z"/><path d="M10 31c34 0 70-1 102-1" class="vein"/></svg>${txt ? `<span>${esc(txt)}</span>` : ''}`;
    const lw = !txt || txt.length <= 14 ? 150 : txt.length <= 34 ? 200 : txt.length <= 70 ? 260 : 320, H = L.clientHeight || 220;
    el.style.setProperty('--lw', lw + 'px'); el.style.setProperty('--lh', Math.round(lw * .47) + 'px');
    if (lw > 150) el.classList.add(lw > 260 ? 'leaf-xl' : lw > 200 ? 'leaf-l' : 'leaf-m');
    el.style.top = (10 + Math.random() * Math.max(0, H - lw * .47 - 30)) + 'px';
    L.appendChild(el);
    const W = L.clientWidth || 400, from = -lw - 20, to = W + 20, amp = 6 + Math.random() * 8;
    const dur = (to - from) / (34 + Math.random() * 8) * 1000;
    el.animate([{ transform: `translateX(${from}px) translateY(0) rotate(-6deg)` }, { transform: `translateX(${from + (to - from) * .45}px) translateY(${amp}px) rotate(4deg)`, offset: .45 }, { transform: `translateX(${to}px) translateY(-${amp}px) rotate(-3deg)` }], { duration: dur, easing: 'linear' }).onfinish = () => el.remove();
    n++; setLabel(cnt, `Отпущено мыслей: ${n}. Можно ещё — или просто смотреть на реку.`);
    vib(12); if (Snd.on) AudioKit.chime(392 + Math.random() * 120, { gain: .04, dur: 2 });
  };
  const release = () => { put(f.value.trim()); f.value = ''; if (matchMedia('(pointer: fine)').matches) f.focus(); else f.blur(); };
  $('[data-put]', s).addEventListener('click', release);
  f.addEventListener('keydown', e => { if (e.key === 'Enter') release(); });
  $('[data-more]', s).addEventListener('click', () => put(''));
  $('[data-done]', s).addEventListener('click', done);
  return () => {};
}
