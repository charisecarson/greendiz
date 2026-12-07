import { $ } from '../core/dom.js';
import { shell } from '../shell/state.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { screen } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { AudioKit } from '../../audio.js';

export function ground(p, host, done, resume) {
  const GROUND_BREATH = [4, 6];
  const SENSES = [
    { n: 5, t: 'Посмотри вокруг', d: 'Найди пять вещей, которые видишь. Назови про себя каждую: цвет, форма, где стоит.' },
    { n: 4, t: 'Прислушайся', d: 'Четыре звука: далёкие и близкие. Гул, шаги, собственное дыхание.' },
    { n: 3, t: 'Потрогай', d: 'Три ощущения: ткань одежды, опора под тобой, температура воздуха на коже.' },
    { n: 2, t: 'Принюхайся', d: 'Два запаха. Если ничего не чувствуется, вспомни два любимых.' },
    { n: 1, t: 'Вкус', d: 'Один вкус во рту. Или сделай глоток воды и заметь его.' }
  ];
  const s = screen(host, `
        <div class="stage">
          <div class="stage-bloom" style="--b:.35"></div>
          <svg viewBox="0 0 200 200" aria-hidden="true"><circle class="stage-guide" cx="100" cy="100" r="92"/><circle class="stage-circle ground-circle" cx="100" cy="100" r="88" vector-effect="non-scaling-stroke"/></svg>
          <div class="stage-center"><span class="ground-num" aria-hidden="true"></span></div>
        </div>
        <div class="dots" aria-hidden="true"></div>
        <div class="run-text"><h2 class="run-title" data-focus aria-live="polite"></h2><p class="run-sub"></p></div>
        <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-mark>Отметить</button><button class="btn btn-ghost btn-wide" type="button" data-skip>Не нахожу — дальше</button><button class="link-btn" type="button" data-prev disabled>Назад</button></div>`);
  const numEl = $('.ground-num', s), dotsEl = $('.dots', s), circle = $('.ground-circle', s), bloom = $('.stage-bloom', s);
  const titleEl = $('.run-title', s), subEl = $('.run-sub', s), mark = $('[data-mark]', s);
  let i = resume?.index || 0, found = 0, timer = null, final = false;
  const previous = $('[data-prev]', s), skip = $('[data-skip]', s);
  previous.addEventListener('click', () => { clearTimeout(timer); i = final ? SENSES.length - 1 : Math.max(0, i - 1); final = false; show(); });
  skip.addEventListener('click', () => { clearTimeout(timer); i++; if (i >= SENSES.length) finale(); else show(); });
  function show() {
    const stepIndex = i;
    practiceCheckpoint('ground:' + i, () => shell.nav.run({ index: stepIndex }));
    previous.disabled = i === 0;
    const x = SENSES[i];
    found = 0;
    circle.style.transition = '';
    bloom.style.transition = '';
    bloom.style.setProperty('--b', '.35');
    circle.style.transform = `scale(${(1 - i * .13).toFixed(2)})`;
    numEl.textContent = x.n;
    dotsEl.innerHTML = '<i></i>'.repeat(x.n);
    skip.disabled = false;
    setLabel(titleEl, x.t);
    setLabel(subEl, x.d);
    mark.disabled = false;
    mark.textContent = 'Отметить';
    skip.hidden = false;
  }
  function finale() {
    practiceCheckpoint('ground:final', () => shell.nav.run({ final: true }));
    previous.disabled = false;
    final = true;
    clearTimeout(timer);
    circle.style.transform = 'scale(.3)';
    const sweep = (sec, scale, b) => {
      circle.style.transition = `transform ${sec}s var(--ease-breath)`;
      circle.style.transform = `scale(${scale})`;
      bloom.style.transition = `transform ${sec}s var(--ease-breath), opacity ${sec}s var(--ease-breath)`;
      bloom.style.setProperty('--b', b);
    };
    timer = setTimeout(() => {
      sweep(GROUND_BREATH[0], 1, 1);
      timer = setTimeout(() => sweep(GROUND_BREATH[1], .3, 0), GROUND_BREATH[0] * 1000);
    }, 900);
    numEl.textContent = '';
    dotsEl.innerHTML = '';
    setLabel(titleEl, 'Медленный выдох');
    setLabel(subEl, 'Ты здесь, в этом месте и в этой минуте. Сделай ещё один спокойный выдох.');
    mark.disabled = false;
    mark.textContent = 'Завершить';
    skip.hidden = true;
  }
  mark.addEventListener('click', () => {
    if (final) { done(); return; }
    const x = SENSES[i];
    found++;
    const d = dotsEl.children[found - 1];
    if (d) d.classList.add('on');
    numEl.textContent = x.n - found;
    vib(15);
    if (Snd.on) AudioKit.chime(523.25 * Math.pow(2, found / 12 * 2), { gain: .07, dur: 1.4 });
    if (found >= x.n) {
      mark.disabled = true; skip.disabled = true;
      timer = setTimeout(() => { i++; if (i >= SENSES.length) finale(); else show(); }, 700);
    }
  });
  if (resume?.final) finale(); else show();
  return () => clearTimeout(timer);
}
