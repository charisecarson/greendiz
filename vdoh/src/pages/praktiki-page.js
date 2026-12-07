import { $, store } from '../app/core/dom.js';
import { toast } from '../app/core/ui.js';
import { popLayer } from '../app/core/popup.js';
import { idList } from '../app/catalog/id-list.js';
import { catalogEnv, pick } from '../app/catalog/env.js';
import { initCatalog, renderPick } from '../app/catalog/view.js';
import { DO, FEEL, WANT } from '../data/catalog.js';
import { byId } from '../data/practices.js';
import { collapseHistory, dropBack, pushBack } from './back.js';

const VIEW_KEY = 'vdoh-praktiki-view', GO_KEY = 'vdoh-praktiki-go';
const SAVE_ERROR = 'Не удалось сохранить изменение. Попробуй ещё раз.';

const listIO = key => ({
  load() {
    try {
      const raw = localStorage.getItem(key), value = raw === null ? [] : JSON.parse(raw);
      return Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
    } catch (err) { return []; }
  },
  save(list) {
    try {
      const raw = JSON.stringify(list);
      localStorage.setItem(key, raw);
      if (localStorage.getItem(key) !== raw) throw Error();
      return true;
    } catch (err) { toast(SAVE_ERROR); return false; }
  }
});

collapseHistory();
popLayer.push = close => pushBack('pop', close);
popLayer.drop = then => dropBack('pop', then);

catalogEnv.Fav = idList('vdoh-fav', listIO('vdoh-fav'));
catalogEnv.Hidden = idList('vdoh-hidden', listIO('vdoh-hidden'));
catalogEnv.tests = null;
catalogEnv.wall = true;
catalogEnv.scrollToResults = () => $('#pickResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
const vibOn = store.get('vdoh-vib') !== '0';
catalogEnv.vib = ms => { if (vibOn && 'vibrate' in navigator && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(ms); } catch (e) {} };

const keys = list => list.map(x => x[0]);
const known = (value, list) => Array.isArray(value) ? value.filter(k => list.includes(k)) : [];

function readView(key = VIEW_KEY) {
  try {
    const data = JSON.parse(sessionStorage.getItem(key));
    if (!data || typeof data !== 'object') return null;
    const view = { shelf: typeof data.shelf === 'string' ? data.shelf : 'all', y: Number.isFinite(data.y) && data.y > 0 ? Math.round(data.y) : 0, pick: null };
    const q = data.pick;
    if (q && typeof q === 'object') {
      view.pick = {
        feel: known(q.feel, keys(FEEL)), want: known(q.want, keys(WANT)), kinds: known(q.kinds, keys(DO)),
        time: [2, 5].includes(q.time) ? q.time : 99, quiet: q.quiet === true, fav: q.fav === true,
        text: typeof q.text === 'string' ? q.text.slice(0, 60) : '',
        include: Array.isArray(q.include) ? q.include.filter(id => typeof id === 'string' && Object.hasOwn(byId, id)) : []
      };
    }
    return view;
  } catch (err) { return null; }
}
function saveView() {
  try {
    const q = pick.active ? { feel: pick.feel, want: pick.want, kinds: pick.kinds, time: pick.time, quiet: pick.quiet, fav: pick.fav, text: pick.text, include: pick.include } : null;
    sessionStorage.setItem(VIEW_KEY, JSON.stringify({ shelf: catalogEnv.shelf, pick: q, y: Math.round(window.scrollY) }));
  } catch (err) {}
}
function clearView() { try { sessionStorage.removeItem(VIEW_KEY); } catch (err) {} }
function fromHistory() {
  try { return performance.getEntriesByType('navigation')[0]?.type === 'back_forward'; } catch (err) { return false; }
}

function takeGo() {
  const view = readView(GO_KEY);
  try { sessionStorage.removeItem(GO_KEY); } catch (err) {}
  return view;
}

const go = takeGo();
const saved = go || (fromHistory() ? readView() : (clearView(), null));

$('#pickerBtn').hidden = false;
if (saved) {
  catalogEnv.shelf = saved.shelf;
  if (saved.pick) Object.assign(pick, saved.pick, { active: true });
}
initCatalog();
if (go) {
  if (go.pick) { renderPick(); catalogEnv.scrollToResults(); }
} else if (saved) {
  if (saved.pick) renderPick();
  try { history.scrollRestoration = 'manual'; } catch (err) {}
  requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: saved.y, behavior: 'instant' })));
}

addEventListener('pagehide', saveView);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveView(); });
