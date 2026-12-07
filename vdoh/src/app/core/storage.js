import { store } from './dom.js';
import { toast } from './ui.js';

export const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const DRAW_NAMES = ['Тревога', 'Усталость', 'Злость', 'Грусть', 'Пустота', 'Напряжение', 'Спокойствие', 'Радость'];
export const BASIC_NEEDS = [
  { k: 'water', n: 'Вода', q: 'Сколько воды сегодня?', a: ['Пью в течение дня', 'Пара глотков', 'Только кофе или энергетики'] },
  { k: 'food', n: 'Еда', q: 'Когда была нормальная еда, не перекус?', a: ['Меньше 4 часов назад', '4–8 часов назад', 'Больше 8 часов или не помню'] }
];
const arrs = (o, ...ks) => { ks.forEach(k => { o[k] = Array.isArray(o[k]) ? o[k].filter(x => x !== null && x !== undefined) : []; }); return o; };
const SHAPE = {
  'vdoh-plan-hard': o => arrs(o, 'signs', 'self', 'people', 'pros', 'safe'),
  'vdoh-support': o => arrs(o, 'people', 'places', 'acts', 'things'),
  'vdoh-timeout': o => arrs(o, 'signs', 'cool'),
  'vdoh-values': l => l.filter(isObj).map(x => { ['r', 'vals'].forEach(k => { if (x[k] !== undefined && !Array.isArray(x[k])) delete x[k]; }); return x; }),
  'vdoh-voice': l => l.filter(x => typeof x === 'string'),
  'vdoh-ifthen': l => l.filter(x => typeof x === 'string'),
  'vdoh-decisions': l => l.filter(x => typeof x === 'string'),
  'vdoh-fav': l => l.filter(x => typeof x === 'string'),
  'vdoh-hidden': l => l.filter(x => typeof x === 'string')
};
export const jget = (k, d) => {
  let v;
  try { v = JSON.parse(store.get(k)); } catch (e) { return d; }
  if (v === null || v === undefined) return d;
  if (Array.isArray(d)) v = Array.isArray(v) ? v.filter(x => x !== null && x !== undefined) : null;
  else if (typeof d === 'number') v = Number.isFinite(+v) && typeof v !== 'object' ? +v : null;
  else if (d === null || typeof d === 'object') v = isObj(v) ? v : null;
  else if (typeof v !== typeof d) v = null;
  if (v === null) return d;
  try { return SHAPE[k] ? SHAPE[k](v) : v; } catch (e) { return d; }
};
export const jraw = (k, d) => { try { const value = JSON.parse(store.get(k)); return value ?? d; } catch (error) { return d; } };
export const rawList = k => { const value = jraw(k, []); return Array.isArray(value) ? value : []; };
export const allowReplace = new Set();
export const SAVE_LIMITS = { 'vdoh-voice': 20, 'vdoh-ifthen': 20, 'vdoh-decisions': 20, 'vdoh-letters': 30, 'vdoh-grief': 30, 'vdoh-bodymaps': 12, 'vdoh-values': 12, 'vdoh-dumps': 20, 'vdoh-orders': 20, 'vdoh-thoughts': 20 };
export const jset = (k, v) => {
  const limit = SAVE_LIMITS[k];
  if (limit && Array.isArray(v)) {
    const old = jget(k, []);
    if (old.length >= limit && v.length > old.length) {
      if (!allowReplace.has(k)) return false;
      const oldest = old.reduce((a, x, i) => isObj(x) && (+x.t || 0) < (+old[a]?.t || 0) ? i : a, isObj(old[0]) ? 0 : old.length - 1);
      const target = JSON.stringify(old[oldest]);
      const index = v.findIndex(x => JSON.stringify(x) === target);
      if (index >= 0) v = v.filter((_, i) => i !== index);
    }
  }
  if (Array.isArray(v) && ['vdoh-future','vdoh-dumps','vdoh-orders','vdoh-thoughts','vdoh-letters','vdoh-grief','vdoh-bodymaps','vdoh-values','vdoh-deferred'].includes(k)) {
    const old = jget(k, []);
    const identity = x => JSON.stringify(isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k])=>k!=='seen')) : x);
    const identities = new Set(old.map(identity));
    v = v.map(x => isObj(x) && !x.id && !identities.has(identity(x)) ? { ...x, id: `m${Date.now()}-${Math.random().toString(36).slice(2,9)}`, v: 1, source: k, updated: Date.now() } : x);
  }
  return mineSave(k, v);
};
export function mineSave(k, v) {
  const raw = JSON.stringify(v);
  try { localStorage.setItem(k, raw); if (localStorage.getItem(k) !== raw) throw Error(); return true; }
  catch (e) { toast('Не удалось сохранить. Текущий ввод оставлен — освободи место на устройстве и попробуй ещё раз.'); return false; }
}
export const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
export const BROKEN = '<p class="sh-note">Эту запись не получилось прочитать — возможно, файл был повреждён. Её можно стереть в «Моём» или загрузить файл заново.</p>';
export const MINE_BLOCKS = [
  { key: 'plan_', pid: 'plan', t: 'Мой план на трудные дни', n: () => (jget('vdoh-plan-hard', null) ? 1 : 0) },
  { key: 'future_', pid: 'future', t: 'Письма в будущее', n: () => jget('vdoh-future', []).length },
  { key: 'voice', pid: 'voice', t: 'Фразы поддержки', n: () => jget('vdoh-voice', []).length },
  { key: 'ifthen_', pid: 'ifthen', t: 'Планы «если — то»', n: () => jget('vdoh-ifthen', []).length },
  { key: 'decision_', pid: 'problem', t: 'Решения проблем', n: () => jget('vdoh-decisions', []).length },
  { key: 'letter', pid: 'letter', t: 'Письма', n: () => jget('vdoh-letters', []).length },
  { key: 'grief_', pid: 'grief', t: 'Письма о потере', n: () => jget('vdoh-grief', []).length },
  { key: 'bodymap', pid: 'scan', t: 'Карты тела', n: () => jget('vdoh-bodymaps', []).length },
  { key: 'values', pid: 'values', t: 'Компас ценностей', n: () => jget('vdoh-values', []).filter(x => x.step).length },
  { key: 'dump_', pid: 'dump', t: 'Выгрузки мыслей', n: () => jget('vdoh-dumps', []).length },
  { key: 'order_', pid: 'order', t: 'Списки дел', n: () => jget('vdoh-orders', []).length },
  { key: 'thoughts', pid: 'thought', t: 'Разборы мыслей', n: () => jget('vdoh-thoughts', []).length },
  { key: 'support_', pid: 'support', t: 'Карта опоры', n: () => (jget('vdoh-support', null) ? 1 : 0) },
  { key: 'timeout_', pid: 'timeout', t: 'План тайм-аута', n: () => (jget('vdoh-timeout', null) ? 1 : 0) },
  { key: 'draw_', pid: 'draw', t: 'Рисунки', n: () => jget('vdoh-drawings', []).length },
  { key: 'wave', pid: 'wave', t: 'Отложенные покупки и фонд', n: () => jget('vdoh-deferred', []).length + (jget('vdoh-fund', 0) ? 1 : 0) },
  { key: 'evening_', pid: 'evening', t: 'Закрытые дни', n: () => jget('vdoh-evenings', []).length }
];
export const mineKey = { future_: 'vdoh-future', plan_: 'vdoh-plan-hard', dump_: 'vdoh-dumps', order_: 'vdoh-orders', draw_: 'vdoh-drawings', thoughts: 'vdoh-thoughts', support_: 'vdoh-support', timeout_: 'vdoh-timeout', voice: 'vdoh-voice', ifthen_: 'vdoh-ifthen', decision_: 'vdoh-decisions', letter: 'vdoh-letters', grief_: 'vdoh-grief', bodymap: 'vdoh-bodymaps', values: 'vdoh-values', wave: 'vdoh-deferred', evening_: 'vdoh-evenings' };
