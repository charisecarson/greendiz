import { $, $$ } from '../core/dom.js';
import { DRAW_NAMES, jget, jset, mineSave } from '../core/storage.js';
import { esc } from '../core/format.js';
import { toast } from '../core/ui.js';
import { askConfirm, closePop, openPop } from '../core/popup.js';
import { screen } from '../shell/view.js';
import { practiceEnv } from '../practice/env.js';
import { mineDate, mineDrawing } from '../mine/kit.js';
import { mineImage } from '../mine/valid.js';

export function draw(p, host, done) {
  const BASE = [['#1B1B1B', 'Графит'], ['#2B44D6', 'Ультрамарин'], ['#8C9BFF', 'Светло-синий'], ['#B7B0A4', 'Серый'], ['#D9534F', 'Красный'], ['#E8A33D', 'Охра'], ['#4E9A6B', 'Зелёный']];
  const PAPER = '#FFFDF9', DRAFT = 'vdoh-draw-draft', HEX = /^#[0-9a-f]{6}$/i;
  let customs = jget('vdoh-draw-colors', []).filter(c => typeof c === 'string' && HEX.test(c)).map(c => c.toLowerCase()).slice(-3);
  const swatch = ([c, n]) => `<button type="button" class="dc" data-c="${c}" aria-label="${n}" aria-pressed="false" style="--c:${c}"></button>`;
  const s = screen(host, `<div class="draw-box"><canvas role="img" aria-label="Холст для рисунка"></canvas><p class="draw-hint" data-hint>Нарисуй, как ощущается состояние: цветом, линиями, пятнами. Красиво получаться не должно.</p></div>
        <div class="draw-bar">
          <div class="draw-colors" data-colors></div>
          <div class="draw-tools">
            <div class="seg">${[3, 9, 22].map((w, k) => `<button type="button" data-w="${w}" aria-pressed="${k === 1}" aria-label="Толщина ${w}"><i style="width:${Math.min(18, w)}px;height:${Math.min(18, w)}px"></i></button>`).join('')}</div>
            <button type="button" class="dc er" data-c="erase" aria-label="Ластик" aria-pressed="false" style="--c:erase"></button>
            <button type="button" class="chip" data-fill>Залить фон</button>
            <button type="button" class="icon-btn sm" data-undo aria-label="Отменить последнее действие" title="Отменить" disabled><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
          </div>
        </div>
        <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>
          <button class="btn btn-ghost btn-wide" type="button" data-clear>Очистить</button></div>`);
  const box = $('.draw-box', s), cv = $('canvas', s), ctx = cv.getContext('2d'), hint = $('[data-hint]', s), undoBtn = $('[data-undo]', s), fillBtn = $('[data-fill]', s), colorsEl = $('[data-colors]', s);
  let color = BASE[0][0], width = 9, drawing = false, inked = false, dirty = false, bg = PAPER, pts = [], dpr = 1, W = 0, timer = 0;
  const snaps = [];
  const col = c => c === 'erase' ? bg : c;
  const paintColors = () => {
    colorsEl.innerHTML = BASE.map(swatch).join('') + customs.map(c => `<button type="button" class="dc" data-c="${c}" aria-label="Свой цвет ${c}" aria-pressed="false" style="--c:${c}"></button>`).join('') +
      `<label class="dc add" title="Добавить свой цвет"><span aria-hidden="true">+</span><input type="color" aria-label="Добавить свой цвет" value="${customs[customs.length - 1] || '#d6609b'}"></label>`;
    $('input[type=color]', colorsEl).addEventListener('change', e => {
      const c = String(e.target.value).toLowerCase(); if (!HEX.test(c)) return;
      if (!BASE.some(x => x[0].toLowerCase() === c) && !customs.includes(c)) { customs = [...customs, c].slice(-3); jset('vdoh-draw-colors', customs); }
      color = c; paintColors();
    });
    bindColors(); markColor();
  };
  const markColor = () => { $$('[data-c]', s).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c.toLowerCase() === color.toLowerCase()))); fillBtn.disabled = color === 'erase'; };
  const bindColors = () => $$('[data-c]', s).forEach(b => { b.onclick = () => { color = b.dataset.c; markColor(); }; });
  const syncUndo = () => { undoBtn.disabled = !snaps.length; };
  const snap = () => {
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0);
    snaps.push({ c, bg, inked }); if (snaps.length > 3) snaps.shift(); syncUndo();
  };
  const outSize = () => Math.max(1, Math.round(Math.min(800, cv.width)));
  const persist = () => {
    clearTimeout(timer); timer = 0;
    try {
      if (!inked || !dirty) { localStorage.removeItem(DRAFT); return; }
      const c = document.createElement('canvas'); c.width = c.height = outSize(); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
      localStorage.setItem(DRAFT, JSON.stringify({ t: Date.now(), bg, img: c.toDataURL('image/jpeg', .85) }));
    } catch (e) {}
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(persist, 700); };
  const touch = () => {
    inked = true; dirty = true; hint.hidden = true;
  };
  const fit = () => {
    const r = box.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    const old = W ? cv.toDataURL() : null;
    W = r.width; cv.width = W * dpr; cv.height = W * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, W);
    if (old) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, W, W); im.src = old; }
  };
  paintColors();
  const draft = jget(DRAFT, null), draftImg = draft && HEX.test(String(draft.bg)) ? mineImage(draft.img) : '';
  if (draftImg) bg = draft.bg.toLowerCase();
  fit();
  if (draftImg) {
    const im = new Image();
    im.onload = () => { if (inked) return; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, W); ctx.drawImage(im, 0, 0, W, W); inked = true; dirty = true; hint.hidden = true; toast('Незаконченный рисунок вернулся на холст.'); };
    im.src = draftImg;
  }
  const resizer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { const w = box.getBoundingClientRect().width; if (w && Math.abs(w - W) > 1) fit(); }) : null;
  if (resizer) resizer.observe(box);
  const pos = e => { const r = cv.getBoundingClientRect(), k = r.width ? W / r.width : 1; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  cv.addEventListener('pointerdown', e => {
    if (drawing) return;
    snap(); drawing = true; touch(); pts = [pos(e)]; cv.setPointerCapture(e.pointerId);
    ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], width / 2, 0, 6.283); ctx.fillStyle = col(color); ctx.fill();
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return;
    pts.push(pos(e));
    if (pts.length < 3) return;
    const [a, b, c] = pts.slice(-3);
    ctx.strokeStyle = col(color); ctx.lineWidth = width * (e.pressure && e.pointerType === 'pen' ? .5 + e.pressure : 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2); ctx.stroke();
  });
  const end = () => { if (!drawing) return; drawing = false; later(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $$('[data-w]', s).forEach(b => b.addEventListener('click', () => { width = +b.dataset.w; $$('[data-w]', s).forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
  fillBtn.addEventListener('click', () => {
    if (color === 'erase') return;
    snap(); bg = color; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, W); touch(); later();
  });
  undoBtn.addEventListener('click', () => {
    const x = snaps.pop(); if (!x) return;
    bg = x.bg; ctx.drawImage(x.c, 0, 0, W, W); inked = x.inked; hint.hidden = inked; dirty = true; syncUndo(); later();
  });
  $('[data-clear]', s).addEventListener('click', () => {
    if (!inked && bg === PAPER) return;
    snap(); bg = PAPER; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, W); inked = false; dirty = false; hint.hidden = false; persist();
  });
  const flush = () => { if (timer) persist(); };
  const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
  document.addEventListener('visibilitychange', onHide); window.addEventListener('pagehide', flush);
  const finalExtra = () => {
    const c2 = document.createElement('canvas'); c2.width = c2.height = outSize(); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height);
    const img = c2.toDataURL('image/jpeg', .85), st = { name: '', custom: false, text: '', saved: false };
    return {
      get html() {
        return `<figure class="draw-final"><img src="${mineImage(img)}" alt="Твой рисунок"></figure>
              <div class="draw-save"><h3 class="mini-h">Как назовёшь это состояние?</h3>
              <div class="tr-chips" role="group" aria-label="Название рисунка">${DRAW_NAMES.map(n => `<button type="button" class="chip" data-n="${n}" aria-pressed="${!st.custom && st.name === n}">${n}</button>`).join('')}<button type="button" class="chip" data-own-name aria-pressed="${st.custom}">Своё название</button></div>
              <input class="field field-line draw-own" type="text" maxlength="40" autocomplete="off" aria-label="Своё название" placeholder="Своё название" value="${esc(st.text)}"${st.custom ? '' : ' hidden'}>
              <button class="btn btn-primary btn-wide draw-save-btn" type="button" data-save${st.saved ? ' disabled' : ''}>${st.saved ? 'Сохранено' : 'Сохранить в «Моё»'}</button>
              <button class="btn btn-ghost btn-wide" type="button" data-all-drawings>Посмотреть все рисунки</button></div>`;
      },
      bind(f) {
        const own = $('.draw-own', f), save = $('[data-save]', f);
        $('[data-all-drawings]', f).addEventListener('click', () => practiceEnv.mine('/moe/saved/draw_/'));
        const mark = () => { $$('[data-n]', f).forEach(x => x.setAttribute('aria-pressed', String(!st.custom && x.dataset.n === st.name))); $('[data-own-name]', f).setAttribute('aria-pressed', String(st.custom)); own.hidden = !st.custom; };
        $$('[data-n]', f).forEach(b => b.addEventListener('click', () => { st.custom = false; st.name = st.name === b.dataset.n ? '' : b.dataset.n; mark(); }));
        $('[data-own-name]', f).addEventListener('click', () => { st.custom = !st.custom; if (st.custom) st.name = ''; mark(); if (st.custom) own.focus(); });
        own.addEventListener('input', () => { st.text = own.value; });
        save.addEventListener('click', () => {
          const n = (st.custom ? st.text.trim() : st.name).slice(0, 40), record = () => ({ t: Date.now(), img, ...(n ? { n } : {}) });
          const saved = () => { st.saved = true; save.textContent = 'Сохранено'; save.disabled = true; try { localStorage.removeItem(DRAFT); } catch (e) {} toast('Рисунок сохранён.'); };
          const existing = jget('vdoh-drawings', []);
          if (existing.length >= 8) {
            openPop('Выбери рисунок для удаления', '<p class="sh-note">Текущий рисунок не потеряется. Удали один прежний рисунок, чтобы сохранить новый.</p><div class="mine-gallery">' + existing.map((x, i) => '<button type="button" data-drawing-remove="' + i + '">' + mineDrawing(x) + '<small>' + mineDate(x.t) + '</small></button>').join('') + '</div>', box => {
              $$('[data-drawing-remove]', box).forEach(b => b.addEventListener('click', async () => {
                if (!await askConfirm('Удалить выбранный рисунок и сохранить текущий?', 'Удалить и сохранить')) return;
                const current = jget('vdoh-drawings', []); current.splice(+b.dataset.drawingRemove, 1);
                if (!mineSave('vdoh-drawings', [record(), ...current])) return;
                closePop(); saved();
              }));
            }); return;
          }
          if (!mineSave('vdoh-drawings', [record(), ...existing])) return;
          saved();
        });
      }
    };
  };
  $('[data-done]', s).addEventListener('click', () => { persist(); done(inked ? finalExtra() : null); });
  return () => { flush(); clearTimeout(timer); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', flush); if (resizer) resizer.disconnect(); };
}
