import { $, $$, store } from '../core/dom.js';
import { isObj, jget, jraw, mineSave, rawList } from '../core/storage.js';
import { esc } from '../core/format.js';
import { toast } from '../core/ui.js';
import { askConfirm } from '../core/popup.js';
import { ICON } from '../core/icons.js';
import { glyphSVG } from '../catalog/cards.js';
import { idList } from '../catalog/id-list.js';
import { MINE_GLYPH } from './kit.js';
import { mine, mineViews } from './state.js';
import { renderMine } from './render.js';
import { diaryAskLeave } from './diary.js';
import { GLYPH } from '../../data/catalog.js';
import { byId } from '../../data/practices.js';

export const vdohKeys = () => { const k = []; try { for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i); if (x && x.startsWith('vdoh-')) k.push(x); } } catch (e) {} return k; };
const MINE_PATH = /^\/moe\/(?:[a-zA-Z0-9_-]+\/)*$/;
const PRAKTIKI_GO_KEY = 'vdoh-praktiki-go';
const VIEWS_KEY = 'vdoh-moe-views';
export const Hidden = idList('vdoh-hidden', { load: () => jget('vdoh-hidden', []), save: v => mineSave('vdoh-hidden', v) });
const practiceHref = pid => byId[pid] ? `/praktiki/${byId[pid].slug}/` : '/praktiki/';
export const mineLaunch = (pid, text, primary = true) => `<a class="btn ${primary ? 'btn-primary' : 'btn-ghost'} btn-wide" href="${practiceHref(pid)}">${text}</a>`;
export const mineAway = (href, text, primary = true) => `<a class="btn ${primary ? 'btn-primary' : 'btn-ghost'} btn-wide" href="${href}">${text}</a>`;
export function goPraktiki(view) {
  mineSnapshot();
  try { sessionStorage.setItem(PRAKTIKI_GO_KEY, JSON.stringify(view)); } catch (e) {}
  location.assign('/praktiki/');
}

