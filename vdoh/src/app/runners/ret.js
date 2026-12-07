import { $ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { Snd } from '../core/device.js';
import { loop } from '../core/loop.js';
import { shell } from '../shell/state.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { AudioKit } from '../../audio.js';

export function ret(p, host, done) {
  const ST = [
    { t: 'Почувствуй стопы', d: 'Прижми стопы к полу. Заметь давление и место контакта.', s: 20 },
    { t: 'Согрей ладони', d: 'Потри ладони друг о друга, пока не станет тепло. Если удобно, приложи их к щекам.', s: 20 },
    { t: 'Возьми предмет в руку', d: 'Ключ, кольцо, камешек, ручка — что окажется рядом. Тяжёлый или лёгкий, тёплый или холодный, гладкий или шершавый? Проведи пальцем по краю, сожми и отпусти. Ничего нет — просто сожми и разожми кулак.', s: 30 },
    { t: 'Почувствуй опору', d: 'Заметь, как тело опирается на стул, кровать или пол. Позволь опоре держать тебя.', s: 25 },
    { t: 'Назови, где ты', d: 'Скажи про себя, где ты, какой сегодня день и какое время суток.', s: 20 },
    { t: 'Спокойный выдох', d: 'Сделай два спокойных вдоха и выдоха в своём темпе, без усилия. Круг подскажет ритм.', s: 20, breath: true }
  ];
  const IN = 4, CYCLE = 10;
  const smooth = x => x * x * (3 - 2 * x);
  let k = 0, t = 0, paused = false, lastSec = -1, view = null, stopLoop = null;
  const sync = () => {
    if (!view) return;
    const left = Math.max(1, Math.ceil(ST[k].s - t));
    if (left !== lastSec || view.paused !== paused) {
      lastSec = left; view.paused = paused;
      view.meta.textContent = paused ? 'Пауза' : (k === ST.length - 1 ? 'Практика закончится через ' : 'Следующий шаг через ') + left + ' сек';
    }
    view.bar.style.width = Math.min(100, t / ST[k].s * 100).toFixed(1) + '%';
    view.pause.textContent = paused ? 'Продолжить' : 'Пауза';
    view.stage.classList.toggle('paused', paused);
    if (view.word) {
      const c = t % CYCLE, level = c < IN ? smooth(c / IN) : 1 - smooth((c - IN) / (CYCLE - IN));
      view.stage.style.setProperty('--br', (.62 + .38 * level).toFixed(3));
      const w = c < IN ? 'Вдох' : 'Выдох';
      if (view.word.textContent !== w) view.word.textContent = w;
    }
  };
  const advance = () => { if (Snd.on) AudioKit.chime(440 * Math.pow(2, k / 12 * 2), { gain: .07 }); k++; step(); };
  const onHide = () => { if (document.hidden && view && !paused) { paused = true; sync(); } };
  const start = () => {
    if (stopLoop) return;
    document.addEventListener('visibilitychange', onHide);
    stopLoop = loop(dt => {
      if (!view || paused) return;
      t += dt;
      if (t >= ST[k].s) advance(); else sync();
    });
  };
  const halt = () => {
    if (stopLoop) { stopLoop(); stopLoop = null; }
    document.removeEventListener('visibilitychange', onHide);
  };
  const step = () => {
    const stepIndex = k;
    practiceCheckpoint('ret:' + stepIndex, () => { k = stepIndex; step(); });
    setProgress(k / ST.length);
    t = 0; paused = false; lastSec = -1; view = null;
    start();
    const blobs = '<div class="ret-blobs"><i></i><i></i><i></i></div>';
    if (k >= ST.length) {
      const s = screen(host, `<div class="ret-stage done" aria-hidden="true">${blobs}<b></b></div>
            <h2 class="sh-h" data-focus style="text-align:center">Ты здесь</h2>
            <p class="sh-lead" style="text-align:center">Это твои руки. Это пол под ногами. Это сейчас.</p>
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button></div>`);
      shell.stepBack = () => { k--; step(); };
      $('[data-done]', s).addEventListener('click', done);
      return;
    }
    const x = ST[k];
    const s = screen(host, `
          <div class="ret-stage${x.breath ? ' breathing' : ''}" aria-hidden="true">${blobs}${x.breath ? '<span class="ret-word"></span>' : ''}</div>
          <div class="dots" aria-hidden="true">${ST.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>
          <div class="run-text"><h2 class="run-title" data-focus aria-live="polite">${esc(x.t)}</h2><p class="run-sub">${esc(x.d)}</p></div>
          <div class="ret-foot">
            <p class="run-meta" data-meta aria-live="off"></p>
            <div class="ret-bar" aria-hidden="true"><i data-bar></i></div>
            <div class="ret-actions">
              <button class="btn btn-ghost" type="button" data-pause>Пауза</button>
              <button class="btn btn-primary" type="button" data-next>Дальше</button>
            </div>
          </div>`);
    if (k) shell.stepBack = () => { k--; step(); };
    view = { meta: $('[data-meta]', s), bar: $('[data-bar]', s), pause: $('[data-pause]', s), stage: $('.ret-stage', s), word: $('.ret-word', s), paused: null };
    $('[data-pause]', s).addEventListener('click', () => { paused = !paused; sync(); });
    $('[data-next]', s).addEventListener('click', advance);
    sync();
  };
  step();
  return halt;
}
