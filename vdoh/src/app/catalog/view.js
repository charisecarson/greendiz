import { $, $$ } from '../core/dom.js';
import { esc, plural } from '../core/format.js';
import { toast } from '../core/ui.js';
import { ICON } from '../core/icons.js';
import { closePop, openPop, pop } from '../core/popup.js';
import { afterListChange } from './id-list.js';
import { cardHTML, glyphSVG } from './cards.js';
import { catalogEnv, pick } from './env.js';
import { ALL_PREVIEW_COUNT, DO, FEEL, PICKER_GROUPS, SHELF_ORDER, WANT } from '../../data/catalog.js';
import { byId, PRACTICES } from '../../data/practices.js';
import { matchesSearch, sortPractices } from '../../data/search.js';
import { BEDTIME, SHELF_GLYPH, SHELF_INFO } from '../../data/shelves.js';

const shelvesEl = $('#shelves'), pickResult = $('#pickResult'), hiddenList = $('#hiddenList');
let allVisibleCount = ALL_PREVIEW_COUNT;

const wallHTML = list => DO.map(([k, name]) => [name, list.filter(p => p.kind === k)]).filter(([, l]) => l.length).map(([name, l]) => `<h2 class="mini-h">${esc(name)}</h2><ul class="grid-res">${l.map(cardHTML).join('')}</ul>`).join('');

