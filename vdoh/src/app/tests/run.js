import { $, $$ } from '../core/dom.js';
import { clamp01, esc, fmtDate } from '../core/format.js';
import { shell, sheetViews, trail } from '../shell/state.js';
import { askConfirm } from '../core/popup.js';
import { Snd, vib } from '../core/device.js';
import { screen, scrollToEnd, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { AVA, botMsg, recItemsHTML } from './chat.js';
import { AVA_SYMBOL } from './ava.js';
import { testEnv } from './env.js';
import { bindResultHistory, RESULT_LIMIT_TEXT, Results } from './results.js';
import { TESTS } from '../../data/tests.js';
import { AudioKit } from '../../audio.js';

export const FALLBACK_RECS = ['exhale', 'ground', 'dump'];
export const openTest = key => testEnv.show(key, h => runTest(h, key));
function bindResultActions(s, key, build) {
  const back = () => testEnv.show(key, build);
  const view = sheetViews.get(history.state?.vdohEntry);
  if (view) view.restore = back;
  testEnv.bindRecs(s, back);
  const h = $('[data-help]', s); if (h) h.addEventListener('click', () => testEnv.help());
  $('[data-again]', s).addEventListener('click', () => openTest(key));
}
function ensureAva() {
  if (document.getElementById('ava')) return;
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${AVA_SYMBOL}</svg>`);
}
function runTest(host, key) {
  ensureAva();
  const T = TESTS[key], off = T.pre ? 1 : 0;
  const nav = {
    entry: history.state?.vdohEntry, starting: false, originY: trail.originY,
    cleanup: () => null,
    restore(view) {
      testEnv.show(key, h => {
        shell.nav = nav; nav.entry = history.state?.vdohEntry;
        return view.render(h);
      }, nav);
    }
  };
  shell.nav = nav;
  const pills = opts => opts.map(([label], i) => `<button class="pill" type="button" data-v="${i}" style="--k:${i}">${esc(label)}</button>`).join('');
  const play = (h, picks0, fresh) => {
    let picks = picks0.slice(), timer = null, reserved = 0;
    const ctx = () => (T.pre && picks.length ? { pre: T.pre.a[picks[0]][1] } : {});
    const answers = () => picks.slice(off).map(i => T.scale[i][1]);
    const list = () => (T.itemsFor ? T.itemsFor(ctx()) : T.items);
    const steps = () => off + list().length;
    const question = k => (T.pre && k === 0 ? { q: T.pre.q, opts: T.pre.a } : { q: list()[k - off].q, opts: T.scale });
    const s = screen(h, `<div class="chat-screen"><h2 class="sr-only" data-focus>${esc(T.title)}</h2><div class="chat" data-log></div><p class="sr-only" data-say aria-live="polite" aria-atomic="true"></p>
      <div class="chat-dock"><p class="chat-count" data-count aria-hidden="true"></p><div class="answers" data-ans role="group" tabindex="-1"></div><p class="chat-tip">Передумалось? Нажми на свой ответ</p></div></div>`);
    const log = $('[data-log]', s), ans = $('[data-ans]', s), say = $('[data-say]', s), count = $('[data-count]', s);
    const keepFocus = () => { if (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected || s.contains(document.activeElement)) ans.focus({ preventScroll: true }); };
    const holdHeight = () => { reserved = Math.max(reserved, ans.offsetHeight); ans.style.minHeight = reserved + 'px'; };
    const scrollEnd = (behavior = 'smooth') => requestAnimationFrame(() => scrollToEnd(behavior));
    const bot = (html, cls = '') => {
      const cont = log.lastElementChild && log.lastElementChild.classList.contains('msg') && !log.lastElementChild.classList.contains('me');
      log.insertAdjacentHTML('beforeend', botMsg(html, cont, cls));
    };
    const mine = (k, label) => log.insertAdjacentHTML('beforeend', `<div class="msg me" data-k="${k}"><button class="bubble" type="button" aria-label="Изменить ответ: ${esc(label)}">${esc(label)}</button></div>`);
    const showOptions = k => {
      const { q, opts } = question(k);
      bot(esc(q));
      ans.setAttribute('aria-label', q);
      ans.innerHTML = pills(opts);
      holdHeight();
      $$('[data-v]', ans).forEach(b => b.addEventListener('click', () => answer(k, +b.dataset.v)));
      say.textContent = `Вопрос ${k + 1} из ${steps()}. ${q}`;
      count.textContent = k ? `Вопрос ${k + 1} из ${steps()}` : '';
    };
    function ask(k) {
      clearTimeout(timer);
      ans.innerHTML = '';
      if (k >= steps()) { finish(); return; }
      setProgress(k / steps());
      log.insertAdjacentHTML('beforeend', `<div class="msg cont" data-typing aria-hidden="true">${AVA}<div class="bubble typing"><i></i><i></i><i></i></div></div>`);
      const prev = log.querySelector('[data-typing]').previousElementSibling;
      if (!prev || prev.classList.contains('me')) log.querySelector('[data-typing]').classList.remove('cont');
      scrollEnd();
      timer = setTimeout(() => {
        const t = log.querySelector('[data-typing]'); if (t) t.remove();
        showOptions(k);
        scrollEnd();
      }, 480);
    }
    function answer(k, i) {
      picks = picks.slice(0, k); picks[k] = i;
      const label = question(k).opts[i][0];
      ans.focus({ preventScroll: true });
      ans.innerHTML = ''; ans.removeAttribute('aria-label');
      mine(k, label);
      vib(10);
      if (k + 1 < steps()) { const snap = picks.slice(); practiceCheckpoint(`q${k + 1}`, hh => play(hh, snap, false)); }
      ask(k + 1);
    }
    log.addEventListener('click', e => {
      const m = e.target.closest('.msg.me'); if (!m) return;
      const k = +m.dataset.k, n = picks.length;
      if (n > k && sheetViews.get(history.state?.vdohEntry)?.practice === nav) { history.go(k - n); return; }
      clearTimeout(timer);
      const nodes = [...log.children];
      nodes.slice(nodes.indexOf(m) - 1).forEach(x => x.remove());
      picks = picks.slice(0, k);
      showOptions(k);
      keepFocus();
      setProgress(k / steps());
      scrollEnd();
    });
    function finish() {
      setProgress(1);
      count.textContent = '';
      bot('Спасибо. Смотрим, что получилось.');
      scrollEnd();
      timer = setTimeout(() => testResult(h, key, answers(), ctx()), 900);
    }
    ans.style.visibility = 'hidden';
    [...(T.pre ? [T.pre.a] : []), T.scale].forEach(opts => { ans.innerHTML = pills(opts); holdHeight(); });
    ans.innerHTML = ''; ans.style.visibility = '';
    if (!fresh) log.classList.add('still');
    bot(esc(T.hello));
    picks.forEach((i, j) => { const { q, opts } = question(j); bot(esc(q)); mine(j, opts[i][0]); });
    if (fresh) ask(0);
    else {
      setProgress(picks.length / steps());
      showOptions(picks.length);
      keepFocus();
      scrollEnd('instant');
      requestAnimationFrame(() => requestAnimationFrame(() => log.classList.remove('still')));
    }
    return () => clearTimeout(timer);
  };
  practiceCheckpoint('q0', h => play(h, [], false));
  return play(host, [], true);
}

function testResult(host, key, vals, ctx, replace) {
  const T = TESTS[key];
  const R = T.result(vals, ctx);
  if (replace === undefined && (Results.all()[key] || []).length >= 12) {
    const entry = history.state?.vdohEntry;
    askConfirm(RESULT_LIMIT_TEXT, 'Заменить старейший').then(yes => { if (testEnv.isOpen() && history.state?.vdohEntry === entry) testResult(host, key, vals, ctx, yes); });
    return;
  }
  practiceCheckpoint('result', () => null);
  const prev = Results.last(key);
  const saved = { t: Results.add(key, R.value, replace) };
  testEnv.changed();
  const items = T.itemsFor ? T.itemsFor(ctx) : T.items;
  const maxV = Math.max(...T.scale.map(x => x[1]));
  const bad = vals.map((v, k) => {
    const it = items[k];
    let b = v / maxV;
    if (T.good) b = 1 - b;
    if (it.rev) b = 1 - b;
    return { k, b, it };
  }).filter(x => x.b >= .5).sort((a, b) => b.b - a.b);
  const seen = new Set(), recs = [];
  bad.forEach(({ it }) => it.rec.forEach(id => { const p = testEnv.practice(id); if (recs.length < 3 && !seen.has(id) && p && !testEnv.hidden(id)) { seen.add(id); recs.push({ ...p, why: it.why }); } }));
  if (!recs.length) FALLBACK_RECS.forEach(id => { const p = testEnv.practice(id); if (p && !testEnv.hidden(id)) recs.push({ ...p, why: 'чтобы навык был под рукой' }); });
  const C = 2 * Math.PI * 80;
  const lvl = R.level;
  const delta = prev ? R.value - prev.v : null;
  const histTxt = prev ? `В прошлый раз, ${fmtDate(prev.t)}: <b>${prev.v}</b>, сейчас <b>${R.value}</b>. ${delta === 0 ? 'Без изменений.' : (T.good ? delta > 0 : delta < 0) ? 'Стало легче.' : 'Стало тяжелее — это важно заметить.'}` : '';
  const s = screen(host, `
      <p class="q-period"><span>Результат</span><span>${esc({ 'две недели': 'за последние две недели', 'месяц': 'за последний месяц', 'в целом': 'в целом' }[T.horizon] || '')}</span></p>
      <div class="res-ring" role="img" aria-label="${R.big} ${esc(R.unit)}">
        <svg viewBox="0 0 200 200"><circle class="bg" cx="100" cy="100" r="80"/><circle class="fg" cx="100" cy="100" r="80" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg>
        <div class="res-num"><b>${R.big}</b><span>${esc(R.unit)}</span></div>
      </div>
      <h2 class="sh-h res-title" data-focus>${esc(lvl.title)}</h2>
      <p class="sh-lead">${esc(lvl.text)}</p>
      ${R.parts && R.parts.length > 1 ? `<div class="res-parts">${R.parts.map(p => `<div class="res-part" style="--v:${p.value}"><span>${esc(p.label)}</span><b>${p.value}</b><i></i></div>`).join('')}</div>` : ''}
      ${histTxt ? `<p class="res-hist">${histTxt}</p>` : ''}
      ${lvl.care ? `<div class="care"><h3>Что стоит сделать</h3><p>${esc(lvl.care)}</p><button class="btn btn-primary btn-wide" type="button" data-help>Где получить помощь</button></div>` : ''}
      <section class="thist" data-thist></section>
      <h3 class="rec-h">${bad.length ? 'Что может помочь в моменте' : 'Пригодятся про запас'}</h3>
      ${recItemsHTML(recs)}
      <p class="sh-note" data-res-unsaved hidden>Этот результат не сохранён в историю.</p><p class="res-source">${esc(T.source)} Это не диагноз, а срез того, как проходят дни.<span data-res-kept hidden> Результат сохранён только на этом устройстве.</span></p>
      <div class="sh-actions">
        <button class="btn btn-ghost btn-wide" type="button" data-again>Пройти заново</button>
        <a class="link-btn" href="/testy/">Другие тесты</a>
        <button class="link-btn res-del" type="button" data-res-del hidden>Удалить этот результат</button>
      </div>`);
  bindResultHistory(s, key, saved);
  requestAnimationFrame(() => requestAnimationFrame(() => $('.fg', s).setAttribute('stroke-dashoffset', (C * (1 - clamp01(R.ring))).toFixed(1))));
  if (Snd.on) AudioKit.chime(523.25, { gain: .07 });
  bindResultActions(s, key, h => testResultStatic(h, key, vals, ctx, R, prev, recs, bad.length, saved));
}

function testResultStatic(host, key, vals, ctx, R, prev, recs, hasBad, saved) {
  const T = TESTS[key], lvl = R.level, C = 2 * Math.PI * 80;
  const s = screen(host, `
      <div class="res-ring" role="img" aria-label="${R.big} ${esc(R.unit)}">
        <svg viewBox="0 0 200 200"><circle class="bg" cx="100" cy="100" r="80"/><circle class="fg" cx="100" cy="100" r="80" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - clamp01(R.ring))).toFixed(1)}"/></svg>
        <div class="res-num"><b>${R.big}</b><span>${esc(R.unit)}</span></div>
      </div>
      <h2 class="sh-h res-title" data-focus>${esc(lvl.title)}</h2>
      <p class="sh-lead">${esc(lvl.text)}</p>
      ${lvl.care ? `<div class="care"><h3>Что стоит сделать</h3><p>${esc(lvl.care)}</p><button class="btn btn-primary btn-wide" type="button" data-help>Где получить помощь</button></div>` : ''}
      <section class="thist" data-thist></section>
      <h3 class="rec-h">${hasBad ? 'Что может помочь в моменте' : 'Пригодятся про запас'}</h3>
      ${recItemsHTML(recs)}
      <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-again>Пройти заново</button><button class="link-btn res-del" type="button" data-res-del hidden>Удалить этот результат</button></div>`);
  bindResultHistory(s, key, saved);
  bindResultActions(s, key, h => testResultStatic(h, key, vals, ctx, R, prev, recs, hasBad, saved));
}
