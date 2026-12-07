import { $, $$ } from '../core/dom.js';
import { BASIC_NEEDS } from '../core/storage.js';
import { esc, fmtDate } from '../core/format.js';
import { shell, trail } from '../shell/state.js';
import { askConfirm } from '../core/popup.js';
import { vib } from '../core/device.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { RESULT_LIMIT_TEXT, Results } from '../tests/results.js';
import { testEnv } from '../tests/env.js';
import { NEEDS } from '../../data/mood.js';

export function needs(p, host, done) {
  const Q = [
    ...BASIC_NEEDS.map(x => ({ ...x, tip: NEEDS[x.k] })),
    { k: 'sleep', n: 'Сон', q: 'Как спалось последней ночью?', a: ['Хорошо спалось', 'Так себе', 'Почти не спалось'], tip: NEEDS.sleep },
    { k: 'move', n: 'Движение', q: 'Сегодня удалось подвигаться?', a: ['Да', 'Немного', 'Почти весь день сижу или лежу'], tip: NEEDS.walk },
    { k: 'air', n: 'Свет и воздух', q: 'Был ли сегодня дневной свет и свежий воздух?', a: ['Да, на улице', 'Только у окна', 'Нет'], tip: NEEDS.window },
    { k: 'body', n: 'Тело', q: 'Что-то болит или мешает телу?', a: ['Нет', 'Немного', 'Да, сильно'], tip: 'Если что-то болит, позаботься об этом: удобная поза, лекарство, врач. Боль отнимает очень много сил.' },
    { k: 'comfort', n: 'Уют', q: 'Телу сейчас удобно: тепло, одежда не жмёт?', a: ['Да', 'Не очень', 'Нет'], tip: 'Сделай телу удобно: переоденься, укутайся или, наоборот, проветри.' },
    { k: 'quiet', n: 'Тишина', q: 'Было сегодня время побыть в тишине, без экрана?', a: ['Да', 'Чуть-чуть', 'Нет'], tip: 'Выключи звук на телефоне и побудь пять минут в тишине.' },
    { k: 'talk', n: 'Общение', q: 'Был разговор, после которого стало теплее?', a: ['Сегодня', 'На этой неделе', 'Давно'], tip: NEEDS.talk },
    { k: 'rest', n: 'Отдых', q: 'Была пауза, когда можно было ничего не делать?', a: ['Да', 'Совсем короткая', 'Нет'], tip: 'Устрой короткую паузу: десять минут ничего не делать — это тоже дело.' },
    { k: 'joy', n: 'Приятное', q: 'Было что-то приятное просто так?', a: ['Да', 'Мелочь', 'Нет'], tip: 'Сделай одну приятную мелочь: чай, любимая песня, тёплый душ.' },
    { k: 'order', n: 'Порядок', q: 'Вокруг сейчас скорее порядок или хаос?', a: ['Порядок', 'Так себе', 'Хаос'], tip: 'Убери на место пять вещей вокруг — хаос снаружи добавляет хаоса внутри.' }
  ];
  const ans = [];
  let timer = null, recorded = 0;
  const page = g => {
    clearTimeout(timer);
    if (g * 3 >= Q.length) { result(); return; }
    setProgress(g * 3 / Q.length);
    const part = Q.slice(g * 3, g * 3 + 3);
    practiceCheckpoint('needs:page' + ':' + g, () => page(g));
    const s = screen(host, `
          <p class="q-period"><span>${g * 3 + 1}–${g * 3 + part.length} из ${Q.length}</span><span>${esc(part.map(x => x.n).join(' · '))}</span></p>
          <div class="nq-list">${part.map((x, i) => `<div class="nq"><h3 class="nq-q">${esc(x.q)}</h3><div class="seg" role="group" aria-label="${esc(x.q)}">
            ${x.a.map((a, j) => `<button type="button" data-q="${g * 3 + i}" data-a="${2 - j}" aria-pressed="${ans[g * 3 + i] === 2 - j}">${esc(a)}</button>`).join('')}</div></div>`).join('')}</div>
          <div class="q-nav">${g ? '<button class="link-btn" type="button" data-prev>Назад</button>' : ''}</div>`);
    s.querySelector('.nq-q').setAttribute('data-focus', '');
    $$('[data-q]', s).forEach(b => b.addEventListener('click', () => {
      const qi = +b.dataset.q;
      ans[qi] = +b.dataset.a;
      $$(`[data-q="${qi}"]`, s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      vib(8);
      clearTimeout(timer);
      if (part.every((_, i) => ans[g * 3 + i] !== undefined)) timer = setTimeout(() => page(g + 1), 450);
    }));
    const pr = $('[data-prev]', s); if (pr) pr.addEventListener('click', () => page(g - 1));
  };
  const result = () => {
    practiceCheckpoint('needs:result', () => result());
    setProgress(1);
    const ok = ans.filter(x => x === 2).length;
    const prev = Results.last('needs');
    if (!trail.restoring) {
      if (recorded) { Results.remove('needs', recorded); recorded = 0; }
      if ((Results.all().needs || []).length >= 12) askConfirm(RESULT_LIMIT_TEXT, 'Заменить старейший').then(yes => { if (yes) { recorded = Results.add('needs', ok, true); if (recorded) testEnv.changed(); } });
      else recorded = Results.add('needs', ok);
    }
    testEnv.changed();
    shell.stepBack = () => page(Math.ceil(Q.length / 3) - 1);
    const N = Q.length, seg = 2 * Math.PI / N;
    const wedge = (i, r1) => {
      const a0 = -Math.PI / 2 + i * seg + .03, a1 = a0 + seg - .06, r0 = 44;
      const p = (r, a) => `${(120 + r * Math.cos(a)).toFixed(1)} ${(120 + r * Math.sin(a)).toFixed(1)}`;
      return `M${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`;
    };
    const lack = Q.map((x, i) => ({ ...x, v: ans[i] })).filter(x => x.v < 2).sort((a, b) => a.v - b.v);
    const s = screen(host, `
          <div class="needs-map" role="img" aria-label="В порядке ${ok} из ${N}">
            <svg viewBox="-16 -8 272 256">${Q.map((x, i) => {
          const v = ans[i], r1 = v === 2 ? 94 : v === 1 ? 74 : 56;
          const am = -Math.PI / 2 + (i + .5) * seg;
          return `<path class="nw v${v}" d="${wedge(i, r1)}" style="--k:${i}"/><text class="nw-t" x="${(120 + 116 * Math.cos(am)).toFixed(1)}" y="${(123 + 112 * Math.sin(am)).toFixed(1)}">${esc(x.n)}</text>`;
        }).join('')}</svg>
            <div class="needs-c"><b>${ok}</b><span>из ${N} в порядке</span></div>
          </div>
          ${prev ? (() => {
        const d = ok - prev.v, seg = (n, c) => Array.from({ length: N }, (_, i) => `<i${i < n ? ' class="on"' : ''} style="--k:${i}"></i>`).join('');
        const txt = d > 0 ? `↑ На ${d} больше в порядке, чем в прошлый раз` : d < 0 ? `↓ На ${-d} меньше — такое бывает, день на день не приходится` : 'Столько же, сколько в прошлый раз';
        const row = (cls, label, n) => `<div class="np-row ${cls}"><span class="np-l">${label}</span><span class="np-bar">${seg(n)}</span><b class="np-n">${n}<small> из ${N}</small></b></div>`;
        return `<div class="needs-prev" role="img" aria-label="Сейчас ${ok} из ${N}. ${fmtDate(prev.t)}: ${prev.v} из ${N}. ${txt.slice(2)}">${row('cur', 'Сейчас', ok)}${row('old', fmtDate(prev.t), prev.v)}<p class="np-d ${d > 0 ? 'up' : d < 0 ? 'down' : ''}" aria-hidden="true">${esc(txt)}</p></div>`;
      })() : ''}
          ${lack.length ? `<div class="needs"><h3>Сначала о простом</h3><ul>${lack.map(x => `<li><button class="need" type="button" aria-pressed="false"><span class="need-box" aria-hidden="true"></span><span><b>${esc(x.n)}.</b> ${esc(x.tip)}</span></button></li>`).join('')}</ul></div>`
        : '<p class="sh-lead">Похоже, с базовым всё в порядке. Значит, дело в чём-то другом — можно отметить состояние на поле «Как ты сейчас?» или назвать чувство в «Колесе эмоций».</p>'}
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button>
          <button class="link-btn" type="button" data-again>Пройти заново</button></div>`);
    $$('.need', s).forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); if (on) vib(12); }));
    $('[data-done]', s).addEventListener('click', done);
    $('[data-again]', s).addEventListener('click', () => { ans.length = 0; recorded = 0; page(0); });
  };
  page(0);
  return () => clearTimeout(timer);
}
