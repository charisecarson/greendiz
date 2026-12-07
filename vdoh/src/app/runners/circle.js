import { $, $$ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { setLabel, vib } from '../core/device.js';
import { shell } from '../shell/state.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';

export function circle(p, host, done) {
  let items = [], zone = {}, timer = null;
  const Z = [['in', 'Влияю'], ['part', 'Влияю частично'], ['out', 'Не влияю']];
  const write = () => {
    practiceCheckpoint('circle:write', () => write());
    clearTimeout(timer);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>О чём беспокоишься?</h2>
          <p class="sh-lead">Всё, что приходит в голову, — по заботе на строку.</p>
          <label class="sr-only" for="cf">Заботы</label><textarea class="field" id="cf" rows="7" placeholder="Здоровье мамы&#10;Дедлайн в пятницу&#10;Цены растут"></textarea>
          <p class="privacy">Текст остаётся только на этом устройстве.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Разложить по кругам</button></div>`);
    const f = $('#cf', s), nx = $('[data-next]', s);
    f.value = items.join('\n');
    const upd = () => { nx.disabled = !f.value.trim(); }; f.addEventListener('input', upd); upd();
    nx.addEventListener('click', () => {
      const old = new Map(items.map((t, k) => [t, zone[k]]));
      items = f.value.split('\n').map(x => x.trim()).filter(Boolean);
      zone = {};
      items.forEach((t, k) => { if (old.get(t)) zone[k] = old.get(t); });
      const first = items.findIndex((_, k) => !zone[k]);
      sort(first < 0 ? items.length - 1 : first);
    });
  };
  const spots = () => {
    const by = { in: [], part: [], out: [] }, at = {};
    items.forEach((_, k) => { if (zone[k]) by[zone[k]].push(k); });
    const put = (k, r, a) => { at[k] = [160 + r * Math.cos(a), 160 + r * Math.sin(a)]; };
    by.in.forEach((k, i, l) => {
      const n = l.length;
      if (n === 1) put(k, 0, 0);
      else put(k, n === 2 ? 15 : n === 3 ? 19 : n <= 5 ? 25 : 29, -Math.PI / 2 + 2 * Math.PI * i / n + (n % 2 ? 0 : Math.PI / n));
      at[k][1] += 12;
    });
    [['part', 76, 36], ['out', 125, 22]].forEach(([z, r, gap]) => {
      const l = by[z], n = l.length, arc = 360 - 2 * gap, tight = n > Math.floor(arc * Math.PI / 180 * r / 25);
      l.forEach((k, i) => put(k, r + (tight ? (i % 2 ? 9 : -9) : 0), (-90 + gap + arc * (i + .5) / n) * Math.PI / 180));
    });
    return at;
  };
  const rings = big => {
    const at = spots();
    return `<svg class="cinf${big ? ' big' : ''}" viewBox="0 0 320 320" aria-hidden="true">
        <circle cx="160" cy="160" r="150" class="ci-out"/><circle cx="160" cy="160" r="100" class="ci-part"/><circle cx="160" cy="160" r="52" class="ci-in"/>
        <text x="160" y="40" class="ci-t">не влияю</text><text x="160" y="90" class="ci-t">частично</text><text x="160" y="127" class="ci-t in">влияю</text>
        ${items.map((_, k) => at[k] ? `<g class="ci-dot ${zone[k]}"><circle cx="${at[k][0].toFixed(1)}" cy="${at[k][1].toFixed(1)}" r="11"/><text x="${at[k][0].toFixed(1)}" y="${(at[k][1] + 4.2).toFixed(1)}">${k + 1}</text></g>` : '').join('')}</svg>`;
  };
  const sort = k => {
    clearTimeout(timer);
    setProgress(k / items.length);
    if (k >= items.length) { result(); return; }
    practiceCheckpoint('circle:sort' + ':' + k, () => sort(k));
    const s = screen(host, `${rings()}<p class="q-period"><span>Забота ${k + 1} из ${items.length}</span></p>
          <h2 class="q-text" style="min-height:0" data-focus>${esc(items[k])}</h2>
          <div class="opts">${Z.map(([z, n]) => `<button class="opt${zone[k] === z ? ' sel' : ''}" type="button" data-z="${z}">${n}</button>`).join('')}</div>
          <div class="q-nav"><button class="link-btn" type="button" data-back>${k ? 'Назад' : 'Изменить список'}</button></div>`);
    $$('[data-z]', s).forEach(b => b.addEventListener('click', () => { $$('[data-z]', s).forEach(x => x.classList.toggle('sel', x === b)); zone[k] = b.dataset.z; vib(10); clearTimeout(timer); timer = setTimeout(() => sort(k + 1), 260); }));
    $('[data-back]', s).addEventListener('click', () => (k ? sort(k - 1) : write()));
  };
  const result = () => {
    practiceCheckpoint('circle:result', () => result());
    const g = z => items.map((t, k) => ({ t, n: k + 1 })).filter((_, k) => zone[k] === z);
    const own = g('in'), part = g('part'), out = g('out');
    const list = a => `<ul class="ci-list">${a.map(x => `<li><i aria-hidden="true">${x.n}</i><span>${esc(x.t)}</span></li>`).join('')}</ul>`;
    const card = (z, name, a, note, extra) => `<div class="ci-card ci-${z}"><div class="ci-head"><h3>${name}</h3><b aria-label="${a.length} из ${items.length}">${a.length}</b></div>${list(a)}<p class="ci-note"${z === 'out' ? ' data-out-t' : ''}>${note}</p>${extra || ''}</div>`;
    const stats = [['in', 'влияю', own], ['part', 'частично', part], ['out', 'не влияю', out]];
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Твой круг влияния</h2>
          ${rings(true)}
          <div class="ci-stats">${stats.map(([z, n, a]) => `<div class="ci-stat ci-${z}${a.length ? '' : ' zero'}"><b>${a.length}</b><span>${n}</span></div>`).join('')}</div>
          ${own.length || part.length ? '' : '<div class="ci-card ci-in ci-none"><p class="ci-note">Похоже, почти всё сейчас вне твоих рук. Тогда лучшее, что можно сделать, — позаботиться о себе, пока это так.</p></div>'}
          ${own.length ? card('in', 'Влияю', own, 'Сюда стоит вкладывать силы. Выбери одно и подумай о маленьком шаге.') : ''}
          ${part.length ? card('part', 'Влияю частично', part, 'Здесь стоит найти свою часть: что именно зависит от тебя — слова, подготовка, просьба о помощи.') : ''}
          ${out.length ? card('out', 'Не зависит от меня', out, 'На это уходят силы, но изменить это нельзя. Можно разрешить себе отпустить — хотя бы на сегодня.', '<button class="btn btn-ink" type="button" data-rel>Отпустить</button>') : ''}
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button></div>`);
    shell.stepBack = () => { clearTimeout(timer); sort(items.length - 1); };
    const rel = $('[data-rel]', s);
    if (rel) rel.addEventListener('click', () => {
      rel.disabled = true;
      const rows = $$('.ci-out .ci-list li', s);
      rows.forEach((li, k) => li.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-18px)', filter: 'blur(8px)' }], { duration: 1000, delay: k * 150, fill: 'forwards' }));
      timer = setTimeout(() => { $('.ci-out .ci-list', s).hidden = true; rel.hidden = true; setLabel($('[data-out-t]', s), 'Отпущено. Если снова начнёт тянуть — можно вернуться сюда.'); }, 1000 + rows.length * 150);
    });
    $('[data-done]', s).addEventListener('click', done);
  };
  write();
  return () => clearTimeout(timer);
}
