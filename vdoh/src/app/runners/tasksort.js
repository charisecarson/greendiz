import { $, $$ } from '../core/dom.js';
import { jget, jset, mineSave } from '../core/storage.js';
import { esc, fmtDate, plural } from '../core/format.js';
import { toast } from '../core/ui.js';
import { askConfirm } from '../core/popup.js';
import { atLimit, LIMIT_TEXT, withReplace } from '../core/limits.js';
import { vib } from '../core/device.js';
import { screen, setProgress } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { TS, tsAnalyse, tsCards, tsCopy, tsDraftValid, tsImportant, tsMatrix, tsMigrate, tsMinutes, tsRecord } from './shared-tasks.js';
import { startNextDone } from './shared-flow.js';

export function tasksort(p, host, done) {
  let items = [], stage = 'list', k = 0, timer = null;
  const draftKey = 'tasksort';
  const readDraft = () => { const d = jget('vdoh-drafts', {})[draftKey]; return d && tsDraftValid(tsMigrate(d.value)) ? d : null; };
  const saveDraft = () => {
    if (!items.length) return;
    const drafts = jget('vdoh-drafts', {}); drafts[draftKey] = { v: 1, t: Date.now(), value: { items, stage, k } };
    mineSave('vdoh-drafts', drafts);
  };
  const dropDraft = () => { const drafts = jget('vdoh-drafts', {}); if (drafts[draftKey]) { delete drafts[draftKey]; mineSave('vdoh-drafts', drafts); } };
  const blank = t => ({ t, imp: null, u: null, hot: null, tm: null, st: '', dep: [] });
  const chips = (name, attr, list, selected) => `<div class="hint-chips" role="group" aria-label="${esc(name)}">${list.map(([id, label]) => `<button class="hint-chip" type="button" data-${attr}="${id}" aria-pressed="${selected === id}">${esc(label)}</button>`).join('')}</div>`;
  const resumeOrList = () => {
    const d = readDraft();
    if (!d) { list(); return; }
    practiceCheckpoint('tasks:resume', resumeOrList);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Есть незаконченный разбор</h2>
          <p class="sh-lead">Дел: ${d.value.items.length}. Сохранён ${fmtDate(d.t)}.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-go>Продолжить</button><button class="btn btn-ghost btn-wide" type="button" data-fresh>Начать заново</button></div>`);
    $('[data-go]', s).addEventListener('click', () => { items = d.value.items; k = d.value.k; stage = d.value.stage; ({ list, item: () => item(k), deps, result, matrix }[stage])(); });
    $('[data-fresh]', s).addEventListener('click', () => { dropDraft(); items = []; list(); });
  };
  function list() {
    stage = 'list'; clearTimeout(timer);
    practiceCheckpoint('tasks:list', list);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Какие дела висят над тобой?</h2>
          <p class="sh-lead">Выпиши всё по одному в строке. Порядок не важен. До ${TS.max} дел.</p>
          <label class="sr-only" for="tsField">Дела, по одному в строке</label>
          <textarea class="field" id="tsField" rows="8" placeholder="Сдать отчёт&#10;Оплатить счета&#10;Записаться к врачу"></textarea>
          <p class="field-hint" data-hint aria-live="polite"></p>
          <p class="privacy">Текст хранится только на этом устройстве, пока не закончишь разбор.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Разобрать</button></div>`);
    const f = $('#tsField', s), hint = $('[data-hint]', s), nx = $('[data-next]', s);
    f.value = items.map(x => x.t).join('\n');
    const lines = () => f.value.split('\n').map(x => x.trim()).filter(Boolean);
    const upd = () => {
      const n = lines().length;
      nx.disabled = !n || n > TS.max;
      hint.textContent = !n ? '' : n > TS.max ? `Многовато: оставь до ${TS.max} дел` : `${n} ${plural(n, ['дело', 'дела', 'дел'])}`;
    };
    f.addEventListener('input', upd); upd();
    nx.addEventListener('click', () => {
      const titles = lines(), old = new Map(items.map(x => [x.t, x]));
      items = titles.map(t => old.get(t) || blank(t));
      items.forEach(x => { x.dep = x.dep.filter(d => d < items.length); });
      k = 0; saveDraft(); item(0);
    });
  }
  function item(i) {
    stage = 'item'; k = i; clearTimeout(timer);
    practiceCheckpoint('tasks:item:' + i, () => item(i));
    setProgress(i / (items.length + 2));
    const it = items[i];
    const s = screen(host, `<p class="q-period"><span>Дело ${i + 1} из ${items.length}</span></p>
          <h2 class="q-text" style="min-height:0" data-focus>${esc(it.t)}</h2>
          <h3 class="mini-h">Насколько это дело важное?</h3>${chips('Важность', 'i', TS.imp, it.imp)}
          <div data-hot hidden><h3 class="mini-h">Это срочно?</h3>${chips('Срочность', 'h', TS.hot, it.hot === null ? null : it.hot ? 'y' : 'n')}</div>
          <div data-more hidden>
            <h3 class="mini-h">Когда нужно сделать?</h3>${chips('Срок', 'u', TS.urgency, it.u)}
            <h3 class="mini-h">Сколько времени займёт?</h3>${chips('Время', 't', TS.time, it.tm)}
            <label class="mini-h" for="tsSteps">Шаги — необязательно, один на строку</label>
            <textarea class="field" id="tsSteps" rows="3"></textarea>
          </div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next disabled>Дальше</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const steps = $('#tsSteps', s), nx = $('[data-next]', s), hot = $('[data-hot]', s), more = $('[data-more]', s);
    steps.value = it.st;
    const upd = () => {
      const imp = tsImportant(it);
      hot.hidden = !it.imp || imp; more.hidden = !imp;
      nx.disabled = !it.imp || (imp ? !it.u || !it.tm : it.hot === null);
    };
    const pick = (attr, set) => $$(`[data-${attr}]`, s).forEach(b => b.addEventListener('click', () => {
      set(b.dataset[attr]);
      $$(`[data-${attr}]`, s).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      vib(10); upd();
    }));
    pick('i', v => { it.imp = v; });
    pick('h', v => { it.hot = v === 'y'; });
    pick('u', v => { it.u = v; });
    pick('t', v => { it.tm = v; });
    steps.addEventListener('input', () => { it.st = steps.value; });
    upd();
    nx.addEventListener('click', () => {
      it.st = steps.value;
      if (i + 1 < items.length) { stage = 'item'; k = i + 1; } else { stage = items.length > 1 ? 'deps' : 'result'; k = 0; }
      saveDraft();
      if (stage === 'item') item(k); else if (stage === 'deps') deps(); else result();
    });
    $('[data-prev]', s).addEventListener('click', () => { it.st = steps.value; i ? item(i - 1) : list(); });
  }
  function deps() {
    stage = 'deps'; clearTimeout(timer);
    practiceCheckpoint('tasks:deps', deps);
    setProgress((items.length) / (items.length + 2));
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Что от чего зависит</h2>
          <p class="sh-lead">Если дело нельзя начать, пока не сделано другое, отметь это. Если зависимостей нет, просто иди дальше.</p>
          ${items.map((it, n) => `<div class="pc"><h3>${esc(it.t)}</h3><p class="sh-note" style="margin-top:0">Сначала нужно сделать:</p><div class="hint-chips" role="group" aria-label="${esc(it.t)}: сначала нужно сделать">${items.map((o, j) => j === n ? '' : `<button class="hint-chip" type="button" data-d="${n}-${j}" aria-pressed="${it.dep.includes(j)}">${esc(o.t)}</button>`).join('')}</div></div>`).join('')}
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next></button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const nx = $('[data-next]', s);
    const upd = () => { nx.textContent = items.some(x => x.dep.length) ? 'Дальше' : 'Зависимостей нет'; };
    $$('[data-d]', s).forEach(b => b.addEventListener('click', () => {
      const [n, j] = b.dataset.d.split('-').map(Number), it = items[n];
      it.dep = it.dep.includes(j) ? it.dep.filter(x => x !== j) : [...it.dep, j];
      b.setAttribute('aria-pressed', String(it.dep.includes(j))); vib(10); upd();
    }));
    upd();
    nx.addEventListener('click', () => { stage = 'result'; saveDraft(); result(); });
    $('[data-prev]', s).addEventListener('click', () => item(items.length - 1));
  }
  function result() {
    stage = 'result'; clearTimeout(timer);
    practiceCheckpoint('tasks:result', result);
    setProgress(1); saveDraft();
    const order = tsAnalyse(items), main = order.filter(x => !x.later), later = order.filter(x => x.later), first = order.filter(x => x.q === 0).length;
    const known = main.filter(x => x.timed && x.tmin !== null), unknown = main.filter(x => x.timed && x.tmin === null).length, total = known.reduce((a, x) => a + x.tmin, 0);
    const parts = [`Было ${order.length} ${plural(order.length, ['дело', 'дела', 'дел'])}.`, first ? `${first} из них важных и срочных — с них и начнём.` : 'Ничего важного и срочного одновременно — можно выдохнуть.'];
    if (total || unknown) parts.push(`В плане: ${[total ? tsMinutes(total) : '', unknown ? `${total ? 'плюс ' : ''}${unknown} ${plural(unknown, ['дело', 'дела', 'дел'])} без оценки` : ''].filter(Boolean).join(' ')}.`);
    if (later.length) parts.push(`${later.length} ${plural(later.length, ['дело можно', 'дела можно', 'дел можно'])} отложить.`);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Порядок действий</h2>
          <p class="sh-lead">${esc(parts.join(' '))}</p>
          ${tsCards(main)}
          ${later.length ? `<h3 class="mini-h">Можно отложить</h3>${tsCards(later)}` : ''}
          <p class="sh-note">Всё сразу сделать не получится, и это нормально. Для начала хватит первого дела из списка.</p>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>Дальше</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    $('[data-next]', s).addEventListener('click', () => { stage = 'matrix'; saveDraft(); matrix(); });
    $('[data-prev]', s).addEventListener('click', () => (items.length > 1 ? deps() : item(0)));
  }
  function matrix() {
    stage = 'matrix'; clearTimeout(timer);
    practiceCheckpoint('tasks:matrix', matrix);
    setProgress(1); saveDraft();
    const order = tsAnalyse(items); let savedRun = false;
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Матрица дел</h2>
          <p class="sh-lead">Так дела распределились по важности и срочности. Номер в кружке — место дела в порядке действий.</p>
          ${tsMatrix(order)}
          <p class="tr-saved" data-saved hidden><i aria-hidden="true"></i><span></span></p>
          <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-save>Сохранить в «Моё»</button><button class="btn btn-ghost btn-wide" type="button" data-copy>Скопировать список</button><button class="btn btn-primary btn-wide" type="button" data-done>Готово</button><button class="link-btn" type="button" data-prev>Назад</button></div>`);
    const save = $('[data-save]', s), note = $('[data-saved]', s);
    const mark = ok => {
      note.hidden = false; note.classList.toggle('dm-unsaved', !ok);
      $('span', note).textContent = ok ? 'Сохранено в «Моё → Списки дел»' : 'Не сохранено. Список можно скопировать.';
      if (ok) { savedRun = true; save.disabled = true; save.textContent = 'Сохранено в «Моё»'; }
    };
    save.addEventListener('click', () => {
      if (savedRun) return;
      const commit = () => mark(jset(TS.key, [tsRecord(order), ...jget(TS.key, [])]));
      if (!atLimit(TS.key)) commit();
      else askConfirm(LIMIT_TEXT, 'Заменить старейшую').then(yes => { if (yes) withReplace([TS.key], commit); else mark(false); });
    });
    $('[data-copy]', s).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(tsCopy(order)); toast('Список скопирован.'); }
      catch (e) { toast('Не получилось скопировать. Выдели текст и скопируй вручную.'); }
    });
    $('[data-done]', s).addEventListener('click', () => { dropDraft(); done(startNextDone()); });
    $('[data-prev]', s).addEventListener('click', result);
  }
  resumeOrList();
  return () => clearTimeout(timer);
}
