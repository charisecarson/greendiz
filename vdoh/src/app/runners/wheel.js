import { $, $$ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { vib } from '../core/device.js';
import { previousPracticeStep, screen } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { practiceEnv } from '../practice/env.js';
import { WHEEL_COPY, WHEEL_DYADS, WHEEL_EMOTIONS, WHEEL_HINTS, WHEEL_SYN } from '../../data/wheel.js';

export function wheel(p, host, done) {
  const F = WHEEL_EMOTIONS, H = WHEEL_HINTS, SYN = WHEEL_SYN;
  const R = [[46, 92], [92, 136], [136, 178]], C = 180;
  const pt = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
  const sector = (r0, r1, a0, a1) => {
    const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r1} ${r1} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r0} ${r0} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
  };
  const sel = new Set();
  let mode = 'wheel', hint = '', query = '';
  const wrapped = { 'восхищение': ['восхи-', 'щение'], 'бдительность': ['бдитель-', 'ность'], 'задумчивость': ['задумчи-', 'вость'], 'раздражение': ['раздра-', 'жение'] };
  const arc = (i, j) => { const a0 = -Math.PI + i * Math.PI / 4, a1 = a0 + Math.PI / 4; return { a0, a1, am: (a0 + a1) / 2, r: R[j] }; };
  let cells = '';
  F.forEach((f, i) => {
    R.forEach(([r0, r1], j) => {
      const { a0, a1, am } = arc(i, j);
      const [tx, ty] = pt((r0 + r1) / 2, am);
      let deg = am * 180 / Math.PI + 90; if (am > 0) deg -= 180;
      const lines = wrapped[f.w[j]] || [f.w[j]];
      cells += `<g class="wcell${f.good ? ' good' : ''}" data-f="${i}" data-j="${j}" role="button" tabindex="0" aria-pressed="false" aria-label="${esc(f.w[j])}">
            <path d="${sector(r0, r1, a0 + .012, a1 - .012)}"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${lines.map((line, k) => `<tspan x="${tx.toFixed(1)}" dy="${k ? 12 : lines.length > 1 ? -6 : 0}">${esc(line)}</tspan>`).join('')}</text></g>`;
    });
  });
  const miniSVG = () => `<svg class="wmini" viewBox="0 0 360 360" aria-hidden="true" focusable="false">${F.map((f, i) => R.map(([r0, r1], j) => { const { a0, a1 } = arc(i, j); return `<path data-f="${i}"${sel.has(i + '-' + j) ? ' class="on"' : ''} d="${sector(r0, r1, a0 + .012, a1 - .012)}"/>`; }).join('')).join('')}<circle cx="180" cy="180" r="42" class="wheel-hub"/></svg>`;
  const listHTML = F.map((f, i) => `<div class="wlist-row" data-lrow="${i}"><span class="wlist-n">${esc(f.n)}</span><div class="wlist-b">${f.w.map((w, j) => `<button class="chip" type="button" data-lf="${i}" data-lj="${j}" aria-pressed="false"><span class="wdots" aria-hidden="true">${[0, 1, 2].map(d => `<i${d < 3 - j ? ' class="on"' : ''}></i>`).join('')}</span>${esc(w)}</button>`).join('')}</div></div>`).join('');
  const chips = list => list.map(h => `<button class="chip" type="button" data-hint="${h.id}" aria-pressed="false">${esc(h.t)}</button>`).join('');
  const famIdx = id => F.findIndex(f => f.id === id);
  const LEAD = { wheel: 'Коснись подходящих секторов: ближе к центру — сильнее, к краю — мягче.', list: 'Выбери подходящие слова. Точки показывают силу чувства: три — самое сильное.' };
  const norm = x => String(x).toLowerCase().replace(/ё/g, 'е').trim();
  const index = [];
  F.forEach((f, i) => f.w.forEach((w, j) => index.push({ key: i + '-' + j, label: w, sub: f.n, terms: [w, ...(SYN[i + '-' + j] || [])].map(norm) })));
  [...H.words, ...H.body].forEach(h => index.push({ hint: h.id, label: h.t, sub: 'подсказка', terms: [norm(h.t)] }));
  const search = raw => {
    const q = norm(raw);
    if (q.length < 2) return [];
    const stem = q.length >= 6 ? q.slice(0, q.length - 3) : q;
    return index.filter(e => e.terms.some(t => t.split(/[\s,-]+/).some(w => w.startsWith(q) || w.startsWith(stem)))).slice(0, 6);
  };
  const wheelCard = html => `<div class="wheel-card">${html}</div>`;
  const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
  const keysSorted = () => [...sel].sort((a, b) => { const [fa, ja] = a.split('-').map(Number), [fb, jb] = b.split('-').map(Number); return fa - fb || ja - jb; });
  const wordOf = k => { const [i, j] = k.split('-').map(Number); return F[i].w[j]; };
  const pick = () => {
    practiceCheckpoint('wheel:pick', () => pick());
    const s = screen(host, `
          <p class="sh-lead" style="margin-top:6px" data-lead>${esc(LEAD.wheel)}</p>
          <div class="seg seg-touch wheel-mode" role="group" aria-label="Вид выбора"><button type="button" data-mode="wheel" aria-pressed="true">Колесо</button><button type="button" data-mode="list" aria-pressed="false">Список</button></div>
          <div class="wheel-find">
            <label class="sr-only" for="wheelQ">Найти слово</label>
            <input class="field wheel-q" id="wheelQ" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Найти слово: обида, бесит, пустота" value="${esc(query)}">
            <div class="wheel-results" data-results aria-live="polite"></div>
            <div class="wheel-chips-row" data-suggest role="group" aria-label="Подсказки">${chips(H.words)}<span class="wheel-chips-sep">в теле</span>${chips(H.body)}</div>
            <div class="wheel-hint" data-hint-box aria-live="polite" aria-atomic="true"></div>
          </div>
          <div class="wheel-wrap" data-view="wheel"><svg class="wheel" viewBox="0 0 360 360">${cells}<circle cx="180" cy="180" r="42" class="wheel-hub"/><text x="180" y="176" class="wheel-hub-t" data-hub1>что</text><text x="180" y="192" class="wheel-hub-t" data-hub2>со мной?</text></svg></div>
          <div class="wlist" data-view="list" hidden>${listHTML}</div>
          <div data-explanation aria-live="polite" aria-atomic="true"></div>
          <div class="wheel-bar"><p class="wheel-bar-sum" data-sum aria-live="polite"></p><button class="btn btn-primary" type="button" data-done disabled>Дальше</button></div>`);
    const hub = (t1, y1, size, t2, y2) => {
      const a = $('[data-hub1]', s), b = $('[data-hub2]', s);
      a.textContent = t1; a.setAttribute('y', y1); a.style.fontSize = size ? size + 'px' : '';
      b.textContent = t2; b.setAttribute('y', y2); b.style.fontSize = size && t2 ? '14px' : '';
    };
    const syncHub = () => {
      if (!sel.size) hub('что', 176, 0, 'со мной?', 192);
      else if (sel.size === 1) { const w = wordOf([...sel][0]); hub(w, 187, w.length <= 7 ? 19 : w.length <= 9 ? 15 : 12.5, '', 192); }
      else hub(String(sel.size), 180, 26, 'выбрано', 198);
    };
    const sync = () => {
      $$('.wcell', s).forEach(c => { const on = sel.has(c.dataset.f + '-' + c.dataset.j); c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
      $$('[data-lf]', s).forEach(b => b.setAttribute('aria-pressed', String(sel.has(b.dataset.lf + '-' + b.dataset.lj))));
      $$('[data-rkey]', s).forEach(b => b.setAttribute('aria-pressed', String(sel.has(b.dataset.rkey))));
      $('[data-sum]', s).textContent = sel.size ? 'Выбрано: ' + keysSorted().map(wordOf).join(', ') : 'Выбери хотя бы одно чувство';
      syncHub();
    };
    const showHint = () => {
      const h = [...H.words, ...H.body].find(x => x.id === hint);
      const lit = h ? new Set(h.f.map(famIdx)) : new Set();
      $$('.wcell', s).forEach(c => c.classList.toggle('hint', lit.has(+c.dataset.f)));
      $$('[data-lrow]', s).forEach(r => r.classList.toggle('hint', lit.has(+r.dataset.lrow)));
      $$('[data-hint]', s).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hint === hint)));
      $('[data-hint-box]', s).innerHTML = h ? `<p><b>${esc(cap(h.t))}.</b> ${esc(h.d)}</p><p class="wheel-hint-on">${mode === 'list' ? 'В списке выделено' : 'На колесе выделено'}: ${esc(h.f.map(id => F[famIdx(id)].n.toLowerCase()).join(', '))}. ${esc(H.caveat)}</p>` : '';
    };
    const showResults = () => {
      const box = $('[data-results]', s), sug = $('[data-suggest]', s);
      const q = query.trim();
      sug.hidden = q.length > 0;
      if (!q) { box.innerHTML = ''; return; }
      const found = search(q);
      box.innerHTML = found.length
        ? found.map(e => `<button class="chip wfind-r" type="button" ${e.key ? `data-rkey="${e.key}"` : `data-rhint="${e.hint}"`} aria-pressed="false">${esc(e.label)}<small>${esc(e.sub)}</small></button>`).join('')
        : '<p class="wheel-none">Такого слова нет в списке. Попробуй близкое по смыслу или очисти поле и открой подсказки.</p>';
      $$('[data-rkey]', box).forEach(b => b.addEventListener('click', () => toggle(b.dataset.rkey)));
      $$('[data-rhint]', box).forEach(b => b.addEventListener('click', () => { hint = hint === b.dataset.rhint ? '' : b.dataset.rhint; showHint(); }));
      sync();
    };
    const upd = () => {
      const fams = [...new Set([...sel].map(k => +k.split('-')[0]))];
      const strong = [...sel].some(k => k.endsWith('-0') && ['fear', 'sadness', 'disgust', 'anger'].includes(F[+k.split('-')[0]].id));
      const families = new Set(fams.map(i => F[i].id));
      const dyads = WHEEL_DYADS.filter(([a, b]) => families.has(a) && families.has(b));
      const familyName = id => F.find(f => f.id === id).n;
      const seen = new Set(), recs = [];
      fams.forEach(i => (F[i].rec || []).forEach(id => { if (recs.length < 3 && !seen.has(id) && practiceEnv.has(id)) { seen.add(id); recs.push([id, F[i].why]); } }));
      $('[data-explanation]', s).innerHTML = sel.size ? `
            <div class="chat wheel-notes">${fams.map(i => { const words = [...sel].filter(k => +k.split('-')[0] === i).map(k => F[i].w[+k.split('-')[1]]); return wheelCard(`<b>${esc(words.join(', '))}</b><span class="wheel-family">${esc(F[i].n)}</span>${esc(F[i].note)}<details class="wheel-det"><summary>В теле и что может быть нужно</summary><span class="wheel-more"><b>В теле бывает:</b> ${esc(F[i].body)}.</span><span class="wheel-more"><b>Может быть нужно:</b> ${esc(F[i].need)}.</span></details>`); }).join('')}</div>
            ${strong ? `<div class="chat wheel-notes">${wheelCard('Чувство сильное. Если сейчас трудно думать, начни с дыхания — разбираться можно потом.')}</div>` : ''}
            ${sel.size > 1 ? `<div class="wheel-combinations" data-combinations>${dyads.length ? `<h3>${esc(WHEEL_COPY.combinationTitle)}</h3><ul>${dyads.map(([a, b, name]) => `<li data-dyad="${a}-${b}"><b>${esc(name)}</b> — ${esc(familyName(a))} + ${esc(familyName(b))}</li>`).join('')}</ul><p>${esc(WHEEL_COPY.caveat)}</p>` : `<p>${esc(fams.length === 1 ? WHEEL_COPY.shades : WHEEL_COPY.mixed)}</p>`}</div>` : ''}
            ${fams.every(i => F[i].good) ? `<div class="chat wheel-notes">${wheelCard('Заметь, что именно даёт это чувство, — к этому можно возвращаться.')}</div>` : ''}
            ${recs.length ? practiceEnv.block('Что может помочь', recs).html : ''}` : '';
      $('[data-done]', s).disabled = !sel.size;
      practiceEnv.bind(s);
    };
    const toggle = key => { const on = !sel.has(key); if (on) sel.add(key); else sel.delete(key); sync(); vib(10); upd(); };
    $$('.wcell', s).forEach(c => {
      const key = c.dataset.f + '-' + c.dataset.j;
      c.addEventListener('click', () => toggle(key));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(key); } });
    });
    $$('[data-lf]', s).forEach(b => b.addEventListener('click', () => toggle(b.dataset.lf + '-' + b.dataset.lj)));
    $$('[data-mode]', s).forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      $$('[data-mode]', s).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.mode === mode)));
      $$('[data-view]', s).forEach(v => { v.hidden = v.dataset.view !== mode; });
      $('[data-lead]', s).textContent = LEAD[mode];
      showHint();
    }));
    $$('[data-hint]', s).forEach(b => b.addEventListener('click', () => { hint = hint === b.dataset.hint ? '' : b.dataset.hint; showHint(); }));
    $('#wheelQ', s).addEventListener('input', e => { query = e.target.value; showResults(); });
    sync();
    showHint();
    showResults();
    upd();
    $('[data-done]', s).addEventListener('click', () => finish());
  };
  const finish = () => {
    const keys = keysSorted();
    const fams = [...new Set(keys.map(k => +k.split('-')[0]))];
    const ASK = [
      ['yes', 'Стало яснее', 'Хорошо. Названное чувство проще заметить, когда оно вернётся.'],
      ['same', 'Примерно так же', 'Так бывает: иногда ясность приходит позже. Можно отметить ещё чувства или заглянуть в подсказки к ощущениям в теле.'],
      ['no', 'Пока не ясно', 'Это нормально: не у каждого чувства сразу находится слово. Можно вернуться к колесу, поискать слово в подсказках или начать с дыхания.']
    ];
    done({
      html: `<div class="wheel-result" data-wheel-result>
            ${miniSVG()}
            <h3 class="mini-h">Твои слова</h3>
            <ul class="wres-words">${keys.map(k => { const i = +k.split('-')[0]; return `<li><b>${esc(wordOf(k))}</b><span>${esc(F[i].n)}</span></li>`; }).join('')}</ul>
            <h3 class="mini-h">Что может быть нужно</h3>
            <ul class="wres-needs">${fams.map(i => `<li><b>${esc(F[i].n)}.</b> ${esc(cap(F[i].need))}.</li>`).join('')}</ul>
            <h3 class="mini-h">Стало ли яснее, что ты чувствуешь?</h3>
            <div class="opts" data-clarity role="group" aria-label="Стало ли яснее">${ASK.map(([id, t]) => `<button class="opt" type="button" data-ask="${id}">${esc(t)}</button>`).join('')}</div>
            <p class="wheel-clarity-note" data-clarity-note aria-live="polite"></p>
            <button class="btn btn-ghost btn-wide" type="button" data-wheel-more>Отметить ещё чувство</button>
          </div>`,
      bind(s) {
        $$('[data-ask]', s).forEach(b => b.addEventListener('click', () => {
          $$('[data-ask]', s).forEach(x => x.classList.toggle('sel', x === b));
          $('[data-clarity-note]', s).textContent = ASK.find(a => a[0] === b.dataset.ask)[2];
        }));
        $('[data-wheel-more]', s).addEventListener('click', () => previousPracticeStep());
      }
    });
  };
  pick();
  return () => {};
}
