import { $, $$ } from '../core/dom.js';
import { isObj, jget, jset } from '../core/storage.js';
import { clamp01, esc, fmtDate } from '../core/format.js';
import { toast } from '../core/ui.js';
import { askConfirm } from '../core/popup.js';
import { testEnv } from './env.js';
import { TESTS } from '../../data/tests.js';

export const Results = {
  all() {
    const r = jget('vdoh-results', {}), out = {};
    for (const k in r) if (Array.isArray(r[k])) out[k] = r[k].filter(isObj).map(x => ({ t: +x.t || 0, v: +x.v })).filter(x => Number.isFinite(x.v));
    return out;
  },
  last(key) { const l = this.all()[key]; return Array.isArray(l) && l.length ? l[l.length - 1] : null; },
  list(key) { return (this.all()[key] || []).sort((a, b) => a.t - b.t); },
  add(key, v, replace = false) {
    const a = this.all(), list = Array.isArray(a[key]) ? a[key].slice() : [];
    if (list.length >= 12) {
      if (!replace) return 0;
      const oldest = list.reduce((a,x,i)=>x.t<list[a].t?i:a,0); list.splice(oldest,1);
    }
    const t = Math.max(Date.now(), ...list.map(x => x.t + 1));
    list.push({t,v});a[key]=list;return jset('vdoh-results',a) ? t : 0;
  },
  remove(key, t) {
    const a = this.all(), list = a[key] || [], i = list.findIndex(x => x.t === t);
    if (i < 0) return null;
    const [item] = list.splice(i, 1);
    if (list.length) a[key] = list; else delete a[key];
    return jset('vdoh-results', a) ? item : null;
  },
  restore(key, item) {
    const a = this.all(), list = a[key] || [];
    if (list.length >= 12 || list.some(x => x.t === item.t)) return false;
    a[key] = [...list, item].sort((x, y) => x.t - y.t);
    return jset('vdoh-results', a);
  }
};
export const RESULT_LIMIT_TEXT = 'Достигнут лимит результатов этого теста. Заменить старейший результат новым?';
const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
function resultChartHTML(key, nowT, width) {
  const T = TESTS[key], list = Results.list(key).slice(-12);
  if (list.length < 2) return '';
  const W = Math.max(260, Math.round(width || 350)), top = 24, bot = 150, slot = (W - 8) / list.length, bw = Math.min(18, slot * .6);
  const bars = list.map((x, i) => {
    const cx = 4 + slot * (i + .5), h = Math.max(2, (bot - top) * clamp01(x.v / T.max)), d = new Date(x.t), now = x.t === nowT ? ' now' : '';
    return `<rect class="thist-bar${now}" x="${(cx - bw / 2).toFixed(1)}" y="${(bot - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4"/><text class="thist-val${now}" x="${cx.toFixed(1)}" y="${(bot - h - 6).toFixed(1)}" text-anchor="middle">${x.v}</text><text x="${cx.toFixed(1)}" y="${bot + 18}" text-anchor="middle">${d.getDate()}</text><text x="${cx.toFixed(1)}" y="${bot + 33}" text-anchor="middle">${MONTHS_SHORT[d.getMonth()]}</text>`;
  }).join('');
  return `<h3 class="rec-h">Прошлые результаты</h3><p class="thist-note">${T.good ? 'Чем выше столбец, тем лучше самочувствие.' : 'Чем выше столбец, тем тяжелее.'}</p><svg class="thist-chart" viewBox="0 0 ${W} 190" aria-hidden="true"><line class="thist-grid" x1="4" x2="${W - 4}" y1="${bot}" y2="${bot}"/>${bars}</svg><ul class="sr-only">${list.map(x => `<li>${esc(fmtDate(x.t))}: ${x.v} из ${T.max}</li>`).join('')}</ul>`;
}
export function bindResultHistory(s, key, saved) {
  const box = $('[data-thist]', s), del = $('[data-res-del]', s);
  const sync = () => {
    const on = !!saved.t && Results.list(key).some(x => x.t === saved.t);
    box.innerHTML = resultChartHTML(key, on ? saved.t : 0, box.getBoundingClientRect().width);
    del.hidden = !on;
    $$('[data-res-unsaved]', s).forEach(x => x.hidden = on);
    $$('[data-res-kept]', s).forEach(x => x.hidden = !on);
  };
  sync();
  del.addEventListener('click', async () => {
    if (!await askConfirm('Удалить этот результат?', 'Удалить')) return;
    const item = Results.remove(key, saved.t); if (!item) return;
    sync(); testEnv.changed();
    $('[data-again]', s)?.focus({ preventScroll: true });
    toast('Результат удалён.', { label: 'Отменить', run: () => {
      if (!Results.restore(key, item)) { toast('Не удалось вернуть результат.'); return; }
      if (s.isConnected) sync();
      testEnv.changed();
    } });
  });
}