function shelfList() {
  const { Fav, Hidden } = catalogEnv;
  const vis = sortPractices(PRACTICES.filter(p => !Hidden.has(p.id)));
  const out = [{ key: 'all', title: 'Все', sub: '', list: vis }];
  const favs = sortPractices(Fav.list.map(id => byId[id]).filter(p => p && !Hidden.has(p.id)));
  if (favs.length) out.push({ key: 'fav', title: 'Избранное', sub: 'Сохранено на этом устройстве', list: favs });
  SHELF_ORDER.forEach(k => {
    if (k === 'tests') { if (catalogEnv.tests) out.push({ key: 'tests', title: 'Тесты', sub: '', list: catalogEnv.tests.list }); }
    else if (k === 'sleep') out.push({ key: 'sleep', title: 'Перед сном', sub: '', list: sortPractices(BEDTIME.map(id => byId[id]).filter(p => p && !Hidden.has(p.id))) });
    else {
      const list = vis.filter(p => p.shelves.includes(k));
      if (list.length) out.push({ key: k, title: DO.find(d => d[0] === k)[1], sub: SHELF_INFO[k] || '', list });
    }
  });
  return out;
}
export function renderShelves(keepScroll) {
  const { Hidden } = catalogEnv;
  const shelves = shelfList();
  if (!shelves.some(s => s.key === catalogEnv.shelf)) catalogEnv.shelf = 'all';
  const cur = shelves.find(s => s.key === catalogEnv.shelf);
  const wall = catalogEnv.wall && cur?.key === 'all';
  const limited = !wall && cur?.key === 'all' && cur.list.length > allVisibleCount;
  const visible = limited ? cur.list.slice(0, allVisibleCount) : cur?.list;
      const prevY = window.scrollY;
  shelvesEl.innerHTML = `
      <div class="tabs" role="tablist" aria-label="Полки с практиками">${shelves.map(s => `<button class="tab" type="button" role="tab" id="tab-${s.key}"
        aria-selected="${s.key === catalogEnv.shelf}" aria-controls="shelfPanel" data-shelf="${s.key}">${glyphSVG(SHELF_GLYPH[s.key] || SHELF_GLYPH.start)}<span>${esc(s.title)}</span><i>${s.list.length}</i></button>`).join('')}</div>
      ${cur ? `<div class="folder" id="shelfPanel" role="tabpanel" aria-labelledby="tab-${cur.key}">
        ${cur.key === 'tests' ? catalogEnv.tests.html() : `${cur.sub ? `<p class="folder-sub">${esc(cur.sub)}</p>` : ''}${wall ? wallHTML(cur.list) : `<ul class="grid-res">${visible.map(cardHTML).join('')}</ul>${limited ? '<div class="shelf-more"><button class="btn btn-ghost" type="button" data-all-more>Загрузить ещё</button></div>' : ''}`}`}
      </div>` : ''}`;

  if (cur?.key === 'tests') catalogEnv.tests.after();
  $$('.grid-res .pcard, .grid-res .pcard-fav', shelvesEl).forEach((el, i) => el.closest('li').style.setProperty('--k', i >> 1));
  if (keepScroll) {
    if (window.scrollY !== prevY) window.scrollTo({ top: prevY, behavior: 'instant' });
  }
  const hid = Hidden.list.map(id => byId[id]).filter(Boolean);
  hiddenList.hidden = !hid.length;
  if (hid.length) {
    $('summary', hiddenList).textContent = `Скрытые практики: ${hid.length}`;
    $('ul', hiddenList).innerHTML = hid.map(p => `<li><span>${esc(p.title)}</span><button class="link-btn" type="button" data-unhide="${p.id}">Вернуть</button></li>`).join('');
  }
}
function bindShelves() {
  shelvesEl.addEventListener('click', e => {
    const more = e.target.closest('[data-all-more]');
    if (more) {
      const list = shelfList().find(s => s.key === 'all').list;
      const grid = $('#shelfPanel .grid-res');
      const count = grid.children.length;
      allVisibleCount = count + ALL_PREVIEW_COUNT;
      grid.insertAdjacentHTML('beforeend', list.slice(count, allVisibleCount).map((p, i) => cardHTML(p, count + i)).join(''));
      const first = grid.children[count]?.querySelector('.pcard');
      if (first) first.focus({ preventScroll: true });
      if (grid.children.length >= list.length) more.closest('.shelf-more').remove();
      return;
    }
    const t = e.target.closest('[data-shelf]'); if (!t) return;
    catalogEnv.shelf = t.dataset.shelf; renderShelves(false);
    const panel = $('#shelfPanel'); if (panel) panel.animate([{ opacity: .3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
  });
  shelvesEl.addEventListener('keydown', e => {
    if (!e.target.matches('[role="tab"]') || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const tabs = $$('[role="tab"]', shelvesEl), i = tabs.indexOf(e.target);
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    catalogEnv.shelf = n.dataset.shelf; renderShelves(false); $(`#tab-${catalogEnv.shelf}`).focus();
  });
}
function matchPractices(q = pick) {
  const { Fav, Hidden } = catalogEnv;
  return sortPractices(PRACTICES.filter(p => {
    if (Hidden.has(p.id)) return false;
    if (q.include?.includes(p.id)) return true;
    if (q.text && !matchesSearch(p, q.text)) return false;

    if ((q.feel.length || q.want.length) && !q.feel.some(f => p.feel[f]) && !q.want.some(w => p.want.includes(w))) return false;
    if (q.kinds.length && !q.kinds.some(k => p.shelves.includes(k))) return false;
    if (p.min > q.time) return false;
    if (q.quiet && !p.quiet) return false;
    if (q.fav && !Fav.has(p.id)) return false;
    return true;
  }));
}
export function renderPick() {
  if (!pick.active) { pickResult.innerHTML = ''; shelvesEl.hidden = false; return; }
  const list = matchPractices();
  const n = list.length;
  shelvesEl.hidden = true;
  pickResult.innerHTML = `<div class="res-head"><p>${n ? `Подходит ${n} ${plural(n, ['практика', 'практики', 'практик'])}${pick.text ? ` по запросу «${esc(pick.text)}»` : ''}` : pick.text ? 'Ничего не нашлось' : 'Под такой выбор пока ничего нет'}</p>
      <div style="display:flex;gap:14px"><button class="link-btn" type="button" data-pick-edit>Изменить</button><button class="link-btn" type="button" data-pick-reset>Показать все полки</button></div></div>
      ${n ? `<ul class="grid-res">${list.map(cardHTML).join('')}</ul>` : (pick.text ? '<div class="res-empty">Попробуй другое слово или убери часть условий.</div>' : '<div class="res-empty">Попробуй убрать пару условий — например, время или «незаметно».</div>')}`;
  $('[data-pick-reset]', pickResult).addEventListener('click', () => { Object.assign(pick, { feel: [], want: [], kinds: [], time: 99, quiet: false, fav: false, active: false, include: [], text: '' }); renderPick(); });
  $('[data-pick-edit]', pickResult).addEventListener('click', openPicker);
}
export function applyPick(q) { Object.assign(pick, { feel: [], want: [], kinds: [], time: 99, quiet: false, fav: false, include: [], text: '' }, q, { active: true }); renderPick(); catalogEnv.scrollToResults(); }
function openPicker() {
  const { Fav } = catalogEnv;
  const draft = { feel: pick.feel.slice(), want: pick.want.slice(), kinds: pick.kinds.slice(), time: pick.time, quiet: pick.quiet, fav: pick.fav, text: pick.text || '' };
  const has = (arr, key) => PRACTICES.some(p => arr(p, key));
  const feel = FEEL.filter(([k]) => has((p, x) => p.feel[x], k));
  const want = WANT.filter(([k]) => has((p, x) => p.want.includes(x), k));
  const kinds = DO.filter(([k]) => has((p, x) => p.shelves.includes(x), k));
  const chips = (list, grp) => list.map(([k, n]) => `<button class="chip" type="button" data-g="${grp}" data-k="${k}" aria-pressed="${draft[grp].includes(k)}">${esc(n)}</button>`).join('');
  const groups = (list, grp) => PICKER_GROUPS[grp].map(([title, keys]) => {
    const options = keys.map(k => list.find(x => x[0] === k)).filter(Boolean);
    return options.length ? `<div class="picker-group"><h3>${esc(title)}</h3><div class="seg">${chips(options, grp)}</div></div>` : '';
  }).join('');
  const section = (title, list, grp, note = '') => `<section class="picker-section${grp === 'feel' ? ' expanded' : ''}" data-picker-section="${grp}">
      <h3 class="picker-heading"><button class="picker-toggle" type="button" id="picker-${grp}-toggle" aria-expanded="${grp === 'feel'}" aria-controls="picker-${grp}-panel">
        <span>${esc(title)}<span class="picker-selected" data-picker-selected="${grp}" hidden></span></span><span class="picker-chevron" aria-hidden="true">${ICON.next}</span>
      </button></h3>
      <div class="picker-panel" id="picker-${grp}-panel" role="region" aria-labelledby="picker-${grp}-toggle"${grp === 'feel' ? '' : ' inert aria-hidden="true"'}><div class="picker-panel-inner">
        ${note ? `<p class="picker-note">${esc(note)}</p>` : ''}${groups(list, grp)}
      </div></div></section>`;
  let sectionFrame = null;
  let pickerKeydown = null, stopSectionScroll = null;
  const returnFocus = document.activeElement;
  openPop('Подобрать практику', `
      <div class="picker-scroll">
      <div class="pop-block picker-search"><label class="pop-label" for="pickText">Найти практику</label><input class="field field-line" id="pickText" type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Например: тревога, сон"></div>
      <p class="picker-hint">Можно выбрать несколько вариантов.</p>
      ${section('Что ты чувствуешь сейчас?', feel, 'feel')}
      ${section('Чего сейчас хочется?', want, 'want')}
      ${section('Чем хочешь заняться?', kinds, 'kinds', 'Если нет предпочтений, можно ничего не выбирать')}
      <div class="pop-block picker-time"><span class="pop-label">Сколько есть времени</span><div class="seg">
        ${[[2, 'Пара минут'], [5, 'Минут пять'], [99, 'Не спешу']].map(([v, n]) => `<button type="button" data-t="${v}" aria-pressed="${draft.time === v}">${n}</button>`).join('')}</div></div>
      <div class="pop-block">
        <label class="switch"><input type="checkbox" data-quiet ${draft.quiet ? 'checked' : ''}><span class="track" aria-hidden="true"></span><span>Я среди людей, нужно незаметно</span></label>
        ${Fav.list.length ? `<label class="switch"><input type="checkbox" data-onlyfav ${draft.fav ? 'checked' : ''}><span class="track" aria-hidden="true"></span><span>Только избранное</span></label>` : ''}
      </div></div>
      <div class="pop-foot"><button class="btn btn-primary btn-wide" type="button" data-show></button></div>`,
    p => {
      p.classList.add('picker');
      const scroller = $('.picker-scroll', p);
      const head = $('.pop-head', p), close = $('[data-pop-close]', head);
      p.prepend(close);
      scroller.prepend(head);
      scroller.scrollTop = 0;
      stopSectionScroll = () => { cancelAnimationFrame(sectionFrame); sectionFrame = null; };
      scroller.addEventListener('wheel', stopSectionScroll, { passive: true });
      scroller.addEventListener('touchstart', stopSectionScroll, { passive: true });
      pickerKeydown = e => {
        if (e.key !== 'Tab') return;
        stopSectionScroll();
        const controls = [close, ...$$('button:not(:disabled), input:not(:disabled)', p).filter(el => el !== close && !el.closest('[inert]'))];
        const first = controls[0], last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus({ preventScroll: true }); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus({ preventScroll: true }); }
      };
      p.addEventListener('keydown', pickerKeydown);
      const updateSelected = () => {
        for (const [grp, list] of [['feel', feel], ['want', want], ['kinds', kinds]]) {
          const summary = $(`[data-picker-selected="${grp}"]`, p);
          summary.textContent = list.filter(([k]) => draft[grp].includes(k)).map(([, n]) => n).join(' · ');
          summary.hidden = !summary.textContent;
        }
      };
      $$('.picker-toggle', p).forEach(b => b.addEventListener('click', () => {
        cancelAnimationFrame(sectionFrame);
        const opening = b.getAttribute('aria-expanded') !== 'true';
        const anchor = b.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        $$('.picker-section', p).forEach(s => {
          const toggle = $('.picker-toggle', s), panel = $('.picker-panel', s);
          const expanded = opening && toggle === b;
          toggle.setAttribute('aria-expanded', String(expanded));
          panel.toggleAttribute('inert', !expanded);
          panel.setAttribute('aria-hidden', String(!expanded));
          s.classList.toggle('expanded', expanded);
        });
        const start = performance.now();
        const holdPosition = now => {
          if (!p.classList.contains('picker') || !p.classList.contains('open')) return;
          const delta = b.getBoundingClientRect().top - scroller.getBoundingClientRect().top - anchor;
          if (Math.abs(delta) > .5) scroller.scrollTop += delta;
          if (now - start < 360) sectionFrame = requestAnimationFrame(holdPosition);
          else sectionFrame = null;
        };
        sectionFrame = requestAnimationFrame(holdPosition);
      }));
      const show = $('[data-show]', p);
      const upd = () => { const n = matchPractices(draft).length; show.textContent = n ? `Показать ${n}` : 'Ничего не нашлось'; show.disabled = !n; };
      $$('[data-g]', p).forEach(b => b.addEventListener('click', () => {
        const arr = draft[b.dataset.g], k = b.dataset.k, i = arr.indexOf(k);
        if (i < 0) arr.push(k); else arr.splice(i, 1);
        b.setAttribute('aria-pressed', String(i < 0)); updateSelected(); upd();
      }));
      const textField = $('#pickText', p);
      textField.value = draft.text;
      textField.addEventListener('input', () => { draft.text = textField.value.trim(); upd(); });
      textField.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!show.disabled) show.click(); } });
      $$('[data-t]', p).forEach(b => b.addEventListener('click', () => { draft.time = +b.dataset.t; $$('[data-t]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b))); upd(); }));
      $('[data-quiet]', p).addEventListener('change', e => { draft.quiet = e.target.checked; upd(); });
      const of = $('[data-onlyfav]', p); if (of) of.addEventListener('change', e => { draft.fav = e.target.checked; upd(); });
      show.addEventListener('click', () => closePop(false, () => applyPick(draft)));
      updateSelected(); upd();
    }, () => {
      cancelAnimationFrame(sectionFrame);
      if (pickerKeydown) pop.removeEventListener('keydown', pickerKeydown);
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    }, true);
}
export function initCatalog() {
  const { Fav, Hidden } = catalogEnv;
  bindShelves();
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]');
    if (f && byId[f.dataset.fav]) {
      afterListChange(Fav.toggle(f.dataset.fav), () => { if (Fav.has(f.dataset.fav)) catalogEnv.vib(12); });
      return;
    }
    const u = e.target.closest('[data-unhide]');
    if (u) afterListChange(Hidden.set(u.dataset.unhide, false), () => toast('Снова будем предлагать эту практику.'));
  });
  Fav.on(() => { renderShelves(true); if (pick.active) renderPick(); });
  Hidden.on(() => { renderShelves(true); if (pick.active) renderPick(); });
  $('#pickerBtn').addEventListener('click', openPicker);
  renderShelves();
  if (matchMedia('(pointer: fine)').matches) {
    let drag = null;
    document.addEventListener('pointerdown', e => {
      const el = e.target.closest('.tabs, .row');
      if (!el || e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
      drag = { el, x: e.clientX, left: el.scrollLeft, moved: false };
    });
    addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5 && !drag.moved) { drag.moved = true; drag.el.classList.add('dragging'); }
      if (drag.moved) drag.el.scrollLeft = drag.left - dx;
    });
    addEventListener('pointerup', () => {
      if (!drag) return;
      const d = drag; drag = null; d.el.classList.remove('dragging');
      if (d.moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, { capture: true }), 50); }
    });
    document.addEventListener('wheel', e => {
      const el = e.target.closest('.tabs, .row');
      if (!el || Math.abs(e.deltaX) > Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return;
      const max = el.scrollWidth - el.clientWidth;
      if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;
      e.preventDefault(); el.scrollLeft += e.deltaY;
    }, { passive: false });
  }
}
