import { $, $$, tapFocus } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { ease, esc, fmtTime } from '../core/format.js';
import { assetVersion, BREATH_WIDGET, descHTML, flowOf } from '../core/practice-format.js';
import { toast } from '../core/ui.js';
import { shell, trail } from '../shell/state.js';
import { askConfirm, closePop, openPop, pop, swipeDownClose } from '../core/popup.js';
import { atLimit, LIMIT_TEXT, withReplace } from '../core/limits.js';
import { setLabel, Snd, vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { ICON, OPT_ICON } from '../core/icons.js';
import { previousPracticeStep, screen, setPracticeCount, setProgress, sheet } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { bindSlider, forkHTML, pauseToggle, sliderHTML } from '../practice/controls.js';
import { figureSVG, FRONT_ZONES } from './shared-body.js';
import { decisionRecord, decisionText, FLOW_DONE, FLOW_EMPTY, FLOW_HOOK, FLOW_PRELOAD, flowState, hasContent, HOOK_KEY, POSE, SINGLE_RECORD, tpl } from './shared-flow.js';
import { RENDERERS } from './shared-render.js';
import { practiceEnv } from '../practice/env.js';
import { dayKey } from '../mine/dates.js';
import { EXERCISES } from '../../data/exercises.js';
import { exBreathDot, exFrameAt, exHint, exPlan } from '../../exercise-engine.js';
import { AudioKit } from '../../audio.js';

export function flow(p, host, done) {
  const F = flowOf(p), st = {}, hist = [], ownDraft = {}, owner = shell.nav, alive = () => shell.nav === owner && !sheet.hidden;
  p.runLength = F.length;
  if (FLOW_PRELOAD[p.id]) FLOW_PRELOAD[p.id](st);
  let stopT = null, timer = null, amb = null;
  const T = s => esc(tpl(s, st));
  const at = key => F.findIndex(x => x.key === key);
  const chipSets = {}, shuffled = {};
  const pickChips = (i, x) => {
    if (chipSets[i]) return chipSets[i];
    const list = [...x.chips];
    if (x.pick && x.pick < list.length) { for (let k = list.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [list[k], list[j]] = [list[j], list[k]]; } list.length = x.pick; }
    return chipSets[i] = list;
  };
  if (p.dim) sheet.classList.add('night');
  const syncAmb = on => { if (!p.ambient) return; if (on && !amb && AudioKit.ensure()) amb = AudioKit.relax(); else if (!on && amb) { amb.stop(); amb = null; } };
  Snd.listener = syncAmb; syncAmb(Snd.on);
  const clear = () => { if (stopT) { stopT(); stopT = null; } clearTimeout(timer); };
  const finishWith = (kind, saved) => done(FLOW_DONE[p.id] ? FLOW_DONE[p.id](st, kind, saved) : undefined);
  const next = (i, opt) => {
    const x = F[i];
    if (x.act) st.act = String(st[x.id] || '').trim();
    if (opt && opt.plus) Object.entries(opt.plus).forEach(([k, v]) => { st[k] = (Number(st[k]) || 0) + v; });
    if (!(opt && opt.go) && x.retBack && st.ret !== undefined) { const r = st.ret; delete st.ret; go(r, true); return; }
    const to = opt && opt.go ? opt.go : x.route ? x.route[1][st[x.route[0]]] || x.next : x.next;
    if (to === '@end') { clear(); finishWith('end'); return; }
    go(to ? at(to) : i + 1, true);
  };
  const backBtn = () => hist.length > 1 ? '<button class="link-btn" type="button" data-back>Назад</button>' : '';
  const bindBack = s => { const b = $('[data-back]', s); if (b) b.addEventListener('click', () => { hist.pop(); go(hist.pop(), true); }); };
  function go(i, push) {
    clear();
    if (i < 0 || i >= F.length) {
      finishWith('end'); return;
    }
    const x = F[i];
    if (st.ret === i) delete st.ret;
    if (x.skipIf && !st[x.skipIf]) { next(i); return; }
    if (x.skipFew) { const a = [].concat(st[x.skipFew] || []).filter(Boolean); if (a.length < 2) { st[x.id] = a[0] || ''; next(i); return; } }
    if (x.mark && !st[x.mark]) st[x.mark] = Date.now() + (Number(st.mins) || 20) * 60000;
    if (p.nightSteps) sheet.classList.toggle('night', !!x.night);
    if (push) hist.push(i);
    const path = [...hist];
    practiceCheckpoint('flow:' + i, () => { hist.splice(0, hist.length, ...path); go(i, false); });
    if (trail.restoring) { if (p.dim) sheet.classList.add('night'); Snd.listener = syncAmb; syncAmb(Snd.on); }
    setProgress(i / F.length);
    const K = RENDER[x.k] || RENDER.info;
    K(x, i);
    if (p.valve && !x.noValve && x.k !== 'summary') {
      const acts = $$('.sh-actions', host.lastElementChild), box = acts[acts.length - 1];
      if (box) {
        box.insertAdjacentHTML('beforeend', '<button class="link-btn" type="button" data-valve>Мне слишком тяжело</button>');
        $('[data-valve]', box).addEventListener('click', () => { st.ret = i; go(at('calm'), true); });
      }
    }
    if (p.steps && x.k !== 'summary') {
      const ql = x.quoteLabel || p.quoteLabel;
      const quote = x.quote && st[x.quote] ? `<blockquote class="voice-quote thought-quote"${ql ? ` data-label="${esc(ql)}"` : ''}>${esc(st[x.quote])}</blockquote>` : '';
      host.lastElementChild.insertAdjacentHTML('afterbegin', `<p class="q-period"><span>Шаг ${x.sn || i + 1} из ${x.sn ? p.stepsOf : F.length - 1}</span></p>${quote}`);
    }
    if (x.fork) host.lastElementChild.insertAdjacentHTML('afterbegin', forkHTML(x.fork === 'pick' ? st.pk : x.fork));
  }
  const chrome = (stage, t, secs) => `<div class="warm-stage">${stage}</div>
            <div class="warm-timer" role="timer" aria-label="Осталось в блоке"><b data-movement-left>${fmtTime(secs)}</b></div>
            <h2 class="warm-title" data-focus data-movement-title>${esc(t)}</h2>
            <p class="warm-hint" data-sub aria-live="polite"></p>
            <div class="warm-bar">
              <button class="warm-round" type="button" data-warm-exit aria-label="Выйти из практики"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
              <div class="warm-pill"><button class="warm-step" type="button" data-movement-prev aria-label="Предыдущий шаг">${ICON.prev}</button><button class="warm-main" type="button" data-pause aria-label="Пауза">${ICON.pause}</button><button class="warm-step" type="button" data-next aria-label="Дальше">${ICON.next}</button></div>
              <button class="warm-round" type="button" data-warm-info aria-label="Описание упражнения"><span aria-hidden="true">?</span></button>
            </div>`;
  const wire = (s, i, info) => {
    const pb = $('[data-pause]', s), ui = { paused: false };
    let resumeAfter = false;
    ui.set = v => { ui.paused = v; pauseToggle(pb, v); s.classList.toggle('movement-paused', v); };
    pb.addEventListener('click', () => ui.set(!ui.paused));
    $('[data-movement-prev]', s).addEventListener('click', previousPracticeStep);
    $('[data-next]', s).addEventListener('click', () => next(i));
    $('[data-warm-exit]', s).addEventListener('click', () => shell.exit());
    $('[data-warm-info]', s).addEventListener('click', () => {
      const { t, h } = info();
      resumeAfter = !ui.paused; ui.set(true);
      openPop(t, `<div class="warm-pop-text">${h}</div><button class="btn btn-ink btn-wide" type="button" data-warm-close>Закрыть</button>`, el => {
        el.classList.add('warm-pop');
        swipeDownClose(el);
        const close = $('[data-warm-close]', el);
        close.addEventListener('click', () => closePop());
        setTimeout(() => close.focus({ preventScroll: true }), 80);
      }, () => { pop.classList.remove('warm-pop'); if (resumeAfter && s.isConnected) ui.set(false); resumeAfter = false; });
    });
    return ui;
  };
  const RENDER = {
    ex(x, i) {
      const e = EXERCISES[x.ex], plan = exPlan(e), hint = exHint(e);
      const half = e.s / 2, swap = e.mid !== 'нет' && e.hint !== 0;
      const frames = (e.breath ? e.frames.slice(0, 1) : e.frames).map((f, k) => `<img src="/img/exercises/${f.k}.svg?v=${assetVersion()}" width="600" height="720" alt="" decoding="async" data-pose="${k}">`).join('');
      const s = screen(host, chrome(`<div class="warm-art" aria-hidden="true"><div class="warm-figure">${frames}</div>${e.breath ? BREATH_WIDGET : ''}</div>${hint.on ? `<div class="warm-badge" aria-hidden="true">${esc('Смени ' + hint.what)}</div>` : ''}`, e.n, e.s));
      s.classList.add('warm-screen');
      setPracticeCount(`${i + 1} / ${F.length}`);
      const sub = $('[data-sub]', s), left = $('[data-movement-left]', s), imgs = $$('.warm-figure img', s), badge = $('.warm-badge', s), dot = $('[data-breath-dot]', s);
      let elapsed = 0, lastPose = -1, lastBadge = null, crossed = false;
      const before = F.slice(0, i).reduce((n, row) => n + row.s, 0), total = F.reduce((n, row) => n + row.s, 0);
      sub.textContent = e.sd;
      const ui = wire(s, i, () => ({ t: e.n, h: descHTML(e.ld) }));
      const update = () => {
        const pose = e.breath ? 0 : exFrameAt(plan, elapsed * 1000);
        if (dot) dot.setAttribute('r', exBreathDot(e, elapsed));
        if (pose !== lastPose) { imgs.forEach((img, k) => img.classList.toggle('on', k === pose)); lastPose = pose; }
        if (badge) {
          const show = elapsed + 1e-7 >= hint.from && elapsed < hint.to - 1e-7;
          if (show !== lastBadge) { badge.classList.toggle('on', show); lastBadge = show; }
        }
        if (swap && !crossed && elapsed + 1e-7 >= half) { crossed = true; if (Snd.on && !ui.paused) AudioKit.chime(523.25, { gain: .06 }); }
        const label = fmtTime(e.s - elapsed); if (left.textContent !== label) left.textContent = label;
        setProgress((before + elapsed) / total);
      };
      update(); vib(25); if (Snd.on) AudioKit.chime(523.25, { gain: .06 });
      stopT = loop(dt => {
        if (ui.paused || document.hidden) return;
        elapsed = Math.min(e.s, elapsed + dt);
        if (elapsed + 1e-7 >= e.s) { vib([20, 60, 20]); next(i); return; }
        update();
      });
    },
    say(x, i) {
      const quotes = (x.quotes || (x.quote ? [{ t: x.quote, alt: x.quoteAlt, ifKey: x.quoteIf }] : [])).map(q => ({ src: q.src, t: tpl(q.ifKey && !st[q.ifKey] ? q.alt : q.t, st) })).filter(q => q.t);
      const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>${T(x.t)}</h2>${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}
            ${quotes.map((q, n) => `<div class="kind-card say-card">${q.src ? `<small class="say-src">${esc(q.src)}</small>` : ''}<p>${esc(q.t)}</p>${x.copy === false ? '' : `<button class="link-btn" type="button" data-say="${n}">Скопировать</button>`}</div>`).join('')}
            ${x.note ? `<p class="sh-note">${T(x.note)}</p>` : ''}
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>${esc(x.b || 'Дальше')}</button>${x.b2 ? `<button class="btn btn-ghost btn-wide" type="button" data-b2>${esc(x.b2.t)}</button>` : ''}${backBtn()}</div>`);
      $$('[data-say]', s).forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(quotes[+b.dataset.say].t); toast('Скопировано.'); } catch (e) { toast('Выдели текст и скопируй вручную.'); } }));
      $('[data-next]', s).addEventListener('click', () => next(i, x.plus ? { plus: x.plus } : undefined));
      const b2 = $('[data-b2]', s); if (b2) b2.addEventListener('click', () => next(i, { go: x.b2.go }));
      bindBack(s);
    },
    info(x, i) {
      const s = screen(host, `<h2 class="${x.big ? 'q-text flow-big' : 'sh-h sh-h-sm'}" data-focus>${T(x.t)}</h2>
            ${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}
            ${x.card ? `<div class="kind-card"><p>${T(x.card)}</p></div>` : ''}
            ${x.render && RENDERERS[x.render] ? RENDERERS[x.render](st, x) : ''}
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>${esc(x.b || 'Дальше')}</button>${x.help ? '<button class="btn btn-ghost btn-wide" type="button" data-help>Где получить помощь</button>' : ''}${backBtn()}</div>`);
      $('[data-next]', s).addEventListener('click', () => next(i)); bindBack(s);
      const hb = $('[data-help]', s); if (hb) hb.addEventListener('click', () => practiceEnv.help());
    },
    field(x, i) {
      const multi = (x.rows || 3) > 1;
      const chipList = x.chipsBy ? (x.chipsMap[st[x.chipsBy]] || x.chips) : x.chips;
      const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>${T(x.t)}</h2>${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}
            ${chipList ? `<div class="hint-chips" style="margin-top:14px">${chipList.map((c, n) => `<button class="hint-chip" type="button" data-c="${n}"${x.chipsMulti ? ' aria-pressed="false"' : ''}>${esc(c)}</button>`).join('')}</div>` : ''}
            <label class="sr-only" for="ff${i}">${T(x.t)}</label>
            ${multi ? `<textarea class="field" id="ff${i}" rows="${x.rows || 3}" placeholder="${T(x.ph || '')}"></textarea>`
          : `<input class="field field-line" id="ff${i}" ${x.num ? 'type="number" inputmode="numeric" min="0"' : 'type="text"'} autocomplete="off" placeholder="${T(x.ph || '')}">`}
            ${p.steps && F.findIndex(y => y.k === 'field') !== i ? '' : `<p class="privacy">${esc(x.privacy || 'Текст остаётся только на этом устройстве.')}</p>`}
            ${x.copyable ? '<button class="link-btn" type="button" data-copy>Скопировать</button>' : ''}
            ${x.warn ? `<p class="sh-note" data-warn hidden>${T(x.warn.t)}</p>` : ''}
            ${x.note ? `<p class="sh-note">${T(x.note)}</p>` : ''}
            ${x.when ? `<h3 class="mini-h">${T(x.when.t)}</h3>${x.when.d ? `<p class="sh-note" style="margin-top:0">${T(x.when.d)}</p>` : ''}<div class="hint-chips" role="group" aria-label="${esc(x.when.t)}">${x.when.opts.map((c, n) => `<button class="hint-chip" type="button" data-w="${n}" aria-pressed="false">${esc(c)}</button>`).join('')}<button class="hint-chip" type="button" data-w="own" aria-pressed="false">${esc(x.when.own)}…</button></div><input class="field field-line" type="text" maxlength="40" autocomplete="off" data-when-own aria-label="${esc(x.when.own)}" hidden>` : ''}
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>${esc(x.b || 'Дальше')}</button>
              ${x.help ? '<button class="btn btn-ghost btn-wide" type="button" data-help>Где получить помощь</button>' : ''}${x.optional ? `<button class="btn btn-ghost btn-wide" type="button" data-skip>${esc(x.optional)}</button>` : ''}${backBtn()}</div>`);
      const f = $(`#ff${i}`, s), nx = $('[data-next]', s);
      if (x.prefill) { const auto = tpl(x.prefill, st); f.value = st[x.id] === undefined || st[x.id] === st[x.id + '_auto'] ? auto : st[x.id]; st[x.id + '_auto'] = auto; }
      else f.value = st[x.id] || '';
      const parts = () => f.value.split(',').map(v => v.trim()).filter(Boolean);
      const mark = () => { if (!x.chipsMulti) return; const cur = parts().map(v => v.toLowerCase()); $$('[data-c]', s).forEach(b => b.setAttribute('aria-pressed', String(cur.includes(chipList[+b.dataset.c].toLowerCase())))); };
      const wn = $('[data-warn]', s), wre = x.warn ? new RegExp(x.warn.re, 'i') : null;
      const upd = () => { st[x.id] = f.value; nx.disabled = !f.value.trim(); mark(); if (wn) wn.hidden = !wre.test(f.value); };
      f.addEventListener('input', upd); upd();
      if (!multi) f.addEventListener('keydown', e => { if (e.key === 'Enter' && f.value.trim()) nx.click(); });
      $$('[data-c]', s).forEach(b => b.addEventListener('click', () => {
        const chip = chipList[+b.dataset.c];
        if (x.chipsMulti) { const list = parts(), at = list.findIndex(v => v.toLowerCase() === chip.toLowerCase()); if (at >= 0) list.splice(at, 1); else list.push(chip); f.value = list.join(', '); }
        else if (x.chipsAdd) f.value = (f.value.trim() ? f.value.replace(/\s+$/, '') + '\n' : '') + chip + x.chipsAdd;
        else f.value = chip;
        upd(); tapFocus(f);
      }));
      const cp = $('[data-copy]', s);
      if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(f.value); toast('Скопировано.'); } catch (e) { toast('Выдели текст и скопируй вручную.'); } });
      if (x.when) {
        const wid = x.when.id, wl = x.when.opts, wb = $$('[data-w]', s), wo = $('[data-when-own]', s);
        let ownOpen = !!st[wid] && !wl.includes(st[wid]);
        const wmark = () => {
          const v = st[wid] || '';
          wb.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === 'own' ? ownOpen : !ownOpen && wl[+b.dataset.w] === v)));
          wo.hidden = !ownOpen;
        };
        wo.value = ownOpen ? st[wid] : '';
        wb.forEach(b => b.addEventListener('click', () => {
          if (b.dataset.w === 'own') { ownOpen = !ownOpen; st[wid] = ownOpen ? wo.value.trim() : ''; wmark(); if (ownOpen) tapFocus(wo); return; }
          const v = wl[+b.dataset.w];
          ownOpen = false; st[wid] = st[wid] === v ? '' : v; wmark();
        }));
        wo.addEventListener('input', () => { st[wid] = wo.value.trim(); });
        wo.addEventListener('keydown', e => { if (e.key === 'Enter' && !nx.disabled) nx.click(); });
        wmark();
      }
      nx.addEventListener('click', () => { st[x.id] = f.value.trim(); next(i); });
      const sk = $('[data-skip]', s); if (sk) sk.addEventListener('click', () => { st[x.id] = ''; next(i, x.skipTo ? { go: x.skipTo } : undefined); });
      const hb = $('[data-help]', s); if (hb) hb.addEventListener('click', () => practiceEnv.help());
      bindBack(s);
    },
    choice(x, i) {
      let opts = (x.from ? (st[x.from] || []).filter(Boolean) : x.opts).map(o => typeof o === 'string' ? { t: o } : o).filter(o => !(o.hideIf && st[o.hideIf]));
      if (x.pcFrom) opts = opts.map(o => { const c = (st[x.pcFrom] || {})[o.t] || {}, d = [c.p && 'Плюсы: ' + c.p, c.m && 'Минусы: ' + c.m].filter(Boolean).join(' · '); return d ? { ...o, d } : o; });
      if (x.plan && Array.isArray(st[x.plan]) && st[x.plan].length) {
        const mine = o => st[x.plan].includes(o.t);
        opts = [...opts.filter(mine).map(o => ({ ...o, d: [o.d, 'из твоего плана'].filter(Boolean).join(' · ') })), ...opts.filter(o => !mine(o))];
      }
      if (x.shuffle) {
        if (!shuffled[i]) { const l = [...opts]; for (let k = l.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } shuffled[i] = l; }
        opts = shuffled[i];
      }
      const sel = new Set([].concat(st[x.id] || []));
      const s = screen(host, `${x.feedback ? `<h2 class="exp-h" data-focus>${T(x.t)}</h2><div class="kind-card say-card exp-scene"><p>${T(x.d)}</p></div>` : `<h2 class="sh-h sh-h-sm" data-focus>${T(x.t)}</h2>${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}`}
            <div class="opts${x.grid ? ' opts-grid' : ''}${x.iconTop ? ' opts-icons' : ''}">${opts.map((o, n) => `<button class="opt opt-in${sel.has(o.t) ? ' sel' : ''}" type="button" data-o="${n}" style="--k:${n}" ${x.multi || x.feedback ? `aria-pressed="${sel.has(o.t)}"` : ''}>
              ${o.icon && OPT_ICON[o.icon] ? `<svg class="opt-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OPT_ICON[o.icon]}</svg>` : ''}<span>${esc(o.t)}${o.d ? `<small class="opt-d">${esc(o.d)}</small>` : ''}</span></button>`).join('')}
              ${x.own ? `<button class="opt opt-in opt-own" type="button" data-own style="--k:${opts.length}"><span>${esc(x.own)}…</span></button>` : ''}</div>
            ${x.own ? `<div class="own-row" data-own-row ${ownDraft[i] !== undefined ? '' : 'hidden'} style="margin-top:10px"><label class="sr-only" for="own${i}">${esc(x.own)}</label><input class="field field-line" id="own${i}" type="text" autocomplete="off" placeholder="Своими словами"><button class="btn btn-primary" type="button" data-own-ok disabled>Готово</button></div>` : ''}
            ${x.feedback ? '<div class="exp-fb" data-fb hidden aria-live="polite"><h3 class="mini-h">Что получилось</h3><p class="sh-lead" data-fb-text></p></div>' : ''}
            ${x.note ? `<p class="sh-note">${T(x.note)}</p>` : ''}
            <div class="sh-actions">${x.multi ? '<button class="btn btn-primary btn-wide" type="button" data-next>Дальше</button>' : x.feedback ? '<button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>' : ''}${x.optional ? `<button class="btn btn-ghost btn-wide" type="button" data-skip>${esc(x.optional)}</button>` : ''}${backBtn()}</div>`);
      const nx = x.feedback ? null : $('[data-next]', s);
      const upd = () => { if (nx) nx.disabled = !sel.size; };
      const fbBox = x.feedback ? $('[data-fb]', s) : null, fbNext = x.feedback ? $('[data-next]', s) : null;
      const fbShow = o => {
        $$('[data-o]', s).forEach(y => { const on = opts[+y.dataset.o] === o; y.classList.toggle('sel', on); y.setAttribute('aria-pressed', String(on)); });
        $('[data-fb-text]', s).textContent = o.set.fb;
        fbBox.hidden = false; fbNext.disabled = false;
      };
      const fbChosen = () => opts.find(o => o.t === st[x.id]);
      if (x.feedback) {
        if (fbChosen()) fbShow(fbChosen());
        fbNext.addEventListener('click', () => { const o = fbChosen(); if (o) next(i, o); });
      }
      const sk = $('[data-skip]', s); if (sk) sk.addEventListener('click', () => { st[x.id] = x.multi ? [] : ''; st[x.id + 'Q'] = ''; next(i, x.skipTo ? { go: x.skipTo } : undefined); });
      $$('[data-o]', s).forEach(b => b.addEventListener('click', () => {
        const o = opts[+b.dataset.o];
        if (x.multi) {
          if (sel.has(o.t)) sel.delete(o.t); else { if (x.max && sel.size >= x.max) { toast(`Можно выбрать до ${x.max}.`); return; } sel.add(o.t); }
          b.classList.toggle('sel', sel.has(o.t)); b.setAttribute('aria-pressed', String(sel.has(o.t))); st[x.id] = [...sel];
          if (opts.some(o => o.q)) st[x.id + 'Q'] = opts.filter(o => o.q && sel.has(o.t)).map(o => o.q).join(' ');
          upd(); return;
        }
        if (x.feedback) { vib(10); st[x.id] = o.t; fbShow(o); fbBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
        b.classList.add('sel'); vib(10);
        st[x.id] = o.t; if (o.set) Object.assign(st, o.set);
        clearTimeout(timer); timer = setTimeout(() => next(i, o), 240);
      }));
      if (nx) nx.addEventListener('click', () => { st[x.id] = [...sel]; next(i); });
      const ob = $('[data-own]', s);
      if (ob) {
        const row = $('[data-own-row]', s), inp = $('input', row), ok = $('[data-own-ok]', row);
        inp.value = ownDraft[i] || ''; ok.disabled = !inp.value.trim();
        ob.addEventListener('click', () => { ownDraft[i] = inp.value; ob.classList.add('sel'); row.hidden = false; inp.focus(); });
        inp.addEventListener('input', () => { ownDraft[i] = inp.value; ok.disabled = !inp.value.trim(); });
        const go = () => { if (!inp.value.trim()) return; st[x.id] = inp.value.trim(); if (x.multi) st[x.id] = [...sel, inp.value.trim()]; next(i); };
        ok.addEventListener('click', go);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      }
      upd(); bindBack(s);
    },
    scale(x, i) {
      const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>${T(x.t)}</h2>${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}
            <div style="margin-top:22px">${sliderHTML(tpl(x.t, st), st[x.id] ?? null, x.lo, x.hi)}</div>
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next${st[x.id] == null ? ' disabled' : ''}>Дальше</button>${backBtn()}</div>`);
      const nx = $('[data-next]', s);
      bindSlider(s, v => { st[x.id] = v; vib(10); nx.disabled = false; });
      nx.addEventListener('click', () => next(i));
      bindBack(s);
    },
    lines(x, i) {
      const v = st[x.id] || [], chips = x.chips ? pickChips(i, x) : null;
      const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>${T(x.t)}</h2>${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}
            <div class="lines">${Array.from({ length: x.n }, (_, n) => `<label class="line-row"><span>${n + 1}</span><input class="field field-line" type="text" autocomplete="off" data-l="${n}"${x.max ? ` maxlength="${x.max}"` : ''} placeholder="${esc((x.ph || [])[n] || '')}"></label>`).join('')}</div>
            ${chips ? `<div class="hint-chips lines-chips" role="group" aria-label="Подсказки">${chips.map((c, n) => `<button class="hint-chip" type="button" data-c="${n}">${esc(c)}</button>`).join('')}</div>` : ''}
            <p class="privacy">${esc(x.privacy || 'Текст остаётся только на этом устройстве.')}</p>
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>Дальше</button>${backBtn()}</div>`);
      const ins = $$('[data-l]', s), nx = $('[data-next]', s), cb = $$('[data-c]', s);
      ins.forEach((f, n) => { f.value = v[n] || ''; });
      const upd = () => {
        const filled = ins.filter(f => f.value.trim()).length;
        nx.disabled = filled < (x.min ?? 1);
        if (x.empty) nx.textContent = filled ? 'Дальше' : x.empty;
        cb.forEach(b => { b.disabled = filled === ins.length; });
      };
      ins.forEach((f, n) => { f.addEventListener('input', () => { st[x.id] = ins.map(f => f.value); upd(); }); f.addEventListener('keydown', e => { if (e.key === 'Enter') (ins[n + 1] || nx).focus(); }); });
      cb.forEach(b => b.addEventListener('click', () => {
        const f = ins.find(f => !f.value.trim()); if (!f) return;
        f.value = chips[+b.dataset.c];
        st[x.id] = ins.map(f => f.value); upd(); tapFocus(f);
      }));
      upd();
      nx.addEventListener('click', () => { st[x.id] = ins.map(f => f.value.trim()); next(i); });
      bindBack(s);
    },
    melt(x, i) {
      const clip = v => x.clip && v.length > x.clip ? v.slice(0, x.clip).trimEnd() + '…' : v;
      const own = [].concat(st[x.from] || []).map(v => String(v || '').trim()).filter(Boolean).slice(0, x.n).map(clip);
      const texts = [...own, ...(x.fill || []).slice(own.length)].slice(0, x.n);
      const lead = x.lead || { word: 'Приготовься', sub: 'прочитай мысли, скоро они начнут таять' };
      const LEAD = 4, IN = 4, OUT = 6, CYC = IN + OUT, total = LEAD + CYC * texts.length;
      const s = screen(host, `<div class="melt" aria-hidden="true"><div class="melt-sky">${texts.map((t, k) => `<span class="melt-pill melt-p${k}">${esc(t)}</span>`).join('')}</div><div class="flow-orb melt-orb"><i></i><b></b></div></div>
            <div class="run-text"><h2 class="run-title" data-focus data-word aria-live="polite">${esc(lead.word)}</h2><p class="run-sub" data-sub>${esc(lead.sub)}</p></div>
            <div class="melt-count"><span class="melt-dots" aria-hidden="true">${texts.map(() => '<u></u>').join('')}</span><span data-cnt>Выдох 1 из ${texts.length}</span></div>
            <div class="run-controls">
              <button class="icon-btn" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
              <button class="icon-btn" type="button" data-next aria-label="Пропустить">${ICON.next}</button>
            </div>
            <div class="sh-actions" style="padding-top:12px">${backBtn()}</div>`);
      const pills = $$('.melt-pill', s), orb = $('.melt-orb b', s), word = $('[data-word]', s), sub = $('[data-sub]', s), cnt = $('[data-cnt]', s), dots = $$('.melt-dots u', s), pb = $('[data-pause]', s);
      let t = 0, paused = false, phase = '';
      pb.addEventListener('click', () => { paused = !paused; pauseToggle(pb, paused); });
      $('[data-next]', s).addEventListener('click', () => next(i));
      bindBack(s);
      vib(25);
      stopT = loop(dt => {
        if (paused || document.hidden) return;
        t += dt;
        if (t >= total) { vib([20, 60, 20]); next(i); return; }
        const isLead = t < LEAD, u = Math.max(0, t - LEAD);
        const c = Math.floor(u / CYC), w = u - c * CYC, inh = w < IN;
        orb.style.transform = `scale(${(.7 + 1.5 * (isLead ? 0 : inh ? ease(w / IN) : 1 - ease((w - IN) / OUT))).toFixed(3)})`;
        const key = isLead ? 'lead' : c + (inh ? 'i' : 'o');
        if (key !== phase) {
          phase = key;
          if (isLead) { word.textContent = lead.word; sub.textContent = lead.sub; }
          else {
            word.textContent = inh ? 'Вдох' : 'Выдох';
            sub.textContent = inh ? 'через нос, на четыре счёта' : 'медленно ртом, на шесть счётов';
            cnt.textContent = `Выдох ${c + 1} из ${texts.length}`;
            dots.forEach((d, k) => d.classList.toggle('on', k < c || (k === c && !inh)));
            if (!inh) vib(12);
            if (Snd.on) AudioKit.chime(inh ? 523.25 : 392, { gain: .04 });
          }
        }
        const step = isLead ? -1 : c * 2 + (inh ? 0 : 1), part = inh ? w / IN : (w - IN) / OUT;
        pills.forEach((el, k) => {
          const q = k < step ? 1 : k > step ? 0 : ease(part);
          if (q >= 1) { el.style.opacity = '0'; return; }
          const bob = Math.sin(t * .9 + k * 2.1) * 4;
          el.style.opacity = (1 - q * 1.05).toFixed(3);
          el.style.filter = q ? `blur(${(q * 14).toFixed(1)}px)` : 'none';
          el.style.transform = `translateY(${(bob - q * 46).toFixed(1)}px) scale(${(1 + q * .2).toFixed(3)})`;
        });
      });
    },
    proscons(x, i) {
      const list = (st[x.from] || []).filter(Boolean), v = st[x.id] || {};
      const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>${T(x.t)}</h2>${x.d ? `<p class="sh-lead">${T(x.d)}</p>` : ''}
            <div class="pc-list">${list.map((o, n) => `<div class="pc${n ? '' : ' open'}"><button class="pc-head" type="button" data-pc="${n}" aria-expanded="${n ? 'false' : 'true'}" aria-controls="pcb${n}"><span>${esc(o)}</span><i class="pc-mark" aria-hidden="true"></i></button>
              <div class="pc-body" id="pcb${n}"${n ? ' hidden' : ''}><input class="field field-line" data-p="${n}" placeholder="плюсы" aria-label="${esc(o)}: плюсы" autocomplete="off"><input class="field field-line" data-m="${n}" placeholder="минусы" aria-label="${esc(o)}: минусы" autocomplete="off"></div></div>`).join('')}</div>
            <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>Дальше</button>${backBtn()}</div>`);
      list.forEach((o, n) => { $(`[data-p="${n}"]`, s).value = (v[o] || {}).p || ''; $(`[data-m="${n}"]`, s).value = (v[o] || {}).m || ''; });
      const save = () => { const r = {}; list.forEach((o, n) => { r[o] = { p: $(`[data-p="${n}"]`, s).value, m: $(`[data-m="${n}"]`, s).value }; }); st[x.id] = r; };
      const mark = () => $$('.pc', s).forEach((c, n) => c.classList.toggle('filled', !!($(`[data-p="${n}"]`, s).value.trim() || $(`[data-m="${n}"]`, s).value.trim())));
      $$('[data-p], [data-m]', s).forEach(f => f.addEventListener('input', () => { save(); mark(); }));
      $$('[data-pc]', s).forEach(b => b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') !== 'true';
        $$('[data-pc]', s).forEach(y => { const on = y === b && open; y.setAttribute('aria-expanded', String(on)); y.parentNode.classList.toggle('open', on); $('.pc-body', y.parentNode).hidden = !on; });
        if (open) tapFocus($('input', b.parentNode));
      }));
      mark();
      $('[data-next]', s).addEventListener('click', () => { save(); next(i); });
      bindBack(s);
    },
    timer(x, i) {
      let art = '';
      if (x.fig) art = `<div class="fig-wrap fig-flow">${figureSVG({ zones: x.fig === 'all' ? FRONT_ZONES : [x.fig] })}</div>`;
      else if (x.pose) art = `<svg class="pose${x.breathe ? ' breathe' : ''}" viewBox="0 0 200 120" aria-hidden="true"><path class="floor" d="M8 104h184"/>${POSE[x.pose]}</svg>`;
      else if (x.countdown) art = '<div class="cd-num" data-cd aria-hidden="true"></div>';
      else if (x.pulse && x.t.includes('{{')) art = `<div class="pulse-word" aria-hidden="true">${T(x.t)}</div>`;
      else art = `<div class="flow-orb${x.breathe ? ' breathe' : ''}${x.glow ? ' glow' : ''}${x.pulse ? ' pulse' : ''}${x.freeze ? ' freeze' : ''}" aria-hidden="true"><i></i><b></b></div>`;
      const C = 2 * Math.PI * 22;
      const s = screen(host, `${art}
            <div class="run-text"><h2 class="run-title" data-focus aria-live="polite">${T(x.t)}</h2><p class="run-sub" data-sub>${T(x.d)}</p></div>
            <div class="run-controls">
              <button class="icon-btn" type="button" data-pause aria-label="Пауза">${ICON.pause}</button>
              <span class="mini-ring" aria-hidden="true"><svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="22" class="bg"/><circle cx="25" cy="25" r="22" class="fg" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="0"/></svg><b data-left></b></span>
              <button class="icon-btn" type="button" data-next aria-label="Дальше">${ICON.next}</button>
            </div>
            <div class="sh-actions" style="padding-top:12px">${backBtn()}</div>`);
      if (x.fig) $$('.fig-flow .zone', s).forEach(z => { z.removeAttribute('tabindex'); z.removeAttribute('role'); z.removeAttribute('aria-label'); z.classList.toggle('on', x.fig === 'all' || z.dataset.z === x.fig || (x.fig === 'arms' && z.dataset.z === 'hands')); });
      const left = $('[data-left]', s), ring = $('.mini-ring .fg', s), sub = $('[data-sub]', s), cd = $('[data-cd]', s), pb = $('[data-pause]', s);
      let t = 0, paused = false, tipK = -1, beat = 0, side = 0;
      pb.addEventListener('click', () => { paused = !paused; pauseToggle(pb, paused); });
      $('[data-next]', s).addEventListener('click', () => next(i));
      bindBack(s);
      vib(25); if (Snd.on) AudioKit.chime(523.25, { gain: .06 });
      stopT = loop(dt => {
        if (paused) return;
        t += dt;
        const rem = x.s - t;
        if (rem <= 1e-7) { vib([20, 60, 20]); next(i); return; }
        const txt = x.s >= 60 ? fmtTime(rem) : String(Math.ceil(rem));
        if (left.textContent !== txt) left.textContent = txt;
        if (cd && cd.textContent !== String(Math.ceil(rem))) { cd.textContent = Math.ceil(rem); cd.animate([{ transform: 'scale(1.3)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'ease-out' }); vib(30); }
        ring.setAttribute('stroke-dashoffset', (C * t / x.s).toFixed(1));
        if (x.tips) { const k = Math.floor(t / (x.s / x.tips.length)); if (k !== tipK && k < x.tips.length) { tipK = k; if (k) setLabel(sub, x.tips[k]); } }
        if (x.metro && Snd.on) { beat += dt; if (beat >= x.metro) { beat = 0; side ^= 1; AudioKit.tap(side ? .6 : -.6); } }
      });
    },
    candle(x, i) {
      const who = String(st.who || '').trim(), mem = String(st.mem || '').trim();
      const s = screen(host, `<button class="candle" type="button" data-light aria-label="Зажечь свечу"><span class="flame"><i></i></span><span class="wax"></span></button>
            <div class="run-text" aria-live="polite"><h2 class="run-title candle-title" data-focus data-ct></h2><p class="run-sub" data-cs></p></div>
            ${mem ? `<p class="candle-mem" data-mem>${esc(mem)}</p>` : ''}
            <div class="sh-actions"><button class="btn btn-ghost btn-wide candle-next" type="button" data-next>Дальше, когда захочется</button>${backBtn()}</div>`);
      const btn = $('[data-light]', s), title = $('[data-ct]', s), sub = $('[data-cs]', s);
      const show = lit => {
        s.classList.toggle('is-lit', lit);
        btn.classList.toggle('lit', lit);
        btn.setAttribute('aria-label', lit ? 'Свеча горит' : 'Зажечь свечу');
        title.textContent = lit ? who || 'Свеча горит' : x.t;
        sub.textContent = lit ? x.d : 'Коснись свечи.';
      };
      show(!!st.lit);
      if (st.lit) s.classList.add('is-next');
      btn.addEventListener('click', () => {
        if (st.lit) return;
        st.lit = 1; show(true); vib(15);
        if (Snd.on) AudioKit.chime(392, { gain: .05, dur: 3 });
        clearTimeout(timer); timer = setTimeout(() => s.classList.add('is-next'), 15000);
      });
      $('[data-next]', s).addEventListener('click', () => next(i)); bindBack(s);
    },
    summary(x, i, replace) {
      const fingerprint = JSON.stringify(st);
      const unsaved = () => {
        const retry = screen(host, '<h2 class="sh-h" data-focus>Запись не сохранена</h2><p class="sh-lead">Текущий ввод оставлен. Можно вернуться и изменить его или попробовать сохранить ещё раз.</p><div class="sh-actions"><button class="btn btn-primary btn-wide" data-retry>Попробовать снова</button>' + backBtn() + '</div>');
        $('[data-retry]', retry).addEventListener('click', () => RENDER.summary(x, i)); bindBack(retry);
      };
      if (!trail.restoring && ownDraft.savedSummary !== fingerprint && (!x.manual || ownDraft.wantSave)) {
        const single = SINGLE_RECORD[x.hook];
        if (single && !FLOW_EMPTY[x.hook]?.(st) && ownDraft.replaceOk === undefined && hasContent(jget(single.key, null))) {
          askConfirm(single.ask, 'Заменить').then(yes => { if (!alive()) return; if (yes) { ownDraft.replaceOk = true; RENDER.summary(x, i); } else unsaved(); });
          return;
        }
        const keys = [FLOW_EMPTY[x.hook]?.(st) ? null : HOOK_KEY[x.hook], x.save].filter(atLimit);
        if (keys.length && replace === undefined) { askConfirm(LIMIT_TEXT, 'Заменить старейшую').then(yes => { if (alive()) RENDER.summary(x, i, yes); }); return; }
        let saved = true;
        withReplace(replace ? keys : [], () => {
          if (x.hook && FLOW_HOOK[x.hook]) saved = FLOW_HOOK[x.hook](st) !== false;
          if (saved && x.save) saved = jset(x.save, [{ t: Date.now(), ...st }, ...jget(x.save, [])]);
        });
        if (!saved) { unsaved(); return; }
        ownDraft.savedSummary = fingerprint;
      }
      setProgress(1);
      const diff = x.diff ? st[x.diff[0]] - st[x.diff[1]] : null;
      const dText = x.dIf && !String([].concat(st[x.dIf] || []).join('')).trim() ? x.dAlt : x.d;
      const manualSaved = !!x.manual && ownDraft.savedSummary === fingerprint;
      const s = screen(host, `${x.bare ? '' : `<h2 class="sh-h sh-h-sm" data-focus>${T(x.tIf && !st[x.tIf] ? x.tAlt : x.t)}</h2>`}
            ${x.quote ? `<div class="kind-card"><p>${T(x.quote)}</p></div>` : ''}
            ${x.render && !x.renderAfter && RENDERERS[x.render] ? RENDERERS[x.render](st, x) : ''}
            ${dText ? `<p class="sh-lead">${T(dText)}</p>` : ''}
            ${x.render && x.renderAfter && RENDERERS[x.render] ? RENDERERS[x.render](st, x) : ''}
            ${diff !== null && !x.bare ? `<p class="res-hist">${diff > 0 ? 'Разница есть — и её сделал твой собственный разбор.' : 'Иногда разница приходит не сразу. Можно вернуться к этому позже.'}</p>` : ''}
            <div class="sh-actions">${x.links ? `${manualSaved ? '<p class="dp-saved">Сохранено в «Моё»</p><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>' : '<button class="btn btn-primary btn-wide" type="button" data-save>Сохранить в «Моё»</button>'}<div class="dp-links">${x.copy ? '<button class="link-btn" type="button" data-copy>Скопировать</button>' : ''}${manualSaved ? '' : '<button class="link-btn" type="button" data-done>Готово</button>'}</div>` : `
              ${x.copy ? '<button class="btn btn-ghost btn-wide" type="button" data-copy>Скопировать текст</button>' : ''}
              ${x.help ? '<button class="btn btn-ghost btn-wide" type="button" data-help>Где получить помощь</button>' : ''}
              ${x.manual ? `<button class="btn btn-primary btn-wide" type="button" data-save${manualSaved ? ' disabled' : ''}>${manualSaved ? 'Сохранено в «Моё»' : 'Сохранить в «Моё»'}</button><button class="btn btn-ghost btn-wide" type="button" data-done>Готово</button>` : '<button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>'}`}${backBtn()}</div>`);
      const sv = $('[data-save]', s);
      if (sv) sv.addEventListener('click', () => { ownDraft.wantSave = true; RENDER.summary(x, i); });
      const br = $('[data-bridge]', s);
      if (br) br.addEventListener('click', () => { flowState.seed = String(st.first || '').trim(); practiceEnv.open('start', { start: true, seed: flowState.seed }); });

      const cp = $('[data-copy]', s);
      $$('[data-diary]', s).forEach(a => a.addEventListener('click', e => { e.preventDefault(); practiceEnv.mine('/moe/diary/' + dayKey() + '/edit/'); }));
      if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(x.hook === 'decision' ? decisionText(decisionRecord(st)) : tpl(x.copy, st)); toast('Скопировано.'); } catch (e) { toast('Выдели текст и скопируй вручную.'); } });
      const h = $('[data-help]', s); if (h) h.addEventListener('click', () => practiceEnv.help());
      const mg = $('[data-mine-grief]', s); if (mg) mg.addEventListener('click', () => practiceEnv.mine('/moe/saved/grief_/'));
      practiceEnv.bind(s);
      $('[data-done]', s).addEventListener('click', () => {
        if (!x.manual) { if (x.done) finishWith(x.done); else done(); return; }
        if (manualSaved) { finishWith('plan', true); return; }
        askConfirm('План не сохранён. Выйти без сохранения?', 'Выйти').then(yes => { if (yes && alive()) finishWith('plan', false); });
      });
      bindBack(s);
    }
  };
  const startKey = flowState.start; flowState.start = null;
  go(startKey && at(startKey) >= 0 ? at(startKey) : 0, true);
  return () => { clear(); if (amb) { amb.stop(); amb = null; } sheet.classList.remove('night'); };
}
