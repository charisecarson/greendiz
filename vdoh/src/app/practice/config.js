import { $, store } from '../core/dom.js';
import { isObj, jget } from '../core/storage.js';
import { esc, fmtTime, minutesText } from '../core/format.js';
import { SHUFFLE_GROUPS, SHUFFLE_THEME_GROUPS, SHUFFLE_THEMES } from '../../data/shelves.js';

export const INTRO_EXTRA = {};
export const savedIntro = (b, open) => ({ html: '<div class="saved"><h3 class="mini-h">' + esc(b.key === 'letter' ? 'Сохранённые письма' : b.t) + '</h3><button class="link-btn" type="button" data-view-saved>Открыть в «Моём»</button></div>', bind(s) { $('[data-view-saved]', s).addEventListener('click', () => open('/moe/saved/' + b.key + '/')); } });

export const SHUF_SEEN_MAX = 300, SHUF_MIN = [5, 10, 20], SHUF_PACE = [[15, 'Спокойный'], [11, 'Обычный'], [8, 'Быстрый']], SHUF_SND = [['off', 'Без звука'], ['rain', 'Дождь'], ['relax', 'Релакс']];
export const shufCfg = () => {
  const o = jget('vdoh-shuf', {});
  return {
    min: SHUF_MIN.includes(o.min) ? o.min : 10,
    pace: SHUF_PACE.some(x => x[0] === o.pace) ? o.pace : 11,
    theme: SHUFFLE_THEMES.some(x => x[0] === o.theme) ? o.theme : 'mix',
    snd: SHUF_SND.some(x => x[0] === o.snd) ? o.snd : 'off',
    vol: Number.isFinite(o.vol) && o.vol >= .05 && o.vol <= 1 ? Math.round(o.vol * 20) / 20 : .5
  };
};
export const shufSet = patch => store.set('vdoh-shuf', JSON.stringify({ ...shufCfg(), ...patch }));
export const COCOON_NOISES = [['white', 'Белый'], ['pink', 'Розовый'], ['brown', 'Коричневый']];
export const COCOON_SOUNDS = [['rain', 'Дождь'], ['storm', 'Гроза'], ['sea', 'Море'], ['river', 'Река'], ['train', 'Поезд']];
const COCOON_KINDS = [...COCOON_NOISES, ...COCOON_SOUNDS].map(x => x[0]);
export const COCOON_GAIN = { rain: 2, storm: 1.26, sea: 1.26, river: 1.26, train: 1.26 };
export const COCOON_ICON = {
  white: '<path d="M2 12l1.7-5.5 1.7 11 1.7-11 1.7 11 1.7-11 1.7 11 1.7-11 1.7 11 1.7-5.5"/>',
  pink: '<path d="M2 12c1.6-6 3.2-6 4.8 0s3.2 6 4.8 0 3.2-6 4.8 0 3.2 6 4.8 0"/>',
  brown: '<path d="M2 12c3.3-9 6.7-9 10 0s6.7 9 10 0"/>',
  rain: '<path d="M8 4c-2 4-3.4 6-3.4 7.6a3.4 3.4 0 0 0 6.8 0C11.4 10 10 8 8 4zM16.5 10.5c-1.8 3.4-3 5.2-3 6.6a3 3 0 0 0 6 0c0-1.4-1.2-3.2-3-6.6z"/>',
  storm: '<path d="M7.5 15a4 4 0 0 1 .3-8 5.2 5.2 0 0 1 9.9 1.6 3.4 3.4 0 0 1 .3 6.4"/><path d="M12.6 11.5l-2.6 4.2h3.6l-2.2 4.8"/>',
  sea: '<path d="M7.5 13a4.5 4.5 0 0 1 9 0"/><path d="M12 5v1.5M5.6 7.6l1 1M18.4 7.6l-1 1"/><path d="M2 16.5c2.5-1.8 4.5-1.8 7 0s4.5 1.8 7 0 4.5-1.8 6 0M2 20c2.5-1.8 4.5-1.8 7 0s4.5 1.8 7 0 4.5-1.8 6 0"/>',
  river: '<path d="M9.5 3c-3 4 4 6 1 10s-1.5 6-2.5 8M15.5 3c-3 4 4 6 1 10s-1.5 6-2.5 8"/>',
  train: '<rect x="5.5" y="3.5" width="13" height="14" rx="3"/><path d="M5.5 10.5h13"/><circle cx="9" cy="14" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="14" r=".9" fill="currentColor" stroke="none"/><path d="M9 17.5l-2 3M15 17.5l2 3"/>'
};
export const COCOON_NOTE = { white: 'Яркий и ровный, хорошо перекрывает резкие звуки.', pink: 'Мягче белого, похож на ровный шелест. Подходит большинству.', brown: 'Низкий и глухой, как далёкий гул. Самый мягкий.', rain: 'Ровный шелест дождя.', storm: 'Дождь и далёкие мягкие раскаты, без резких ударов.', sea: 'Неспешный прибой.', river: 'Ровный шум горной реки.', train: 'Ровный гул и мерный стук поезда.' };
export const cocoonMins = m => m === 60 ? '1 час' : m + ' минут';
export const cocoonCfg = () => {
  const o = jget('vdoh-cocoon', {}), ok = isObj(o), v = ok && Number.isFinite(o.vol) ? Math.round(o.vol * 20) / 20 : .7;
  return { kind: ok && COCOON_KINDS.includes(o.kind) ? o.kind : 'pink', mins: ok && Number.isInteger(o.mins) && o.mins >= 5 && o.mins <= 60 && o.mins % 5 === 0 ? o.mins : 10, vol: v >= .05 && v <= 1 ? v : .7, bell: ok && o.bell === true };
};
export const cocoonSet = patch => store.set('vdoh-cocoon', JSON.stringify({ ...cocoonCfg(), ...patch }));
export const shufSeen = () => jget('vdoh-shuf-seen', []).filter(w => typeof w === 'string');
const shufMix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const shufBag = (theme, need) => {
  const rank = new Map(shufSeen().map((w, i) => [w, i]));
  const order = w => rank.has(w) ? rank.get(w) : -1;
  const pass = byRank => {
    const qs = SHUFFLE_THEME_GROUPS[theme].map(g => { const a = shufMix(SHUFFLE_GROUPS[g].split(' ')); return byRank ? a.sort((x, y) => order(x) - order(y)) : a; });
    const out = [];
    let prev = -1;
    for (;;) {
      const live = qs.map((q, i) => i).filter(i => qs[i].length);
      if (!live.length) break;
      const from = live.filter(i => i !== prev), pool = from.length ? from : live;
      let r = Math.random() * pool.reduce((n, i) => n + qs[i].length, 0), pick = pool[pool.length - 1];
      for (const i of pool) { r -= qs[i].length; if (r < 0) { pick = i; break; } }
      out.push(qs[pick].shift());
      prev = pick;
    }
    return out;
  };
  let bag = pass(true);
  while (bag.length < need) { const more = pass(false); if (more[0] === bag[bag.length - 1]) more.push(more.shift()); bag = bag.concat(more); }
  return bag;
};
INTRO_EXTRA.shuffle = () => ({
  html: '',
  bind(s) {
    const tag = $('.p-facts .tag', s);
    if (tag) tag.textContent = minutesText(shufCfg().min);
  }
});

