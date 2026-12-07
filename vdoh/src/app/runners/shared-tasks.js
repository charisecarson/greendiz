import { isObj, jget } from '../core/storage.js';
import { esc } from '../core/format.js';
import { practiceEnv } from '../practice/env.js';

export const TS = {
  max: 15, key: 'vdoh-orders',
  imp: [['h', 'Очень важное', 4], ['m', 'Важное', 2], ['l', 'Не важное', 0]],
  hot: [['y', 'Срочно'], ['n', 'Не срочно']],
  urgency: [['t', 'Сегодня', 0], ['s', '1–2 дня', 2], ['w', '3–5 дней', 5], ['f', '2 недели', 14], ['n', 'Без срока', 9999]],
  time: [['30', '30 мин', 30], ['60', '1 ч', 60], ['120', '2 ч', 120], ['240', 'полдня', 240], ['480', 'день', 480], ['1440', 'несколько дней', 1440], ['?', 'не знаю', null]],
  quad: [
    ['Сделать сейчас', 'важно и срочно'],
    ['Быстро закрыть', 'срочно, но не важно'],
    ['Запланировать', 'важно, но не горит'],
    ['Можно не делать', 'не важно и не срочно']
  ]
};
export const DUMP = {
  max: 10, key: 'vdoh-dumps',
  k: [['do', 'Сделать', 'есть действие, которое в моих силах'], ['find', 'Выяснить', 'не хватает информации'], ['wait', 'Подождать', 'решится со временем'], ['let', 'Отпустить', 'повлиять не могу, просто кручу в голове']],
  w: [['today', 'Сегодня'], ['tomorrow', 'Завтра'], ['week', 'На этой неделе']],
  a: [['none', 'Нет'], ['unknown', 'Не знаю'], ['ways', 'Есть варианты']],
  u: [['today', 'Сегодня'], ['soon', 'В ближайшие дни'], ['later', 'Может подождать']],
  i: [['high', 'Сильно'], ['mid', 'Ощутимо'], ['low', 'Почти нет']],
  q: [['do', 'Делать сейчас', 'важно и срочно'], ['plan', 'Запланировать', 'важно, но не горит'], ['quick', 'Быстро закрыть', 'срочно, но не так важно'], ['drop', 'Не тратить силы', 'не срочно и не так важно']]
};
export const dumpHas = (list, v) => list.some(([id]) => id === v);
export const dumpLabel = (list, v) => (list.find(([id]) => id === v) || [])[1] || '';
const dumpMeta = x => [dumpLabel(DUMP.u, x.u), `важность: ${dumpLabel(DUMP.i, x.i).toLowerCase()}`, x.a === 'unknown' ? 'нужно выяснить' : ''].filter(Boolean).join(' · ');
export const dumpItem = (x, extra = '') => `<li class="ts-item"><span class="ts-num" aria-hidden="true">${x.n + 1}</span><div><p class="ts-title"><span class="sr-only">№${x.n + 1}. </span>${esc(x.t)}</p>${x.q !== 'out' ? `<p class="saved-date">${esc(dumpMeta(x))}</p>` : ''}${x.s ? `<p class="dm-step"><b>${x.a === 'unknown' ? 'Выяснить' : 'Первый шаг'}:</b> ${esc(x.s)}</p>` : ''}${extra}</div></li>`;
export const dumpPlate = (k, name, list, extra = '') => `<div class="pl pl-${k}"><div class="pl-h"><h3>${name}</h3><span class="pl-n">${list.length}</span></div><ul>${list.map(x => `<li${x.first ? ' class="is-first"' : ''}><i aria-hidden="true"></i><span>${esc(x.t)}${x.first ? '<span class="sr-only"> — начать с этого</span>' : ''}</span></li>`).join('')}</ul>${extra}</div>`;
export const dumpCopy = (items, first, step, when) => {
  const fi = first >= 0 ? items[first] : null;
  const part = (title, list) => list.length ? `${title}:\n${list.map(x => `— ${x.t}`).join('\n')}` : '';
  return [fi ? `Начни с этого (${dumpLabel(DUMP.w, when).toLowerCase()}): ${step || fi.t}${step ? `\nИз мысли: ${fi.t}` : ''}` : '',
    part(fi ? 'Сделать позже' : 'Сделать', items.filter((x, i) => x.k === 'do' && i !== first)), part('Выяснить', items.filter(x => x.k === 'find')), part('Подождать', items.filter(x => x.k === 'wait'))].filter(Boolean).join('\n\n');
};
export const tsFind = (list, k) => list.find(x => x[0] === k);
export const tsMinutes = m => m < 60 ? `${m} мин` : m < 1440 ? `${Math.floor(m / 60)} ч${m % 60 ? ` ${m % 60} мин` : ''}` : `${Math.round(m / 1440)} дн.`;
export const tsImportant = it => it.imp === 'h' || it.imp === 'm';
export const tsMigrate = v => {
  if (isObj(v) && Array.isArray(v.items)) v.items.forEach(x => {
    if (isObj(x) && x.imp === undefined && Array.isArray(x.im)) {
      x.imp = !x.im.length ? null : x.im.includes('c') ? 'h' : x.im.some(k => ['t', 'b', 'x'].includes(k)) ? 'm' : 'l';
      x.hot = x.imp === 'l' && x.u ? (tsFind(TS.urgency, x.u) || [0, 0, 9999])[2] <= 5 : null;
      delete x.im; delete x.imo;
    }
  });
  return v;
};
export const tsDraftValid = v => isObj(v) && Array.isArray(v.items) && v.items.length >= 1 && v.items.length <= TS.max && ['list', 'item', 'deps', 'result', 'matrix'].includes(v.stage) && Number.isInteger(v.k) && v.k >= 0 && v.k < TS.max
  && v.items.every(x => isObj(x) && typeof x.t === 'string' && x.t.length <= 300 && (x.imp === null || (typeof x.imp === 'string' && !!tsFind(TS.imp, x.imp))) && (x.u === null || (typeof x.u === 'string' && !!tsFind(TS.urgency, x.u))) && (x.hot === null || typeof x.hot === 'boolean') && (x.tm === null || (typeof x.tm === 'string' && !!tsFind(TS.time, x.tm))) && typeof x.st === 'string' && x.st.length <= 2000 && Array.isArray(x.dep) && x.dep.every(n => Number.isInteger(n) && n >= 0 && n < v.items.length));