function stripEveningLet() {
  try {
    const list = jraw('vdoh-evenings', null);
    if (!Array.isArray(list) || !list.some(x => isObj(x) && 'let' in x)) return;
    const raw = JSON.stringify(list.map(x => { if (!isObj(x) || !('let' in x)) return x; const { let: _, ...rest } = x; return rest; }));
    localStorage.setItem('vdoh-evenings', raw);
  } catch (e) {}
}
export function showMine() {
  stripEveningLet();
  mine.shown = history.state?.moeId ?? null;
  renderMine(mine.page);
}
function mineMeta() {
  const url = location.origin + mine.path;
  const link = $('link[rel="canonical"]'); if (link) link.href = url;
  const og = $('meta[property="og:url"]'); if (og) og.content = url;
}
function focusHeading() {
  const h = $('[data-focus]', mine.page);
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
export function mineRestore() {
  mine.path = location.pathname.replace(/index\.html$/, '');
  if (!history.state?.moeId) history.replaceState({ ...(history.state || {}), vdoh: 'mine', moeId: ++mine.seq }, '', location.href);
  showMine(); mineMeta(); focusHeading();
}
export const mineText = t => `<p class="mine-text">${esc(t || '')}</p>`;
export const mineLink = (url, title, sub = '', pid = 'support', count = '', attrs = `data-moe="${url}"`) => `<a class="mine-nav" href="${url}" data-focus-key="${url}" ${attrs}><span class="mine-icon" aria-hidden="true">${glyphSVG(MINE_GLYPH[pid] || GLYPH[pid] || GLYPH.support)}</span><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${count !== '' ? `<i>${esc(count)}</i>` : ''}${ICON.next}</a>`;
export const mineGroups = { signs: 'Мои ранние сигналы', self: 'Что помогает самостоятельно', people: 'Кому позвонить или написать', pros: 'Специалисты и службы', safe: 'Как сделать обстановку безопаснее', why: 'Ради чего держаться' };
export const supportGroups = { people: 'Люди', places: 'Места', acts: 'Занятия', things: 'Вещи' };
export function mineTransaction(items) {
  const before = Object.fromEntries(Object.keys(items).map(k => [k, store.get(k)]));
  try {
    for (const [k, v] of Object.entries(items)) { localStorage.setItem(k, v); if (localStorage.getItem(k) !== v) throw Error(); }
    return true;
  } catch (e) {
    for (const [k, v] of Object.entries(before)) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (ignore) {} }
    toast('Не удалось записать данные. Прежние данные оставлены.'); return false;
  }
}
function mineSnapshot() {
  const id = history.state?.moeId;
  if (id && id === mine.shown) mineViews.set(id, { y: window.scrollY || 0, focus: document.activeElement?.getAttribute('data-focus-key') || undefined, open: $$('details[open]', mine.page).map(x => x.dataset.history).filter(Boolean), diaryLimit: +($('[data-diary-history]', mine.page)?.dataset.limit || 10) });
}
export function loadViews() {
  try {
    const list = JSON.parse(sessionStorage.getItem(VIEWS_KEY));
    if (!Array.isArray(list)) return;
    for (const [id, v] of list.slice(-50)) {
      if (!Number.isFinite(id) || !isObj(v)) continue;
      mineViews.set(id, {
        y: Number.isFinite(v.y) && v.y > 0 ? v.y : 0,
        focus: typeof v.focus === 'string' ? v.focus : undefined,
        open: Array.isArray(v.open) ? v.open.filter(x => typeof x === 'string') : [],
        diaryLimit: Number.isInteger(v.diaryLimit) && v.diaryLimit > 0 ? v.diaryLimit : 10
      });
    }
  } catch (e) {}
}
export function saveViews() {
  mineSnapshot();
  try { sessionStorage.setItem(VIEWS_KEY, JSON.stringify([...mineViews].slice(-50))); } catch (e) {}
}
export function mineGo(path, replace = false) {
  if (mine.editor?.dirty) { diaryAskLeave(() => mineGo(path, replace)); return; }
  mine.editor = null;
  mineSnapshot();
  const state = { vdoh: 'mine', moeId: ++mine.seq, moeParent: mine.path, moePosition: (+history.state?.moePosition || 0) + (replace ? 0 : 1) };
  history[replace ? 'replaceState' : 'pushState'](state, '', path);
  mine.path = path; showMine(); mineMeta();
  window.scrollTo({ top: 0, behavior: 'instant' });
  focusHeading();
}
export function mineBack(path) {
  if (mine.editor?.dirty) { diaryAskLeave(() => mineBack(path)); return; }
  mine.editor = null;
  if (history.state?.moeParent === path) history.back();
  else mineGo(path);
}
export function bindMineLinks() {
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (u.origin !== location.origin || u.hash || u.search || !MINE_PATH.test(u.pathname)) return;
    e.preventDefault();
    const menu = $('#menu');
    if (menu?.classList.contains('open')) $('#burger')?.click();
    mineGo(u.pathname, u.pathname === mine.path);
  });
}
export async function mineDelete(k, index, confirmDelete = false, after) {
  if (confirmDelete && !await askConfirm('Удалить эту запись?', 'Удалить')) return;
  const list = rawList(k), item = list[index]; if (item === undefined) return;
  let restored = false; list.splice(index, 1);
  if (!mineSave(k, list)) return;
  if (after) after(); else renderMine(mine.page);
  toast('Запись удалена.', { label: 'Отменить', run: () => { if (restored) return; const current = rawList(k); current.splice(Math.min(index, current.length), 0, item); if (mineSave(k, current)) { restored = true; renderMine(mine.page); } } });
}
export async function mineDeleteMaterial(key, ask = 'Удалить этот повреждённый материал?') {
  if (!await askConfirm(ask, 'Удалить')) return;
  try {
    const raw = localStorage.getItem(key); if (raw === null) return;
    localStorage.removeItem(key); if (localStorage.getItem(key) !== null) throw Error();
    renderMine(mine.page);
    let restored = false;
    toast('Материал удалён.', {label:'Отменить',run:()=>{
      if (restored) return;
      try { if (localStorage.getItem(key) !== null) { toast('Новый материал уже сохранён. Отмена не заменит его.'); return; } }
      catch (error) { toast('Не удалось прочитать данные. Попробуй ещё раз.'); return; }
      if (mineTransaction({[key]:raw})) { restored = true; renderMine(mine.page); }
    }});
  } catch (error) { toast('Не удалось удалить материал. Попробуй ещё раз.'); }
}
