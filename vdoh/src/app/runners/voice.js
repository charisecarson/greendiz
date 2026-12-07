import { $, $$ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { withLimit } from '../core/limits.js';
import { Snd } from '../core/device.js';
import { screen } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { bindSlider, sliderHTML } from '../practice/controls.js';
import { RATE_Q, ratingHTML, ratingView } from '../practice/rating.js';
import { AudioKit } from '../../audio.js';

export function voice(p, host, done) {
  const st = { critic: '', before: null, friend: '', after: null };
  let timer = null, diffTimer = null;
  const PHRASES = [
    'Сейчас правда трудно — и это не делает тебя хуже.',
    'Одна ошибка не перечёркивает всё остальное.',
    'Ты стараешься, и это видно.',
    'Устать — не слабость. Можно передохнуть.',
    'Ошибиться — не значит быть плохим человеком.',
    'С этим можно разбираться постепенно, по шагу.'
  ];
  const PALM = [
    { t: 'Сейчас мне трудно.', d: 'Признай: это неприятно, тяжело. Без «надо было» и «сам виноват».' },
    { t: 'Так бывает у всех.', d: 'Трудности есть у каждого человека. С этим ты не в одиночестве.' },
    { t: 'Пусть у меня получится быть к себе добрее.', d: 'Или: «Пусть я дам себе то, что мне нужно». Выбери слова, которые откликаются.' }
  ];
  const critic = () => {
    practiceCheckpoint('voice:critic', () => critic());
    clearTimeout(timer);
    const s = screen(host, `
          <p class="q-period"><span>Шаг 1 из 4</span></p>
          <h2 class="sh-h sh-h-sm" data-focus>Что говорит внутренний критик?</h2>
          <p class="sh-lead">Запиши его словами, как есть. Например: «Ничего у тебя не выходит» или «Все справляются, а ты нет».</p>
          <label class="sr-only" for="criticField">Слова внутреннего критика</label>
          <textarea class="field" id="criticField" rows="4"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <h3 class="mini-h">${RATE_Q('сейчас')}</h3>
          ${sliderHTML(RATE_Q('сейчас'), st.before)}
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>
            <button class="btn btn-ghost btn-wide" type="button" data-skip disabled>Пропустить оценку</button>
            <button class="link-btn" type="button" data-nowrite>Не хочу писать</button>
          </div>`);
    const f = $('#criticField', s), next = $('[data-next]', s), skip = $('[data-skip]', s);
    f.value = st.critic;
    const upd = () => { next.disabled = skip.disabled = !f.value.trim(); };
    f.addEventListener('input', upd);
    bindSlider(s, v => { st.before = v; });
    upd();
    next.addEventListener('click', () => { st.critic = f.value.trim(); palm(0); });
    skip.addEventListener('click', () => { st.critic = f.value.trim(); st.before = null; st.after = null; palm(0); });
    $('[data-nowrite]', s).addEventListener('click', () => { st.critic = ''; palm(0); });
  };
  const palm = i => {
    practiceCheckpoint('voice:palm:' + i, () => palm(i));
    clearTimeout(timer);
    const x = PALM[i], last = i === PALM.length - 1;
    const s = screen(host, `
          <p class="q-period"><span>Шаг 2 из 4 · ${i + 1} из ${PALM.length}</span></p>
          <h2 class="sh-h sh-h-sm" data-focus>Ладонь на сердце</h2>
          <p class="sh-lead">Положи ладонь на сердце или на щёку, как приятнее. Говори про себя, медленно. Слова можно заменить своими.</p>
          <div class="kind-card"><p>${esc(x.t)}</p></div>
          <p class="sh-lead">${esc(x.d)}</p>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next>${last ? 'К ответу другу' : 'Дальше'}</button>
            <button class="link-btn" type="button" data-prev>Назад</button>
          </div>`);
    $('[data-next]', s).addEventListener('click', () => (last ? friend() : palm(i + 1)));
    $('[data-prev]', s).addEventListener('click', () => (i ? palm(i - 1) : critic()));
  };
  const friend = () => {
    practiceCheckpoint('voice:friend', () => friend());
    clearTimeout(timer);
    const s = screen(host, `
          <p class="q-period"><span>Шаг 3 из 4</span></p>
          ${st.critic ? `<blockquote class="voice-quote" data-label="слова критика:">${esc(st.critic)}</blockquote>` : ''}
          <h2 class="sh-h sh-h-sm" data-focus>${st.critic ? 'Представь, что так о себе говорит близкий человек' : 'Представь, что близкий человек чувствует то же, что и ты сейчас'}</h2>
          <p class="sh-lead">${st.critic ? 'Что ты ему ответишь?' : 'Что ты ему скажешь?'} Можно начать с подсказки — нажми, и она добавится.</p>
          <div class="hint-chips voice-chips">${PHRASES.map((x, i) => `<button class="hint-chip" type="button" data-h="${i}">${esc(x)}</button>`).join('')}</div>
          <label class="sr-only" for="friendField">Ответ другу</label>
          <textarea class="field" id="friendField" rows="5"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>
            <button class="link-btn" type="button" data-prev>Назад</button>
          </div>`);
    const f = $('#friendField', s), next = $('[data-next]', s);
    f.value = st.friend;
    const upd = () => { next.disabled = !f.value.trim(); };
    f.addEventListener('input', upd);
    $$('[data-h]', s).forEach(b => b.addEventListener('click', () => {
      const t = PHRASES[+b.dataset.h];
      f.value = (f.value.trim() ? f.value.trim() + ' ' : '') + t;
      b.classList.add('used');
      upd();
    }));
    upd();
    $('[data-prev]', s).addEventListener('click', () => { st.friend = f.value; palm(PALM.length - 1); });
    next.addEventListener('click', () => { st.friend = f.value.trim(); read(); });
  };
  const read = () => {
    practiceCheckpoint('voice:read', () => read());
    const s = screen(host, `
          <p class="q-period"><span>Шаг 4 из 4</span></p>
          <h2 class="sh-h sh-h-sm" data-focus>Прочитай это медленно. Теперь — себе.</h2>
          <div class="kind-card"><p>${esc(st.friend)}</p></div>
          ${st.before === null ? '' : `<div data-after>
            <h3 class="mini-h">${RATE_Q('теперь')}</h3>
            ${sliderHTML(RATE_Q('теперь'), st.after)}
            ${ratingHTML()}
          </div>`}
          <div class="sh-actions">
            ${st.before === null ? '' : '<button class="btn btn-ghost btn-wide" type="button" data-skip-after>Пропустить оценку</button>'}
            <button class="btn btn-ghost btn-wide" type="button" data-save>Сохранить фразу на устройстве</button>
            <button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>
          </div>`);
    shell.stepBack = friend;
    if (Snd.on) AudioKit.chime(523.25, { gain: .07 });
    const afterBox = $('[data-after]', s);
    if (afterBox) {
      const res = ratingView($('[data-result]', s));
      res.set(st.before, st.after, false);
      bindSlider(afterBox, v => {
        st.after = v;
        clearTimeout(diffTimer);
        diffTimer = setTimeout(() => res.set(st.before, st.after, true), 500);
      });
      $('[data-skip-after]', s).addEventListener('click', () => {
        clearTimeout(diffTimer);
        st.after = null;
        afterBox.remove();
        $('[data-skip-after]', s).remove();
        $('[data-save]', s).focus();
      });
    }
    const save = $('[data-save]', s);
    save.addEventListener('click', () => withLimit('vdoh-voice', () => {
      const list = jget('vdoh-voice', []);
      if (!jset('vdoh-voice', [st.friend, ...list.filter(x => x !== st.friend)])) return;
      save.disabled = true; save.textContent = 'Сохранено';
      toast('Фраза сохранена в «Моём».');
    }));
    $('[data-done]', s).addEventListener('click', done);
  };
  critic();
  return () => { clearTimeout(timer); clearTimeout(diffTimer); };
}
