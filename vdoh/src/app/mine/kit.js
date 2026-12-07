import { $$ } from '../core/dom.js';
import { jraw, mineKey, rawList, safe } from '../core/storage.js';
import { esc } from '../core/format.js';
import { vib } from '../core/device.js';
import { mineImage, validRecord } from './valid.js';

export function paperHTML(text, ps) {
  const lines = t => String(t || '').split('\n').map(x => `<p>${x.split(/\s+/).filter(Boolean).map(w => `<span>${esc(w)}</span>`).join(' ') || '&nbsp;'}</p>`).join('');
  return lines(text) + (ps ? `<div class="lp-ps">${lines('P. S. ' + ps)}</div>` : '');
}
export function burnPaper(paper) {
  const words = $$('span', paper);
  paper.classList.add('burning');
  words.forEach((w, i) => {
    const dx = (Math.random() - .5) * 60, dy = -40 - Math.random() * 90, r = (Math.random() - .5) * 50;
    w.animate([
      { opacity: 1, transform: 'none', filter: 'blur(0)', color: 'inherit' },
      { opacity: .9, color: '#E08A3C', offset: .25 },
      { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${r}deg) scale(.6)`, filter: 'blur(6px)' }
    ], { duration: 1400 + Math.random() * 700, delay: Math.min(2200, i * 28) + Math.random() * 200, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'forwards' });
  });
  vib(30);
  return Math.min(2200, words.length * 28) + 2300;
}
export const mineDate = t => Number.isFinite(+t) && +t > 0 ? new Date(+t).toLocaleString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Дата не сохранена';
export const mineButton = (attr, text, primary = false) => `<button type="button" class="btn ${primary ? 'btn-primary' : 'btn-ghost'} btn-wide" ${attr}>${text}</button>`;
export const MINE_GLYPH = {
  diary: '<path d="M12 9h15v38H12a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5zM27 9h17a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H27M34 19h8M34 27h8M34 35h5"/><circle class="dot" cx="16" cy="20" r="2.6"/>',
  favorites: '<path d="M4.667 22.167a12.833 12.833 0 0 1 22.379-8.577 1.307 1.307 0 0 0 1.908 0A12.81 12.81 0 0 1 51.333 22.167c0 5.343-3.5 9.333-7 12.833L31.52 47.397a4.667 4.667 0 0 1-7 .044L11.667 35c-3.5-3.5-7-7.467-7-12.833"/><circle class="dot" cx="28" cy="21" r="2.6"/>',
  history: '<path d="M10 19a20 20 0 1 1-1 17M6 9v13h13M28 15v13l9 6"/><circle class="dot" cx="28" cy="28" r="2.6"/>',
  saved: '<path d="M8 18h40v29H8zM5 9h46v9H5zM22 29h12"/><circle class="dot" cx="28" cy="13.5" r="2.6"/>',
  notes: '<path d="M31 9H12v38h32V28M21 34l2-9L41 7l8 8-18 18zM37 11l8 8"/><circle class="dot" cx="21" cy="41" r="2.6"/>',
  grief: '<path d="M28 20c-4-6-2-12 0-14 2 2 4 8 0 14z"/><rect x="22" y="22" width="12" height="26" rx="2"/><path d="M14 48h28"/><circle class="dot" cx="28" cy="14" r="2"/>',
  data: '<path d="M8 14h40M8 28h40M8 42h40"/><circle cx="18" cy="14" r="4" class="mine-knob"/><circle cx="38" cy="28" r="4" class="mine-knob"/><circle cx="24" cy="42" r="4" class="mine-knob"/><circle class="dot" cx="38" cy="28" r="2.6"/>'
};
export const mineCount = b => {
  const key = mineKey[b.key];
  if (['vdoh-plan-hard','vdoh-support','vdoh-timeout'].includes(key)) return +(jraw(key, null) !== null);
  if (key) return rawList(key).filter(x => b.key !== 'wave' || !validRecord(key,x) || +x.sum > 0).length;
  return safe(b.n, 0);
};
export const mineDrawing = x => mineImage(x.img) ? `<img class="mine-drawing" src="${mineImage(x.img)}" alt="Сохранённый рисунок">` : '<p>Не удалось прочитать рисунок.</p>';
export function valuesCompass(rs, names, focus = -1, cur = -1, labelled = false) {
  const ang = i => (-90 + i * 72) * Math.PI / 180, pt = (i, r, d = 0) => { const a = ang(i) + d * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; }, f = q => q.map(n => n.toFixed(1)).join(',');
  const ticks = Array.from({ length: 72 }, (_, t) => { const a = t * 5 * Math.PI / 180; return `M${f([100 + 81 * Math.cos(a), 100 + 81 * Math.sin(a)])}L${f([100 + 77 * Math.cos(a), 100 + 77 * Math.sin(a)])}`; }).join('');
  const rays = rs.map((x, i) => {
    if (x === null) return `<line class="vc-miss" x1="100" y1="100" x2="${pt(i, 72)[0].toFixed(1)}" y2="${pt(i, 72)[1].toFixed(1)}"/>`;
    const L = 10 + x * 6.2, tip = pt(i, L), on = focus === i;
    return `<polygon class="vc-ray${on ? ' f' : ''}" points="${f(tip)} ${f(pt(i, L * .34, 13))} ${f(pt(i, -7))} ${f(pt(i, L * .34, -13))}"/>${on ? `<circle class="vc-tip" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="3.2"/>` : ''}`;
  }).join('');
  const labs = names.map((n, i) => {
    const [x, y] = pt(i, 99), c = Math.cos(ang(i)), sn = Math.sin(ang(i));
    return `<text class="vc-lab${cur === i || focus === i ? ' cur' : ''}" x="${x.toFixed(1)}" y="${(y + (sn < -.5 ? -2 : sn > .5 ? 11 : 4)).toFixed(1)}" text-anchor="${Math.abs(c) < .3 ? 'middle' : c > 0 ? 'start' : 'end'}">${esc(n)}</text>`;
  }).join('');
  const spokes = names.map((_, i) => `<line class="vc-axis" x1="100" y1="100" x2="${pt(i, 72)[0].toFixed(1)}" y2="${pt(i, 72)[1].toFixed(1)}"/>`).join('');
  const marks = names.map((_, i) => `<line class="vc-north" x1="${pt(i, 81)[0].toFixed(1)}" y1="${pt(i, 81)[1].toFixed(1)}" x2="${pt(i, 72)[0].toFixed(1)}" y2="${pt(i, 72)[1].toFixed(1)}"/>`).join('');
  return `<svg class="vcomp" viewBox="-50 -22 300 236"${labelled ? ' role="img" aria-label="Компас: оценки по пяти областям"' : ' aria-hidden="true"'}><circle class="vc-bezel" cx="100" cy="100" r="86"/><circle class="vc-bezel2" cx="100" cy="100" r="81"/><path class="vc-tick" d="${ticks}"/>${marks}<circle class="vc-ring" cx="100" cy="100" r="26"/><circle class="vc-ring" cx="100" cy="100" r="52"/>${spokes}${rays}<circle class="vc-hub" cx="100" cy="100" r="4.5"/>${labs}</svg>`;
}
const telify = s => esc(s).replace(/(\+?\d[\d\s()-]{5,}\d)/g, m => `<a href="tel:${m.replace(/[^\d+]/g, '')}">${m}</a>`);
export function planHTML(m) {
  const part = (t, l) => (l && l.filter(Boolean).length) ? `<div class="plan-part"><h3>${t}</h3><ul>${l.filter(Boolean).map(x => `<li>${telify(x)}</li>`).join('')}</ul></div>` : '';
  return `<div class="plan">${part('Мои ранние сигналы', m.signs)}${part('Что помогает самостоятельно', m.self)}${part('Кому позвонить или написать', m.people)}${part('Специалисты и службы', m.pros)}${part('Как сделать обстановку безопаснее', m.safe)}
      ${m.why ? `<div class="plan-part plan-why"><h3>Ради чего держаться</h3><p>${esc(m.why)}</p></div>` : ''}
      <div class="plan-part"><h3>Если совсем тяжело</h3><ul><li>Позвони: <a href="tel:112">112</a>, если есть угроза жизни.</li><li>Телефоны, где выслушают прямо сейчас, — внизу страницы «Вдоха».</li></ul></div></div>`;
}
export function timeoutPlanHTML(m) {
  const signs = (m.signs || []).filter(Boolean), cool = (m.cool || []).filter(Boolean);
  const main = m.main || signs[0] || '', others = signs.filter(v => v !== main);
  const tags = l => l.length ? `<ul class="pt-tags">${l.map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : '';
  const quote = t => `<div class="kind-card say-card"><p>${esc(t)}</p></div>`;
  const after = m.after === 'час' ? '1 час' : m.after;
  const parts = [
    ['Замечаю', main ? `<p class="pt-main">${esc(main)}</p>${tags(others)}` : ''],
    ['Говорю и ухожу', m.phrase ? quote(m.phrase) + (m.signal ? `<p class="pt-small">Слово-сигнал</p>${tags([m.signal])}` : '') : ''],
    ['Остываю', after || cool.length ? (after ? `<p class="pt-main">${esc(after)}</p>` : '') + tags(cool) : ''],
    ['Возвращаюсь', m.ya ? quote(m.ya) : '']
  ].filter(x => x[1]);
  return `<div class="plan-t">${parts.map(([t, body], n) => `<section class="pt-sec"><h3 class="pt-lab"><span class="pt-n" aria-hidden="true">${n + 1}</span>${t}</h3>${body}</section>`).join('')}</div>`;
}
