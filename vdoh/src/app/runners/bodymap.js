import { $, $$ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { withLimit } from '../core/limits.js';
import { Snd, vib } from '../core/device.js';
import { ICON } from '../core/icons.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { BACK_ZONES, figureSVG, FRONT_ZONES, SCAN_ORDER, SENSE_HINT, SENSES, ZONE_HINT, ZONES } from './shared-body.js';
import { AudioKit } from '../../audio.js';

export function bodymap(p, host, done) {
  const marks = {};
  let back = false;
  const markList = () => Object.keys(marks);
  const senseBox = (el, z, finish) => {
    const cur = new Set(marks[z] || []);
    el.hidden = false;
    el.innerHTML = `<p class="mini-h">${esc(ZONES[z].n)} — что там?</p><div class="seg">${SENSES.map(x => `<button type="button" data-s="${x}">${x}</button>`).join('')}<button type="button" data-none>ничего</button></div>
          <p class="fig-help">Можно выбрать до трёх</p><button class="btn btn-primary btn-wide" type="button" data-ok>Готово</button>`;
    const btns = $$('[data-s]', el), ok = $('[data-ok]', el);
    const sync = () => {
      btns.forEach(b => { const on = cur.has(b.dataset.s); b.setAttribute('aria-pressed', on); b.disabled = !on && cur.size >= 3; });
      ok.disabled = !cur.size;
    };
    btns.forEach(b => b.addEventListener('click', () => {
      const x = b.dataset.s;
      if (cur.has(x)) cur.delete(x); else if (cur.size < 3) cur.add(x);
      vib(8); sync();
    }));
    $('[data-none]', el).addEventListener('click', () => { delete marks[z]; vib(12); finish(); });
    ok.addEventListener('click', () => { if (cur.size) marks[z] = [...cur]; else delete marks[z]; vib(12); finish(); });
    sync();
  };
  const map = () => {
    practiceCheckpoint('bodymap:map', () => map());
    const s = screen(host, `
          <div class="seg seg-wide seg-touch fig-side" role="group" aria-label="Сторона"><button type="button" data-side="0" aria-pressed="${!back}">Спереди</button><button type="button" data-side="1" aria-pressed="${back}">Сзади</button></div>
          <div class="fig-wrap">${figureSVG({ back, zones: back ? BACK_ZONES : FRONT_ZONES, cls: 'fig-map' })}</div>
          <p class="fig-help" data-help>Коснись места, где сейчас что-то ощущается</p>
          <button class="link-btn fig-whole" type="button" data-whole>Ощущение во всём теле</button>
          <div class="sense" data-sense hidden></div>
          <div class="fig-marks" data-marks></div>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-result ${markList().length ? '' : 'disabled'}>Что это может значить</button>
            <button class="btn btn-ghost btn-wide" type="button" data-seq>Пройти по порядку, сверху вниз</button>
          </div>`);
    const sense = $('[data-sense]', s), help = $('[data-help]', s);
    const paint = () => {
      $$('.zone', s).forEach(z => z.classList.toggle('on', !!marks[z.dataset.z]));
      $('[data-marks]', s).innerHTML = markList().map(z => `<span class="tag">${esc(ZONES[z].n)}: ${esc(marks[z].join(', '))}</span>`).join('');
      $('[data-result]', s).disabled = !markList().length;
    };
    const pickZone = z => {
      $$('.zone', s).forEach(x => x.classList.toggle('cur', x.dataset.z === z));
      senseBox(sense, z, () => {
        sense.hidden = true; help.textContent = 'Можно отметить ещё — или посмотреть, что это может значить';
        $$('.zone', s).forEach(x => x.classList.remove('cur')); paint();
      });
      sense.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    $$('.zone', s).forEach(z => {
      z.addEventListener('click', () => pickZone(z.dataset.z));
      z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickZone(z.dataset.z); } });
    });
    $('[data-whole]', s).addEventListener('click', () => pickZone('whole'));
    $$('[data-side]', s).forEach(b => b.addEventListener('click', () => { back = b.dataset.side === '1'; map(); }));
    $('[data-result]', s).addEventListener('click', result);
    $('[data-seq]', s).addEventListener('click', () => seq(0));
    paint();
  };
  const finish = () => { back = false; markList().length ? result() : map(); };
  const seq = k => {
    if (k >= SCAN_ORDER.length) { finish(); return; }
    const [z, t, d, side] = SCAN_ORDER[k];
    setProgress(k / SCAN_ORDER.length);
    practiceCheckpoint('bodymap:seq' + ':' + k, () => seq(k));
    const s = screen(host, `
          <div class="fig-wrap fig-seq">${figureSVG({ back: !!side, zones: side ? BACK_ZONES : FRONT_ZONES })}</div>
          <div class="run-text"><h2 class="run-title" data-focus aria-live="polite">${esc(t)}</h2><p class="run-sub">${esc(d)}</p></div>
          <div class="sense" data-sense hidden></div>
          <p class="run-meta">Зона ${k + 1} из ${SCAN_ORDER.length}${side ? ' · вид сзади' : ''}</p>
          <div class="run-controls">
            <button class="btn btn-ghost" type="button" data-here>Здесь что-то есть</button>
            <button class="icon-btn" type="button" data-prev aria-label="Предыдущий шаг">${ICON.prev}</button><button class="icon-btn primary" type="button" data-next aria-label="Дальше">${ICON.next}</button>
          </div>
          <div class="sh-actions"><button class="link-btn" type="button" data-finish>Закончить</button></div>`);
    $$('.zone', s).forEach(x => x.classList.toggle('cur', x.dataset.z === z));
    if (Snd.on) AudioKit.chime(523.25, { gain: .06 });
    vib(20);
    const sense = $('[data-sense]', s);
    $('[data-here]', s).addEventListener('click', () => senseBox(sense, z, () => seq(k + 1)));
    $('[data-prev]', s).addEventListener('click', () => { if (k > 0) seq(k - 1); else map(); });
    $('[data-next]', s).addEventListener('click', () => seq(k + 1));
    $('[data-finish]', s).addEventListener('click', finish);
  };
  const result = () => {
    practiceCheckpoint('bodymap:result', () => result());
    setProgress(1);
    const list = markList(), senses = [...new Set(list.flatMap(z => marks[z]))].filter(x => SENSE_HINT[x]);
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Твоя карта</h2>
          <div class="fig-pair">${figureSVG({ zones: FRONT_ZONES, cls: 'fig-static' })}${figureSVG({ back: true, zones: BACK_ZONES, cls: 'fig-static' })}</div>
          <p class="sh-lead">Это не расшифровка, а вопросы к себе. Зажим часто бывает просто от позы, усталости или холода. Если откликается — хорошо. Если нет — тоже нормально: тело не обязано что-то «значить».</p>
          <ul class="hint-list">${list.map(z => `<li><h3>${esc(ZONES[z].n)} <span>${esc(marks[z].join(', '))}</span></h3>
            <p>${esc(ZONE_HINT[z][0])} ${esc(ZONE_HINT[z][1])}</p><p class="hint-do"><b>Попробуй:</b> ${esc(ZONE_HINT[z][2])}</p></li>`).join('')}</ul>
          ${senses.length ? `<p class="mini-h">Что говорят ощущения</p><ul class="hint-list">${senses.map(x => `<li><h3>${esc(x)}</h3><p>${esc(SENSE_HINT[x])}</p></li>`).join('')}</ul>` : ''}
          <p class="sh-note">Если боль или неприятное ощущение держится долго, это повод показаться врачу, а не только прислушаться к эмоциям. Боль в груди, одышку и внезапную сильную боль не разбирай самостоятельно, а обратись к врачу.${marks.groin ? ' Боль, жжение или неудобство внизу таза, трудности с мочеиспусканием или болезненная близость, которые не проходят, тоже повод обратиться к врачу.' : ''}</p>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-save>Сохранить карту на устройстве</button>
            <button class="btn btn-ghost btn-wide" type="button" data-done>Готово</button>
            <button class="link-btn" type="button" data-edit>Изменить отметки</button>
          </div>`);
    shell.stepBack = map;
    $$('.fig-static .zone', s).forEach(x => { x.classList.toggle('on', !!marks[x.dataset.z]); x.removeAttribute('tabindex'); x.removeAttribute('role'); });
    $('[data-save]', s).addEventListener('click', e => {
      const button = e.currentTarget;
      withLimit('vdoh-bodymaps', () => {
        if (!jset('vdoh-bodymaps', [{ t: Date.now(), m: Object.fromEntries(Object.entries(marks).map(([z, v]) => [z, [...v]])) }, ...jget('vdoh-bodymaps', [])])) return;
        button.disabled = true; button.textContent = 'Сохранено';
        toast('Карта сохранена. Прошлые карты будут в «Моём».');
      });
    });
    $('[data-done]', s).addEventListener('click', done);
    $('[data-edit]', s).addEventListener('click', map);
  };
  map();
  return () => {};
}
