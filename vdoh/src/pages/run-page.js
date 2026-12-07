import { $, $$ } from '../app/core/dom.js';
import { toast } from '../app/core/ui.js';
import { Snd, Wake } from '../app/core/device.js';
import { shell, sheetViews, trail } from '../app/shell/state.js';
import { resetShell, screen, setPracticeCount, setProgress, sheetBack, sheetBody, syncPracticeName } from '../app/shell/view.js';
import { practiceCheckpoint, restorePracticeDraft } from '../app/shell/steps.js';
import { popLayer } from '../app/core/popup.js';
import { INTRO_EXTRA } from '../app/practice/config.js';
import { bindSlider, sliderHTML } from '../app/practice/controls.js';
import { bindFelt, doneCover, doneHTML } from '../app/practice/done-screen.js';
import { RATE_Q, RATED, ratingHTML, ratingView } from '../app/practice/rating.js';
import { rateBeforeScreen, shufDoneScreen, shufSetupScreen } from '../app/practice/screens.js';
import { AudioKit } from '../audio.js';
import { collapseHistory, dropBack, pushBack } from './back.js';
import { practiceLists } from './practice-lists.js';

export function runPage(RUNNERS, opts = {}) {
  const card = $('[data-practice]'), main = card.closest('main'), stage = $('#sheet');
  const p = { ...(opts.base?.(card.dataset.practice) || {}), id: card.dataset.practice, title: card.dataset.title, ...JSON.parse(card.dataset.run) };
  const start = $('[data-launch]', card), fav = $('[data-static-fav]', card), hide = $('[data-static-hide]', card);
  const share = $('[data-static-share]', card), status = $('[data-static-status]', card);
  const glyph = $('.cover-hero .glyph', main).outerHTML;
  const intro = [...main.children].filter(el => !el.matches('#sheet, svg'));
  const rating = { before: null, after: null };
  let stopRun = null, doneExtra = null;

  trail.entry = Date.now();
  const collapsing = collapseHistory();
  shell.scroller = {
    get scrollHeight() { return document.documentElement.scrollHeight; },
    set scrollTop(top) { window.scrollTo({ top, behavior: 'instant' }); },
    scrollTo: options => window.scrollTo(options)
  };

  const setRun = fn => { if (stopRun) { const f = stopRun; stopRun = null; f(); } stopRun = fn || null; };
  const view = name => { if (name) stage.dataset.view = name; else delete stage.dataset.view; };
  const HIDDEN_HTML = 'Больше ты не увидишь эту практику в подборках. Вернуть её можно в разделе <a href="/moe/data/">Моё → Управление данными</a>, в списке «Скрытые практики».';
  const message = (text, html) => {
    if (!stage.hidden) { toast(text); return; }
    status.hidden = false;
    if (html) status.innerHTML = html; else status.textContent = text;
  };
  const SAVE_ERROR = 'Не удалось сохранить изменение. Попробуй ещё раз.';

  const lists = practiceLists(p.id, state => {
    fav.setAttribute('aria-pressed', String(state.fav));
    fav.setAttribute('aria-label', state.fav ? 'Убрать из избранного' : 'Добавить в избранное');
    hide.textContent = state.hidden ? 'Предлагать снова' : 'Не предлагать эту практику';
    fav.disabled = hide.disabled = !state.ok;
    const again = $('[data-fav]', sheetBody);
    if (again) { again.textContent = state.fav ? 'Уже в избранном' : 'В избранное'; again.disabled = state.fav; }
  }, () => message(SAVE_ERROR));
  fav.addEventListener('click', () => lists.toggle('fav'));
  hide.addEventListener('click', () => lists.toggle('hidden', () => lists.state.hidden ? message('', HIDDEN_HTML) : message('Снова будем предлагать эту практику.')));
  share.disabled = false;
  share.addEventListener('click', async () => {
    const url = $('link[rel="canonical"]').href;
    if (navigator.share) {
      try { await navigator.share({ title: 'Вдох', text: `${p.title} — практика на «Вдохе».`, url }); } catch (err) {}
      return;
    }
    try { await navigator.clipboard.writeText(url); message('Ссылка скопирована. Её можно вставить в любой мессенджер.'); }
    catch (err) { message('Скопируй ссылку из адресной строки: ' + url); }
  });
  lists.sync();

  const settings = $('[data-static-settings]', card);
  const soundBtns = settings ? $$('[data-ex-sound]', settings) : [];
  const syncChoice = on => soundBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.exSound === (on ? '1' : '0'))));
  if (settings) {
    const modeBtns = $$('[data-mode]', settings), note = $('[data-mode-note]', settings);
    if (p.modes) p.mode = modeBtns.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.mode || 'full';
    modeBtns.forEach(b => {
      b.disabled = false;
      b.addEventListener('click', () => {
        p.mode = b.dataset.mode;
        modeBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        if (note) note.textContent = b.dataset.note || '';
      });
    });
    soundBtns.forEach(b => {
      b.disabled = false;
      b.addEventListener('click', () => Snd.set(b.dataset.exSound === '1'));
    });
    syncChoice(Snd.on);
  }

  const label = start.textContent;
  function syncIntro() {
    if (soundBtns.length) { Snd.listener = syncChoice; syncChoice(Snd.on); }
    $$('[data-intro-extra]', main).forEach(el => el.remove());
    start.textContent = label;
    const make = INTRO_EXTRA[p.id + '_'] || INTRO_EXTRA[p.type];
    let extra = null;
    try { extra = make ? make(p) : null; } catch (err) {}
    if (!extra) return;
    const place = (html, at, where) => {
      if (!html || !at) return;
      const box = document.createElement('template');
      box.innerHTML = html;
      [...box.content.children].forEach(el => { el.setAttribute('data-intro-extra', ''); at.insertAdjacentElement(where, el); });
    };
    place(extra.top, $('.cover-go', card), 'beforebegin');
    place(extra.html, $('.acc', card), 'afterend');
    try { extra.bind(main, syncIntro); } catch (err) {}
  }
  syncIntro();

  function stop() {
    setRun(null);
    stage.classList.remove('night');
    resetShell();
    sheetBody.innerHTML = '';
  }
  function toIntro() {
    stop();
    view(null);
    stage.hidden = true;
    intro.forEach(el => { el.hidden = false; });
    syncIntro();
    window.scrollTo({ top: 0, behavior: 'instant' });
    start.focus({ preventScroll: true });
  }
  const leave = () => history.go(-Math.max(1, (history.state?.vdohDepth || trail.depth) - 1));
  function enter() {
    intro.forEach(el => { el.hidden = true; });
    stage.hidden = false;
    shell.nav = nav;
    shell.back = leave;
    shell.exit = leave;
    nav.entry = history.state?.vdohEntry;
  }
  const mark = key => {
    if (sheetBack) sheetBack.hidden = false;
    syncPracticeName(p, key);
    view(key === 'done' ? 'done' : 'run');
  };

  const awakeNow = () => { if (p.awake) Wake.on(); };
  const launch = (resume, seconds) => {
    setProgress(0);
    doneExtra = null;
    nav.starting = true;
    try { setRun(RUNNERS[p.type](seconds ? { ...p, seconds } : p, sheetBody, done, resume, { screen })); }
    finally { nav.starting = false; }
    awakeNow();
  };
  const rateBefore = () => rateBeforeScreen(sheetBody, rating, () => { if (Snd.on) AudioKit.ensure(); launch(); });
  const shufSetup = () => shufSetupScreen(sheetBody, setRun, () => run(true));
  const moreShuf = () => {
    practiceCheckpoint('run', moreShuf);
    mark('run');
    launch(false, 300);
  };
  function run(resume) {
    const setup = p.type === 'shuffle' && !resume;
    practiceCheckpoint(setup ? 'setup' : 'run', setup ? shufSetup : () => run(resume));
    mark('run');
    if (setup) shufSetup(); else if (RATED.has(p.id) && !resume) rateBefore(); else launch(resume);
  }
  function shufDone() {
    shufDoneScreen(sheetBody, {
      fav: lists.state.fav, extend: moreShuf, close: leave,
      other: id => { if (p.others?.[id]) location.assign(p.others[id]); },
      addFav: fb => lists.set('fav', true, () => { fb.textContent = 'Уже в избранном'; fb.disabled = true; })
    });
  }
  function done(arg) {
    if (arg && typeof arg.html === 'string' && typeof arg.bind === 'function') doneExtra = arg;
    practiceCheckpoint('done', done);
    mark('done');
    setRun(null);
    Wake.off();
    Snd.listener = null;
    setProgress(1);
    if (p.ex) setPracticeCount(`${p.runLength} / ${p.runLength}`);
    if (p.type === 'shuffle') { shufDone(); return; }
    if (p.type === 'cocoon' || p.nightSteps) stage.classList.add('night');
    if (Snd.on && p.type !== 'cocoon') [392, 523.25, 659.25].forEach((f, k) => AudioKit.chime(f, { delay: k * .22, gain: .09 }));
    const s = screen(sheetBody, doneHTML(p, {
      cover: opts.cover?.(p) ?? doneCover(p.title, glyph),
      top: opts.top?.(p) || '',
      home: p.ex,
      lead: doneExtra?.lead, extra: doneExtra ? doneExtra.html : '',
      rating: rating.before === null ? '' : `<div class="rate-after" data-after>
                <h3 class="mini-h">${RATE_Q('теперь')}</h3>
                ${sliderHTML(RATE_Q('теперь'), rating.after)}
                ${ratingHTML()}
                <button class="btn btn-ghost btn-wide" type="button" data-skip-after>Пропустить оценку</button>
              </div>`,
      fav: lists.state.fav
    }));
    const home = $('[data-home]', s);
    if (home) home.addEventListener('click', () => location.assign('/'));
    if (doneExtra) { try { doneExtra.bind(s); } catch (err) {} }
    $('[data-again]', s).addEventListener('click', () => { rating.before = rating.after = null; shell.privacy = null; run(); });
    bindFelt(s);
    const afterBox = $('[data-after]', s);
    if (afterBox) {
      let diffTimer = null;
      const res = ratingView($('[data-result]', s));
      res.set(rating.before, rating.after, false);
      bindSlider(afterBox, v => {
        rating.after = v;
        clearTimeout(diffTimer);
        diffTimer = setTimeout(() => res.set(rating.before, rating.after, true), 500);
      });
      $('[data-skip-after]', s).addEventListener('click', () => {
        clearTimeout(diffTimer);
        rating.after = null;
        afterBox.remove();
        $('[data-again]', s).focus();
      });
    }
    const again = $('[data-fav]', s);
    again.disabled = lists.state.fav;
    again.addEventListener('click', () => lists.set('fav', true));
  }

  const nav = {
    entry: null, starting: false,
    run,
    cleanup: () => stopRun,
    restore(saved) {
      setRun(null);
      Snd.listener = null;
      stage.classList.remove('night');
      enter();
      mark(saved.key);
      stopRun = saved.cleanup || null;
      saved.render();
      restorePracticeDraft(saved);
      if (saved.key !== 'done') awakeNow();
      if (!stage.contains(document.activeElement)) sheetBody.focus({ preventScroll: true });
    }
  };

  popLayer.push = close => pushBack('pop', close);
  popLayer.drop = then => dropBack('pop', then);
  addEventListener('popstate', () => {
    const state = history.state;
    if (state?.vdohPage) return;
    const id = state?.vdohEntry;
    if (id && !stage.hidden && shell.nav?.entry === id) return;
    const saved = id && sheetViews.get(id);
    if (!saved?.restore) { if (!stage.hidden) toIntro(); return; }
    trail.restoring = true;
    try { saved.restore(); } finally { trail.restoring = false; }
  });
  const begin = () => {
    if (Snd.on) AudioKit.ensure();
    history.pushState({ vdoh: 'sheet', vdohEntry: ++trail.entry, vdohDepth: 2 }, '', location.href);
    rating.before = rating.after = null;
    shell.privacy = null;
    enter();
    window.scrollTo({ top: 0, behavior: 'instant' });
    run();
  };
  start.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    begin();
  });
  if (!collapsing && opts.autostart?.(p)) begin();
}