export function tsAnalyse(items) {
  const list = items.map((it, n) => {
    const imp = tsImportant(it), days = imp ? tsFind(TS.urgency, it.u)[2] : it.hot ? 2 : 9999, w = tsFind(TS.imp, it.imp)[2], urg = days <= 5, q = imp ? (urg ? 0 : 2) : (urg ? 1 : 3);
    return { n, it, q, timed: imp, tmin: imp ? tsFind(TS.time, it.tm)[2] : null, deps: it.dep.filter(d => d !== n), key: q * 1e6 + Math.min(days, 999) * 1e3 + (4 - w) * 100 + n };
  });
  list.forEach(x => { x.eff = x.key; });
  for (let guard = 0, changed = true; changed && guard < 50; guard++) {
    changed = false;
    list.forEach(x => x.deps.forEach(d => { if (x.eff < list[d].eff) { list[d].eff = x.eff; changed = true; } }));
  }
  const placed = new Set(), order = [];
  while (order.length < list.length) {
    let free = list.filter(x => !placed.has(x.n) && x.deps.every(d => placed.has(d)));
    if (!free.length) free = list.filter(x => !placed.has(x.n));
    free.sort((a, b) => a.eff - b.eff || a.n - b.n);
    placed.add(free[0].n); order.push(free[0]);
  }
  order.forEach((x, i) => { x.pos = i + 1; x.later = Math.floor(x.eff / 1e6) === 3; });
  order.forEach(x => { x.after = x.deps.map(d => list[d]); });
  return order;
}
function tsMeta(x) {
  const it = x.it;
  return (tsImportant(it) ? [tsFind(TS.imp, it.imp)[1], tsFind(TS.urgency, it.u)[1], tsFind(TS.time, it.tm)[1]] : ['Не важное', it.hot ? 'срочно' : 'не срочно']).join(' · ');
}
const tsSteps = it => tsImportant(it) ? it.st.split('\n').map(s => s.trim()).filter(Boolean) : [];
export const tsCopy = order => order.map(x => `${x.pos}. ${x.it.t} — ${tsMeta(x)}${tsSteps(x.it).map(s => `\n   • ${s}`).join('')}`).join('\n');
export const tsRecord = order => ({ t: Date.now(), items: order.map(x => ({ t: x.it.t, q: x.q, imp: x.it.imp, ...(tsImportant(x.it) ? { u: x.it.u, tm: x.it.tm } : { hot: !!x.it.hot }), ...(tsSteps(x.it).length ? { s: tsSteps(x.it) } : {}) })) });
export const tsFromRecord = (r, i) => ({ pos: i + 1, q: r.q, later: r.q === 3, it: { t: r.t, imp: r.imp, u: r.u ?? null, hot: r.hot ?? null, tm: r.tm ?? null, st: (r.s || []).join('\n') } });
const tsCard = x => {
  const steps = tsSteps(x.it);
  return `<li class="ts-card"><div class="ts-head"><span class="ts-num" aria-hidden="true">${x.pos}</span><div><p class="ts-title"><span class="sr-only">№${x.pos}. </span>${esc(x.it.t)}</p><p class="saved-date">${esc(tsMeta(x))}</p></div></div>${steps.length ? `<div class="ts-steps"><p class="sr-only">Шаги</p><ol>${steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>` : ''}</li>`;
};
export const tsCards = list => `<ol class="ts-list ts-cards">${list.map(tsCard).join('')}</ol>`;
export const tsMatrix = order => `<div class="mx" role="group" aria-label="Матрица важности и срочности">
    <span class="mx-ax mx-c1" aria-hidden="true">Срочно</span><span class="mx-ax mx-c2" aria-hidden="true">Не срочно</span>
    <span class="mx-ay mx-r1" aria-hidden="true">Важно</span><span class="mx-ay mx-r2" aria-hidden="true">Не важно</span>
    ${[0, 2, 1, 3].map(q => { const rows = order.filter(x => x.q === q); return `<section class="mx-q mx-q${q}"><h3>${TS.quad[q][0]}</h3><p class="mx-sub">${TS.quad[q][1]}</p>${rows.length ? `<ul>${rows.map(x => `<li><b aria-hidden="true">${x.pos}</b><span><span class="sr-only">№${x.pos}. </span>${esc(x.it.t)}</span></li>`).join('')}</ul>` : '<p class="mx-empty">Нет задач</p>'}</section>`; }).join('')}
  </div>`;

export const GPS = {
  priorities: [['health', 'Здоровье и самочувствие', 'сон, силы, телесное и душевное самочувствие'], ['close', 'Близкие и отношения', 'семья, друзья, партнёр, общение'], ['work', 'Работа и учёба', 'задачи, карьера, учёба, результат'], ['money', 'Финансы и устойчивость', 'доход, накопления, долги, спокойствие за завтра'], ['rest', 'Отдых и удовольствие', 'отдых, радость, время для себя'], ['growth', 'Развитие и творчество', 'учиться, пробовать новое, творить'], ['autonomy', 'Самостоятельность и границы', 'решать за себя, говорить «нет», беречь свои границы'], ['contribution', 'Вклад и помощь другим', 'помогать, поддерживать, участвовать в общем деле']],
  ratings: [['toward', 'Приближает', '↗'], ['neutral', 'Не меняет', '→'], ['away', 'Отдаляет', '↘'], ['unknown', 'Пока не понимаю', '?']],
  decisions: [['act', 'Выбираю это действие'], ['change', 'Поищу другой вариант'], ['pause', 'Возьму паузу']],
  starts: ['Согласиться на ', 'Написать ', 'Отказаться от ', 'Купить '],
  drivers: [['tired', 'Усталость', 'усталость'], ['anger', 'Злость или обида', 'злость или обида'], ['fear', 'Страх или тревога', 'страх или тревога'], ['rush', 'Хочется поскорее закончить с этим', 'желание поскорее закончить'], ['duty', '«Надо» или чувство долга', '«надо»'], ['calm', 'Спокойно этого хочу'], ['unsure', 'Не знаю'], ['own', 'Свой вариант']],
  heated: ['tired', 'anger', 'fear', 'rush'],
  max: 3
};
export const gpsPriorities = () => jget('vdoh-gps', []).filter((id, i, a) => typeof id === 'string' && GPS.priorities.some(([k]) => k === id) && a.indexOf(id) === i).slice(0, GPS.max);

export const gpsDone = decision => {
  const lead = { act: 'Выбор сверен с тем, что для тебя важно. Дальше — первый шаг.', change: 'Другой вариант можно проверить так же: «Повторить» начнёт сверку заново.', pause: 'Пауза — тоже выбор. Вернуться к решению можно, когда станет тише.' }[decision];
  const list = { act: [['start', 'чтобы сделать первый шаг']], change: [['problem', 'чтобы придумать другой вариант']], pause: [['wave', 'когда тянет решить прямо сейчас'], ['scen', 'чтобы взглянуть на возможные исходы']] }[decision] || [];
  return { lead, ...practiceEnv.next(list) };
};
export const START_NEXT = [['start', 'чтобы сделать первый шаг по первому делу']];
