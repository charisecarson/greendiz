import { $, $$ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc, plural } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { withLimit } from '../core/limits.js';
import { vib } from '../core/device.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { bindSlider, sliderHTML } from '../practice/controls.js';
import { valuesCompass } from '../mine/kit.js';

export function values(p, host, done) {
  const SP = [
    { n: 'Отношения и близкие', s: 'Близкие', d: 'Начнём с отношений — с семьёй, друзьями или другими близкими людьми.', v: [
      ['Быть внимательным', ['Выслушать близкого человека 10 минут, отложив телефон.', 'Спросить близкого, как у него дела, и спокойно выслушать ответ.']],
      ['Говорить честно', ['Сказать близкому о небольшой потребности от первого лица: «Мне хотелось бы…».', 'Выбрать спокойное время и поделиться тем, о чём давно хотелось сказать.']],
      ['Поддерживать друг друга', ['Спросить близкого, какая небольшая помощь ему сейчас нужна.', 'Предложить близкому одну конкретную помощь, на которую у тебя есть силы.']],
      ['Уважать границы', ['Спокойно обозначить одну свою границу в ближайшем разговоре.', 'Спросить, удобно ли человеку сейчас разговаривать, и принять его ответ.']],
      ['Быть рядом', ['Предложить близкому время для короткой прогулки или разговора.', 'Написать человеку, с которым хочется сохранять связь.']]
    ] },
    { n: 'Работа или учёба', s: 'Дело', d: 'Теперь о работе или учёбе. Если сейчас это не про тебя, можно пропустить.', v: [
      ['Делать осмысленное', ['Выбрать одну небольшую задачу и записать, зачем она тебе нужна.', 'Выделить 15 минут на часть дела, в которой ты видишь смысл.']],
      ['Развивать мастерство', ['Уделить 15 минут практике одного рабочего или учебного навыка.', 'Попросить конкретную обратную связь по одной своей работе.']],
      ['Сотрудничать', ['Предложить коллеге или тому, с кем учишься, вместе разобрать одну задачу.', 'Поделиться полезной находкой с человеком, которому она пригодится.']],
      ['Проявлять самостоятельность', ['Самостоятельно выбрать способ выполнения одной небольшой задачи.', 'Предложить свой вариант решения в деле, где у тебя есть право выбора.']],
      ['Действовать добросовестно', ['Завершить одну небольшую задачу с тем вниманием, которое ты считаешь достаточным.', 'Проверить одну важную деталь перед передачей своей работы.']]
    ] },
    { n: 'Забота о себе', s: 'Забота о себе', d: 'Перейдём к заботе о себе — телу, самочувствию и тому, как ты обращаешься с собой.', v: [
      ['Замечать свои потребности', ['Остановиться на пару минут и спросить себя: «Что мне сейчас нужно?».', 'Выбрать одну замеченную потребность и сделать для неё что-то небольшое.']],
      ['Относиться к себе бережно', ['Сделать короткую паузу в момент усталости.', 'После небольшой ошибки обратиться к себе так, как к близкому другу.']],
      ['Поддерживать здоровье', ['Выделить время на доступное тебе привычное действие для здоровья.', 'Вернуться к одной полезной привычке в посильном объёме.']],
      ['Уважать свои ограничения', ['Оценить силы перед одним новым обещанием и при необходимости отказаться.', 'Уменьшить объём одной необязательной задачи до посильного.']],
      ['Поддерживать равновесие', ['Оставить в ближайшем дне короткий промежуток без задач.', 'Выбрать время завершения дел на один вечер и попробовать его соблюдать.']]
    ] },
    { n: 'Отдых и увлечения', s: 'Отдых', d: 'А теперь — о времени вне обязательств: что тебе хочется привносить в отдых и увлечения?', v: [
      ['Быть любознательным', ['Уделить 15 минут теме, которая интересна без практической пользы.', 'Попробовать небольшую новую активность, которая тебе любопытна.']],
      ['Творить', ['Уделить 10 минут рисунку, тексту, музыке или другому творческому занятию.', 'Сделать маленькую творческую вещь без оценки результата.']],
      ['Позволять себе играть', ['Выделить 15 минут на игру или занятие ради самого процесса.', 'Вернуться ненадолго к простому развлечению, которое тебе нравится.']],
      ['Замечать красоту', ['Во время прогулки заметить три детали, которые тебе нравятся.', 'Ненадолго включить любимую музыку и послушать её без других дел.']],
      ['Оставлять место для отдыха', ['Выбрать короткое время отдыха и не заполнять его делами.', 'Запланировать 15 минут приятного занятия, от которого ты отдыхаешь.']]
    ] },
    { n: 'Развитие и смыслы', s: 'Смыслы', d: 'Последняя область — развитие и смыслы. Всё, что помогает выбирать свой путь и чувствовать связь с важным.', v: [
      ['Учиться новому', ['Прочитать несколько страниц или посмотреть короткий материал по интересующей теме.', 'Записать один вопрос, в котором хочется разобраться, и найти первый источник.']],
      ['Жить в согласии с собой', ['Перед одним небольшим выбором спросить себя: «Чего хочу именно я?».', 'Записать одно своё убеждение и пример поступка в согласии с ним.']],
      ['Вносить вклад', ['Сделать небольшое полезное дело для человека или сообщества по своему выбору.', 'Поделиться знанием или ресурсом там, где это будет уместно.']],
      ['Быть открытым опыту', ['Попробовать безопасное небольшое действие, новое для тебя.', 'Выслушать непривычную точку зрения с интересом, без обязанности соглашаться.']],
      ['Размышлять о важном', ['Выделить 10 минут и записать, чему хочется дать больше места в жизни.', 'Вернуться к книге, практике или разговору, которые помогают тебе находить смысл.']]
    ] }
  ];
  const fresh = () => SP.map(() => ({ vals: [], rating: null, skipped: false }));
  let st = fresh(), focus = null, step = '';
  const radar = (rs, cur = -1, fcs = -1) => valuesCompass(rs, SP.map(sp => sp.s), fcs, cur);
  const next = k => k >= SP.length ? pickFocus() : ask(k);
  const ask = k => {
    setProgress(k / (SP.length + 1));
    practiceCheckpoint('values:ask:' + k, () => ask(k));
    const a = st[k], sp = SP[k];
    const s = screen(host, `
          ${radar(st.map(x => x.rating), k)}
          <p class="q-period"><span>${k + 1} из ${SP.length}</span></p>
          <h2 class="q-text vc-title" style="min-height:0" data-focus>${esc(sp.n)}</h2>
          <p class="sh-lead">${esc(sp.d)}</p>
          <h3 class="mini-h">Выбери до двух ориентиров или добавь свой.</h3>
          <div class="opts vc-opts" role="group" aria-label="Ориентиры" data-opts></div>
          <p class="sh-note" role="status" data-lim hidden></p>
          <div class="vc-own" data-ownbox hidden>
            <label class="mini-h" for="vcOwn">Свой ориентир</label>
            <div class="vc-own-row"><input class="field field-line" id="vcOwn" type="text" maxlength="90" autocomplete="off" placeholder="Например, быть терпеливее" aria-describedby="vcOwnMsg"><button class="btn btn-ghost" type="button" data-addown>Добавить</button></div>
            <p class="sh-note" id="vcOwnMsg" role="status" data-ownmsg hidden></p>
          </div>
          <div data-rate hidden>
            <h3 class="mini-h">Насколько удавалось жить так за последние 2 недели?</h3>
            ${sliderHTML('Насколько удавалось жить так', a.rating, 'совсем не удавалось', 'полностью удавалось')}
          </div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button>
          <div class="vc-links"><button class="link-btn" type="button" data-skipsp>Пропустить</button><button class="link-btn" type="button" data-unsure hidden>Трудно оценить</button></div>
          ${k ? '<button class="link-btn" type="button" data-prev>Назад</button>' : ''}</div>`);
    const opts = $('[data-opts]', s), lim = $('[data-lim]', s), nx = $('[data-next]', s), rate = $('[data-rate]', s), unsure = $('[data-unsure]', s);
    const ownBox = $('[data-ownbox]', s), inp = $('#vcOwn', s), msg = $('[data-ownmsg]', s);
    let own = a.vals.filter(x => !sp.v.some(y => y[0] === x));
    const all = () => [...sp.v.map(y => y[0]), ...own];
    const sync = () => {
      rate.hidden = unsure.hidden = !a.vals.length;
      nx.disabled = !a.vals.length || a.rating === null;
    };
    const draw = focusAt => {
      const list = all();
      opts.innerHTML = list.map((x, i) => `<button class="opt${a.vals.includes(x) ? ' sel' : ''}" type="button" data-o="${i}" aria-pressed="${a.vals.includes(x)}"><span>${esc(x)}</span></button>`).join('')
        + `<button class="opt opt-own" type="button" data-own aria-expanded="${!ownBox.hidden}" aria-controls="vcOwn"><span>Свой ориентир…</span></button>`;
      $$('[data-o]', opts).forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.o, x = list[i], on = a.vals.includes(x);
        if (!on && a.vals.length >= 2) { lim.textContent = 'Уже выбраны два ориентира. Сними один, чтобы выбрать этот.'; lim.hidden = false; return; }
        a.vals = on ? a.vals.filter(y => y !== x) : [...a.vals, x];
        a.skipped = false; lim.hidden = true; vib(10);
        draw(i); sync();
      }));
      $('[data-own]', opts).addEventListener('click', () => {
        ownBox.hidden = !ownBox.hidden;
        $('[data-own]', opts).setAttribute('aria-expanded', String(!ownBox.hidden));
        if (!ownBox.hidden) inp.focus({ preventScroll: true });
      });
      if (focusAt !== undefined) $(`[data-o="${focusAt}"]`, opts)?.focus({ preventScroll: true });
    };
    const addOwn = () => {
      const v = inp.value.trim().replace(/\s+/g, ' '), low = v.toLowerCase();
      const err = m => { msg.textContent = m; msg.hidden = false; inp.focus({ preventScroll: true }); };
      if (!v) return err('Напиши свой ориентир.');
      if (a.vals.some(x => x.toLowerCase() === low)) return err('Этот ориентир уже выбран.');
      if (a.vals.length >= 2) return err('Уже выбраны два ориентира. Сними один, чтобы добавить свой.');
      const same = all().find(x => x.toLowerCase() === low), val = same || v;
      if (!same) own.push(val);
      a.vals = [...a.vals, val]; a.skipped = false;
      inp.value = ''; msg.hidden = true; lim.hidden = true; ownBox.hidden = true; vib(10);
      draw(); sync();
    };
    inp.addEventListener('input', () => { msg.hidden = true; });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } });
    $('[data-addown]', s).addEventListener('click', addOwn);
    bindSlider(s, x => { a.rating = x; vib(10); sync(); });
    nx.addEventListener('click', () => { a.skipped = false; next(k + 1); });
    unsure.addEventListener('click', () => { a.rating = null; a.skipped = false; next(k + 1); });
    $('[data-skipsp]', s).addEventListener('click', () => { st[k] = { vals: [], rating: null, skipped: true }; next(k + 1); });
    const pr = $('[data-prev]', s); if (pr) pr.addEventListener('click', () => ask(k - 1));
    draw(); sync();
  };
  const ideas = f => { const def = SP[f.d].v.find(y => y[0] === f.v); return def ? def[1] : ['Выбрать одно маленькое действие в этом направлении и решить, когда ты его сделаешь.', 'Выделить 10 минут и записать, что могло бы дать этому ориентиру чуть больше места в ближайшие дни.']; };
  const pickFocus = () => {
    practiceCheckpoint('values:focus', () => pickFocus());
    setProgress(SP.length / (SP.length + 1));
    if (focus && !st[focus.d].vals.includes(focus.v)) { focus = null; step = ''; }
    const groups = SP.map((sp, i) => ({ i, sp, vals: st[i].vals })).filter(g => g.vals.length);
    if (!groups.length) {
      const s = screen(host, `
            <h2 class="sh-h sh-h-sm" data-focus>Куда направить внимание</h2>
            <p class="sh-lead">Ничего не выбрано. Можно вернуться к любой области.</p>
            <div class="opts">${SP.map((sp, i) => `<button class="opt" type="button" data-go="${i}"><span>${esc(sp.n)}</span></button>`).join('')}</div>
            <div class="sh-actions"><button class="link-btn" type="button" data-finish>Закончить</button></div>`);
      shell.stepBack = () => ask(SP.length - 1);
      $$('[data-go]', s).forEach(b => b.addEventListener('click', () => ask(+b.dataset.go)));
      $('[data-finish]', s).addEventListener('click', () => done());
      return;
    }
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Куда направить внимание</h2>
          <p class="sh-lead">Какому из выбранных ориентиров хочешь уделить больше внимания сейчас?</p>
          <div class="vc-acc" data-acc></div>
          <div data-stepbox></div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next${focus ? '' : ' disabled'}>Дальше</button>
          <button class="link-btn" type="button" data-nofocus>Пока без фокуса</button>
          <button class="link-btn" type="button" data-prev>Назад</button></div>`);
    shell.stepBack = () => ask(SP.length - 1);
    const nx = $('[data-next]', s), box = $('[data-stepbox]', s);
    const drawStep = () => {
      if (!focus) { box.innerHTML = ''; return; }
      const sug = ideas(focus);
      box.innerHTML = `<h3 class="mini-h">Какой небольшой шаг можно сделать в ближайшие дни?</h3>
            <p class="sh-note vc-hint">Выбери готовый или напиши свой.</p>
            <div class="opts vc-opts" role="group" aria-label="Готовые шаги">${sug.map((x, i) => `<button class="opt${step === x ? ' sel' : ''}" type="button" data-s="${i}" aria-pressed="${step === x}"><span>${esc(x)}</span></button>`).join('')}</div>
            <label class="mini-h" for="vcStep">Свой шаг</label>
            <textarea class="field" id="vcStep" rows="3" maxlength="350" placeholder="Что сделаешь? Когда и в каком посильном объёме?"></textarea>`;
      const ta = $('#vcStep', box);
      if (step && !sug.includes(step)) ta.value = step;
      $$('[data-s]', box).forEach(b => b.addEventListener('click', () => { step = sug[+b.dataset.s]; vib(10); drawStep(); }));
      ta.addEventListener('input', () => {
        step = ta.value.trim();
        $$('[data-s]', box).forEach(b => { b.classList.remove('sel'); b.setAttribute('aria-pressed', 'false'); });
      });
    };
    const acc = $('[data-acc]', s);
    let openArea = null;
    const CHEV = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 7l5 5 5-5"/></svg>';
    const choose = (d, v) => {
      if (!focus || focus.d !== d || focus.v !== v) step = '';
      focus = { d, v }; openArea = null;
      nx.disabled = false; vib(10); drawAcc(d); drawStep();
      box.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    };
    const drawAcc = focusArea => {
      acc.innerHTML = groups.map(g => {
        const mine = focus && focus.d === g.i, one = g.vals.length === 1, open = openArea === g.i;
        const sub = mine ? focus.v : one ? g.vals[0] : g.vals.length + ' ' + plural(g.vals.length, ['ориентир', 'ориентира', 'ориентиров']);
        return `<div class="vc-area${mine ? ' sel' : ''}"><button class="vc-area-btn" type="button" data-area="${g.i}"${one ? ` aria-pressed="${!!mine}"` : ` aria-expanded="${open}" aria-controls="vcA${g.i}"`}><span><span class="vc-area-name">${esc(g.sp.n)}</span><span class="vc-area-sub">${esc(sub)}</span></span>${one ? '' : CHEV}</button>
              <div class="opts vc-opts" id="vcA${g.i}" role="group" aria-label="${esc(g.sp.n)}"${open ? '' : ' hidden'}>${g.vals.map((x, j) => { const on = mine && focus.v === x; return `<button class="opt${on ? ' sel' : ''}" type="button" data-f="${g.i}" data-j="${j}" aria-pressed="${!!on}"><span>${esc(x)}</span></button>`; }).join('')}</div></div>`;
      }).join('');
      $$('[data-area]', acc).forEach(b => b.addEventListener('click', () => {
        const d = +b.dataset.area, g = groups.find(x => x.i === d);
        if (g.vals.length === 1) { choose(d, g.vals[0]); return; }
        openArea = openArea === d ? null : d;
        drawAcc(d);
      }));
      $$('[data-f]', acc).forEach(b => b.addEventListener('click', () => choose(+b.dataset.f, st[+b.dataset.f].vals[+b.dataset.j])));
      if (focusArea !== undefined) $(`[data-area="${focusArea}"]`, acc)?.focus({ preventScroll: true });
    };
    nx.addEventListener('click', () => result());
    $('[data-nofocus]', s).addEventListener('click', () => { focus = null; step = ''; result(); });
    $('[data-prev]', s).addEventListener('click', () => ask(SP.length - 1));
    drawAcc(); drawStep();
  };
  const exportText = () => {
    const out = ['КОМПАС ЦЕННОСТЕЙ', 'Мои ориентиры и действия за последние 2 недели:', ''];
    SP.forEach((sp, i) => { const a = st[i]; out.push(sp.n, a.skipped ? 'Пропущено' : a.vals.join('; ') + '\nДействия: ' + (a.rating === null ? 'без оценки' : a.rating + ' из 10'), ''); });
    out.push('Мой фокус: ' + (focus ? SP[focus.d].n + ' — ' + focus.v : 'пока не выбран'), 'Мой ближайший шаг: ' + (step || 'пока не выбран'), '', 'Авторское упражнение для самонаблюдения. Не является психологической диагностикой. Пропуски не равны нулю.');
    return out.join('\n');
  };
  const result = () => {
    practiceCheckpoint('values:result', () => result());
    setProgress(1);
    const rs = st.map(a => a.rating), rated = rs.filter(x => x !== null);
    const hi = Math.max(...rated), lo = Math.min(...rated), spread = rated.length >= 2 && hi > lo;
    const order = SP.map((_, i) => i).sort((x, y) => (rs[x] === null) - (rs[y] === null) || (rs[y] ?? 0) - (rs[x] ?? 0) || x - y);
    const row = i => {
      const a = st[i], r = rs[i], tag = spread && r === hi ? ['hi', 'Ближе всего'] : spread && r === lo ? ['lo', 'Дальше всего'] : null;
      const num = r !== null ? `${r}<small> / 10</small>` : a.skipped ? '' : '<small>Без оценки</small>';
      return `<li class="vc-row${tag ? ' ' + tag[0] : ''}"><div class="vc-head"><span class="vc-name">${esc(SP[i].n)}${tag ? `<span class="vc-tag">${tag[1]}</span>` : ''}</span><span class="vc-num">${num}</span></div>
            <p class="vc-vals">${a.skipped ? 'Пропущено' : esc(a.vals.join(' · '))}</p>${r !== null ? `<div class="vc-bar" aria-hidden="true"><i style="width:${r * 10}%"></i></div>` : ''}</li>`;
    };
    const s = screen(host, `
          <h2 class="sh-h sh-h-sm" data-focus>Что для тебя важно и с чего начать</h2>
          <p class="sh-lead">Это снимок ответов сейчас. Низкая отметка не значит, что с тобой что-то не так: на действия влияют силы, время и обстоятельства.</p>
          ${radar(rs, -1, focus ? focus.d : -1)}
          ${focus ? `<div class="ci-card ci-in"><div class="ci-head"><h3>Твой фокус</h3><b>${esc(SP[focus.d].s)}</b></div><p class="vc-big">${esc(focus.v)}</p></div>` : ''}
          ${focus && step ? `<div class="ci-card ci-in"><div class="ci-head"><h3>Твой ближайший шаг</h3></div><p class="vc-big">${esc(step)}</p></div>` : ''}
          <ul class="vc-list">${order.map(row).join('')}</ul>
          <p class="privacy">Результат сохранится только на этом устройстве.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-save>${step ? 'Сохранить' : 'Сохранить без шага'}</button>
          <button class="btn btn-ghost btn-wide" type="button" data-copy>Скопировать результат</button>
          <div class="vc-links"><button class="link-btn" type="button" data-edit>${focus ? 'Изменить фокус и шаг' : 'Выбрать фокус'}</button><button class="link-btn" type="button" data-again>Пройти заново</button></div></div>`);
    shell.stepBack = pickFocus;
    $('[data-save]', s).addEventListener('click', () => withLimit('vdoh-values', () => {
      const rec = { t: Date.now(), r: rs.slice(), vals: st.map(a => a.vals.slice()), sphere: focus ? SP[focus.d].n : '', focus: focus ? focus.v : '', step };
      if (!jset('vdoh-values', [rec, ...jget('vdoh-values', [])])) return;
      toast('Сохранено в «Моём».');
      done();
    }));
    $('[data-copy]', s).addEventListener('click', () => (navigator.clipboard ? navigator.clipboard.writeText(exportText()) : Promise.reject()).then(() => toast('Результат скопирован.'), () => toast('Не получилось скопировать.')));
    $('[data-edit]', s).addEventListener('click', pickFocus);
    $('[data-again]', s).addEventListener('click', () => { st = fresh(); focus = null; step = ''; ask(0); });
  };
  ask(0);
  return () => {};
}