export const FOCUS_LENS = [5, 10, 15, 25, 45], FOCUS_RUN = 'vdoh-focus-run', FOCUS_STALE = 3 * 3600 * 1000;
export const FOCUS_PLANT = { 5: 'cactus', 10: 'cactus', 15: 'flower', 25: 'flower', 45: 'tree' };
export const FOCUS_NOTE = { cactus: 'Кактус: для короткого рывка', flower: 'Цветок: для обычного спринта', tree: 'Деревце: для долгой работы' };
export const FOCUS_BG = [['', 'Без фона'], ['rain', 'Дождь'], ['storm', 'Гроза'], ['sea', 'Море'], ['river', 'Река'], ['train', 'Поезд'], ['white', 'Белый шум'], ['pink', 'Розовый шум'], ['brown', 'Коричневый шум']];
export const FOCUS_REPLY = { done: 'Закрыто. Можно выдохнуть.', moved: 'Сдвинулось — это уже результат. Маленькие шаги считаются.', fail: 'Бывает. Иногда спринт уходит на то, чтобы просто начать. Попробовать 5 минут?' };
export const FOCUS_REST = [
  ['eyes', 'Взгляд вдаль', 'Отведи глаза от экрана', ['Подними глаза от экрана. Найди самую дальнюю точку, которую видно', 'Смотри на неё и мягко моргай. Не вглядывайся', 'Медленно переведи взгляд по горизонту: вправо, потом влево', 'Вернись глазами в комнату']],
  ['breath', '3 длинных выдоха', 'Остудить дыхание', ['Сядь удобно, опусти плечи', 'Вдохни спокойно. Выдохни медленно, дольше, чем вдох. Это первый', 'Ещё один вдох и длинный выдох. Это второй', 'И третий. Плечи ещё ниже']],
  ['water', 'Вода и окно', 'Вода, воздух, вид', ['Налей воды или возьми стакан', 'Подойди к окну или открой его на минуту', 'Пей маленькими глотками и смотри наружу']]
];
export const FOCUS_ORD = { 4: 'четвёртый', 8: 'восьмой', 12: 'двенадцатый' };
export const focusCfg = () => {
  const o = jget('vdoh-focus', {}), ok = isObj(o), v = ok && Number.isFinite(o.vol) ? Math.round(o.vol * 20) / 20 : .4;
  return { len: ok && FOCUS_LENS.includes(o.len) ? o.len : 25, kind: ok && COCOON_KINDS.includes(o.kind) ? o.kind : '', vol: v >= .05 && v <= 1 ? v : .4, bell: !ok || o.bell !== false };
};
export const focusSet = patch => store.set('vdoh-focus', JSON.stringify({ ...focusCfg(), ...patch }));
export const focusLoad = () => {
  const o = jget(FOCUS_RUN, {});
  if (o.v !== 1 || !FOCUS_LENS.includes(o.len) || typeof o.task !== 'string' || !Number.isInteger(o.returns) || o.returns < 0 || !Number.isInteger(o.n) || o.n < 0) return null;
  const full = o.len * 60000, running = Number.isFinite(o.end) && o.rem === null, held = o.end === null && Number.isFinite(o.rem) && o.rem > 0 && o.rem <= full;
  if (!running && !held) return null;
  if (running && Date.now() - o.end > FOCUS_STALE) { store.del(FOCUS_RUN); return null; }
  return { v: 1, len: o.len, task: o.task.slice(0, 80), end: running ? Math.min(o.end, Date.now() + full) : null, rem: running ? null : o.rem, returns: o.returns, n: o.n, kind: COCOON_KINDS.includes(o.kind) ? o.kind : '', vol: Number.isFinite(o.vol) && o.vol >= .05 && o.vol <= 1 ? o.vol : .4, bell: o.bell !== false };
};
export const focusIntro = base => p => {
  const more = base ? base(p) : null, run = focusLoad();
  if (!run) return more;
  const rem = run.end === null ? run.rem : run.end - Date.now();
  const text = run.end === null ? `Спринт на паузе: осталось ${fmtTime(rem / 1000)}.` : rem > 0 ? `Спринт идёт: осталось ${fmtTime(rem / 1000)}.` : 'Спринт закончился, пока тебя не было.';
  return {
    top: `<div class="saved focus-live"><p class="sh-note">${text}</p><button class="link-btn" type="button" data-focus-drop>Не продолжать</button></div>`,
    html: more ? more.html : '',
    bind(s, intro) {
      $('[data-go], [data-launch]', s).textContent = rem > 0 ? 'Вернуться к спринту' : 'Посмотреть итог';
      $('[data-focus-drop]', s).addEventListener('click', () => { store.del(FOCUS_RUN); intro(); });
      if (more) more.bind(s, intro);
    }
  };
};
