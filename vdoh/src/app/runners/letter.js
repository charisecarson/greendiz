import { $, $$ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc, plural } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { withLimit } from '../core/limits.js';
import { Snd } from '../core/device.js';
import { screen } from '../shell/view.js';
import { forgetPracticeDrafts, practiceCheckpoint } from '../shell/steps.js';
import { practiceEnv } from '../practice/env.js';
import { burnPaper, paperHTML } from '../mine/kit.js';
import { AudioKit } from '../../audio.js';

export function letter(p, host, done) {
  let to = '', kind = null, text = '', line = '', timer = null, off = 0;
  const KINDS = ['Человеку', 'Себе в прошлом', 'Тому, кого больше нет'];
  const NAMED = [0, 2];
  const STARTS = [
    ['Мне было больно, когда…', 'Мне так и не удалось сказать…', 'Я злюсь, потому что…', 'Мне хотелось, чтобы ты…', 'Сейчас я понимаю, что…', 'Я отпускаю…'],
    ['Тебе тогда было трудно, потому что…', 'Тебе тогда нужно было…', 'Я хочу тебе сказать…', 'Тогда у тебя не было сил на…', 'Сейчас я понимаю, что…', 'Я отпускаю…'],
    ['Мне тебя не хватает, когда…', 'Мне так и не удалось сказать…', 'Мне жаль, что…', 'Спасибо за…', 'Я помню, как…', 'Мне хотелось бы, чтобы…']
  ];
  const LEADS = {
    burn: 'Всё, что хотелось сказать, сказано.',
    erase: 'Письмо стёрто, но слова уже были написаны.',
    save: 'Письмо сохранено на этом устройстве, его можно перечитать в «Моём».'
  };
  const NEXT = [['voice', 'когда нужно мягче к себе'], ['exhale', 'когда внутри неспокойно']];
  const date = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const head = () => `<div class="lp-head"><p class="lp-to">Кому: ${esc(to || KINDS[kind].toLowerCase())}</p><p class="lp-date">${esc(date)}</p></div>`;
  const addressee = () => {
    practiceCheckpoint('letter:addressee', () => addressee());
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Кому это письмо?</h2>
          <p class="sh-note">Если в письме всплывает что-то очень тяжёлое, например насилие или травма, можно остановиться в любой момент. С такими темами лучше работать вместе с психологом.</p>
          <div class="opts">${KINDS.map((k, i) => `<button class="opt${kind === i ? ' sel' : ''}" type="button" data-k="${i}">${esc(k)}</button>`).join('')}</div>
          <div data-name${NAMED.includes(kind) ? '' : ' hidden'}>
            <label class="mini-h" for="toField">Кому именно будешь писать?</label>
            <input class="field field-line" id="toField" type="text" autocomplete="off" maxlength="60">
          </div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Написать письмо</button></div>`);
    const f = $('#toField', s), next = $('[data-next]', s), name = $('[data-name]', s);
    f.value = to;
    $$('[data-k]', s).forEach(b => b.addEventListener('click', () => {
      if (kind !== +b.dataset.k) off = 0;
      kind = +b.dataset.k;
      $$('[data-k]', s).forEach(x => x.classList.toggle('sel', x === b));
      name.hidden = !NAMED.includes(kind);
      next.disabled = false;
    }));
    next.disabled = kind === null;
    next.addEventListener('click', () => { to = NAMED.includes(kind) ? f.value.trim() : ''; write(); });
  };
  const write = () => {
    practiceCheckpoint('letter:write', () => write());
    clearTimeout(timer);
    const s = screen(host, `
          <div class="lp">
            ${head()}
            <label class="sr-only" for="letterField">Текст письма</label>
            <textarea class="letter-field lp-ruled" id="letterField" rows="9" placeholder="Пиши как пишется…"></textarea>
            <p class="lp-count" data-hint aria-live="polite"></p>
          </div>
          <p class="privacy">Текст остаётся только на этом устройстве. Сохранить его или нет, решишь в конце.</p>
          <p class="mini-h">Если застрянешь — начни с фразы:</p>
          <div class="hint-chips hint-row letter-chips" data-chips></div>
          <button class="link-btn" type="button" data-more-s>Другие фразы</button>
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next disabled>Дописано</button>
            <button class="link-btn" type="button" data-prev>Назад</button>
          </div>`);
    const f = $('#letterField', s), next = $('[data-next]', s), hint = $('[data-hint]', s), chips = $('[data-chips]', s);
    f.value = text;
    const upd = () => {
      const n = f.value.trim() ? f.value.trim().split(/\s+/).length : 0;
      next.disabled = !n;
      hint.textContent = n ? `${n} ${plural(n, ['слово', 'слова', 'слов'])}` : '';
    };
    const list = STARTS[kind];
    const showChips = () => {
      chips.innerHTML = list.map((t, i) => `<button class="hint-chip${(i - off + list.length) % list.length < 3 ? '' : ' chip-off'}" type="button" data-s="${i}">${esc(t)}</button>`).join('');
      $$('[data-s]', chips).forEach(b => b.addEventListener('click', () => {
        const t = list[+b.dataset.s].replace('…', ' ');
        f.value = f.value.trim() ? f.value.replace(/\s*$/, '') + '\n\n' + t : t;
        f.focus(); f.setSelectionRange(f.value.length, f.value.length);
        upd();
      }));
    };
    showChips();
    $('[data-more-s]', s).addEventListener('click', () => { off = (off + 3) % list.length; showChips(); });
    f.addEventListener('input', upd);
    upd();
    $('[data-prev]', s).addEventListener('click', () => { text = f.value; addressee(); });
    next.addEventListener('click', () => { text = f.value.trim(); lineStep(); });
  };
  const lineStep = () => {
    practiceCheckpoint('letter:line', () => lineStep());
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>P. S. к письму</h2>
          <p class="sh-lead">Как в конце настоящего письма: одна строка о том, что сейчас важно. Вывод, мысль или состояние. Например: «Всё ещё злюсь, и это нормально». Письмо сохранишь или сожжёшь, и строка пойдёт вместе с ним.</p>
          <label class="mini-h" for="lineField">Твой постскриптум — по желанию</label>
          <input class="field field-line" id="lineField" type="text" autocomplete="off" maxlength="200">
          <div class="sh-actions">
            <button class="btn btn-primary btn-wide" type="button" data-next>Дальше</button>
            <button class="link-btn" type="button" data-prev>Назад</button>
          </div>`);
    shell.stepBack = write;
    const f = $('#lineField', s);
    f.value = line;
    $('[data-prev]', s).addEventListener('click', () => { line = f.value.trim(); write(); });
    $('[data-next]', s).addEventListener('click', () => { line = f.value.trim(); finish(); });
  };
  const after = how => {
    const recs = practiceEnv.next(NEXT);
    done({
      lead: `${LEADS[how]} Заметь, что изменилось внутри.`,
      html: (how === 'save' ? '<button class="link-btn" type="button" data-mine-letters>Открыть письма в «Моём»</button>' : '')
        + recs.html,
      bind(s) {
        recs.bind(s);
        const m = $('[data-mine-letters]', s);
        if (m) m.addEventListener('click', () => practiceEnv.mine('/moe/saved/letter/'));
      }
    });
  };
  const finish = () => {
    if (!text) { write(); return; }
    practiceCheckpoint('letter:finish', () => finish());
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что сделать с письмом?</h2>
          <div class="paper lp" data-paper>${head()}<div class="lp-ruled lp-body">${paperHTML(text, line)}</div></div>
          <p class="letter-gone" data-gone aria-live="polite"></p>
          <div data-acts>
            <div class="sh-actions">
              <button class="btn btn-primary btn-wide" type="button" data-burn>Сжечь</button>
              <button class="btn btn-ghost btn-wide" type="button" data-save>Сохранить на устройстве</button>
              <button class="btn btn-ghost btn-wide" type="button" data-erase>Просто стереть</button>
            </div>
          </div>`);
    shell.stepBack = lineStep;
    const paper = $('[data-paper]', s), acts = $('[data-acts]', s), gone = $('[data-gone]', s);
    $('[data-save]', s).addEventListener('click', () => withLimit('vdoh-letters', () => {
      const list = jget('vdoh-letters', []);
      list.unshift({ to: to || KINDS[kind].toLowerCase(), text, ...(line ? { line } : {}), t: Date.now() });
      if (!jset('vdoh-letters', list)) return;
      toast('Письмо сохранено на этом устройстве.');
      after('save');
    }));
    $('[data-erase]', s).addEventListener('click', () => {
      text = ''; line = '';
      forgetPracticeDrafts();
      after('erase');
    });
    $('[data-burn]', s).addEventListener('click', () => {
      acts.hidden = true;
      const ms = burnPaper(paper);
      if (Snd.on) AudioKit.tone(180, { dur: 2.6, gain: .03 });
      text = ''; line = '';
      forgetPracticeDrafts();
      timer = setTimeout(() => {
        gone.textContent = 'Письмо сгорело. Можно выдохнуть.';
        requestAnimationFrame(() => gone.classList.add('show'));
        timer = setTimeout(() => after('burn'), 2600);
      }, ms);
    });
  };
  addressee();
  return () => clearTimeout(timer);
}
