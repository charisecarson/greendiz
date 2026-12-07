import { $, $$ } from '../core/dom.js';
import { BASIC_NEEDS, isObj, jget, mineSave } from '../core/storage.js';
import { esc } from '../core/format.js';
import { toast } from '../core/ui.js';
import { askConfirm, closePop, openPop } from '../core/popup.js';
import { ICON } from '../core/icons.js';
import { mineButton } from './kit.js';
import { mine, mineViews } from './state.js';
import { goPraktiki, mineBack, mineGo, mineLink, mineText, mineTransaction } from './base.js';
import { mineDraftBanner, renderMine } from './render.js';
import { DIARY_SEED_KEY, dayKey, diaryDate, diaryLabel, diaryNumber, diaryURL, diaryValidDate, diaryWeekday } from './dates.js';
import { FEEL } from '../../data/catalog.js';

const MOOD7 = [[-3, 'тяжело'], [-2, 'плохо'], [-1, 'так себе'], [0, 'нормально'], [1, 'хорошо'], [2, 'очень хорошо'], [3, 'через край']];
const SLEEP = ['меньше 5 ч', '5–6 ч', '7–8 ч', '9 ч и больше'];
const ENERGY = ['Мало', 'Достаточно', 'Много'];
const DIARY_FEEL = [['calm', 'Спокойствие'], ['joy', 'Радость'], ['anxious', 'Тревога'], ['sad', 'Грусть'], ['angry', 'Раздражение'], ['tired', 'Усталость'], ['unclear', 'Не понимаю, что чувствую'], ['overload', 'Перегрузка']];
const diaryMood = e => diaryNumber(e?.m, -3, 3) && Number.isInteger(+e.m) ? +e.m : null;
const diaryEnergy = e => diaryNumber(e?.energy, 0, 2) && Number.isInteger(+e.energy) ? +e.energy : null;
const diaryHours = e => diaryNumber(e?.sleepHours, 0, 24) ? +e.sleepHours : null;
const diaryAnswer = (e, k) => diaryNumber(e?.[k], 0, 2) && Number.isInteger(+e[k]) ? +e[k] : null;
const diaryAnswerText = (e, question) => diaryAnswer(e, question.k + 'Answer') !== null ? question.a[2 - diaryAnswer(e, question.k + 'Answer')] : '';
const diaryLegacySleep = e => diaryNumber(e?.s, 0, 3) && Number.isInteger(+e.s) ? SLEEP[+e.s] : '';
const diarySleepText = e => diaryHours(e) !== null ? `${diaryHours(e).toLocaleString('ru-RU')} ч` : diaryLegacySleep(e);
const diaryFeelings = e => Array.isArray(e?.feelings) ? e.feelings.filter(k => DIARY_FEEL.some(([id]) => id === k)) : [];
const diaryString = (e, k) => typeof e?.[k] === 'string' ? e[k] : '';
const diaryDraftId = k => 'diary-' + k;
export const Diary = {
  all() { return Object.fromEntries(Object.entries(this.raw()).filter(([k, v]) => diaryValidDate(k) && isObj(v))); },
  raw() { return jget('vdoh-diary', {}); }
};
const diaryStats = { tab: 'records', days: 7, visible: { mood: true, energy: true, sleep: true }, date: dayKey() };
let diaryExit = null, diaryRestoringPop = false;
function takeSeed() {
  try {
    const raw = sessionStorage.getItem(DIARY_SEED_KEY);
    sessionStorage.removeItem(DIARY_SEED_KEY);
    const v = JSON.parse(raw);
    if (!isObj(v)) return null;
    const seed = {};
    if (diaryNumber(v.m, -3, 3) && Number.isInteger(+v.m)) seed.m = +v.m;
    if (typeof v.ownFeeling === 'string' && v.ownFeeling.trim()) seed.ownFeeling = v.ownFeeling.slice(0, 200);
    return seed;
  } catch (e) { return null; }
}
export function diaryAskLeave(run) {
  if (!mine.editor?.dirty) { mine.editor = null; run(); return; }
  if (diaryExit) return;
  const focus = document.activeElement, box = document.createElement('div');
  box.className = 'diary-exit'; box.innerHTML = '<section role="dialog" aria-modal="true" aria-labelledby="diaryExitTitle"><h2 id="diaryExitTitle">Запись ещё не сохранена</h2><p>Можно продолжить редактирование или выйти без сохранения.</p><button class="btn btn-primary btn-wide" type="button" data-diary-stay>Продолжить редактирование</button><button class="btn btn-ghost btn-wide" type="button" data-diary-leave>Выйти без сохранения</button></section>';
  document.body.appendChild(box);
  const surfaces = [$('.top'), $('#menu'), mine.page, $('.page-foot')].filter(Boolean), before = surfaces.map(x => x.inert);
  surfaces.forEach(x => x.inert = true);
  const close = () => { box.remove(); surfaces.forEach((x, i) => x.inert = before[i]); document.removeEventListener('keydown', key, true); diaryExit = null; focus?.focus({ preventScroll: true }); };
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    if (e.key === 'Tab') { const buttons = $$('button', box); e.preventDefault(); (document.activeElement === buttons[0] ? buttons[1] : buttons[0]).focus(); }
  };
  document.addEventListener('keydown', key, true); diaryExit = box;
  $('[data-diary-stay]', box).addEventListener('click', close);
  $('[data-diary-leave]', box).addEventListener('click', () => {
    if (mine.editor.kind !== 'material') {
      const drafts = jget('vdoh-drafts', {}); delete drafts[diaryDraftId(mine.editor.date)];
      if (!mineSave('vdoh-drafts', drafts)) return;
    }
    mine.editor = null; close(); run();
  });
  $('[data-diary-stay]', box).focus();
}
export function diaryGuardPop(e) {
  if (diaryRestoringPop) { diaryRestoringPop = false; return true; }
  if (!mine.editor?.dirty || location.pathname === mine.editor.path) return false;
  const target = e.state?.moeId, distance = (+mine.editor.state?.moePosition || 0) - (+e.state?.moePosition || 0);
  const direction = distance || (target && target > mine.editor.state?.moeId ? -1 : 1);
  diaryRestoringPop = true; history.go(direction);
  diaryAskLeave(() => history.go(-direction));
  return true;
}
document.addEventListener('click', e => {
  if (!mine.editor?.dirty || diaryExit || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const el = e.target.closest('a[href], [data-mine], [data-sos]');
  if (!el || $('[data-diary-form]', mine.page)?.contains(el)) return;
  e.preventDefault(); e.stopImmediatePropagation(); diaryAskLeave(() => el.click());
}, true);
addEventListener('beforeunload', e => { if (mine.editor?.dirty) { e.preventDefault(); e.returnValue = ''; } });
function diarySummary(e, brief = false) {
  const mood = diaryMood(e), energy = diaryEnergy(e), words = diaryFeelings(e).map(k => DIARY_FEEL.find(([id]) => id === k)[1]);
  if (diaryString(e, 'ownFeeling').trim()) words.push(diaryString(e, 'ownFeeling'));
  const rows = [
    ['Настроение', mood !== null ? `${MOOD7.find(([v]) => v === mood)[1]} · ${mood > 0 ? '+' : ''}${mood}` : ''],
    ['Силы', energy !== null ? ENERGY[energy] : ''],
    ['Чувства', words.join(', ')],
    ['Сон', diaryHours(e) !== null ? `${diaryHours(e).toLocaleString('ru-RU')} часов` : diaryLegacySleep(e)],
    ...BASIC_NEEDS.slice().reverse().map(q => [q.n, diaryAnswerText(e, q)])
  ];
  const legacy = diaryString(e, 'foodWater').trim() ? `<section class="diary-entry-note"><h2>Еда и вода</h2>${mineText(diaryString(e, 'foodWater'))}</section>` : '';
  const note = diaryString(e, 'n').trim() ? `<section class="diary-entry-note"><h2>Заметка</h2><p class="mine-text${brief ? ' diary-preview' : ''}">${esc(diaryString(e, 'n'))}</p></section>` : '';
  return `<dl class="diary-summary">${rows.filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}<span class="sr-only">: </span></dt><dd${label === 'Настроение' ? ' class="diary-mood-value"' : ''}>${esc(value)}</dd></div>`).join('')}</dl>${legacy}${note}`;
}
const diaryEditButton = (date, label = 'Изменить запись') => `<button type="button" class="diary-edit" data-diary-edit="${date}" aria-label="${label} за ${esc(diaryLabel(date))}" title="${label}">${ICON.edit}</button>`;
const capFirst = t => t ? t[0].toUpperCase() + t.slice(1) : t;
function diaryLine(e) {
  const mood = diaryMood(e), energy = diaryEnergy(e), words = diaryFeelings(e).map(k => DIARY_FEEL.find(([id]) => id === k)[1]);
  if (diaryString(e, 'ownFeeling').trim()) words.push(diaryString(e, 'ownFeeling'));
  const sleep = diaryHours(e) !== null ? `${diaryHours(e).toLocaleString('ru-RU')} ч` : diaryLegacySleep(e);
  const parts = [mood !== null ? `${capFirst(MOOD7.find(([v]) => v === mood)[1])} ${mood > 0 ? '+' : mood < 0 ? '−' : ''}${Math.abs(mood)}` : '', energy !== null ? `Силы: ${ENERGY[energy].toLowerCase()}` : '', sleep ? `Сон: ${sleep}` : ''].filter(Boolean);
  if (!parts.length) parts.push(...BASIC_NEEDS.slice().reverse().map(q => diaryAnswerText(e, q) ? `${q.n}: ${diaryAnswerText(e, q).toLowerCase()}` : '').filter(Boolean));
  const note = diaryString(e, 'n').trim() || diaryString(e, 'foodWater').trim();
  return `${parts.length ? `<p class="diary-line">${esc(parts.join(' · '))}</p>` : ''}${words.length ? `<p class="diary-words">${esc(words.join(', '))}</p>` : ''}${note ? `<p class="diary-snippet">${esc(note)}</p>` : ''}`;
}
function diaryRow(k, e) {
  return `<article class="diary-entry-card diary-row"><a class="diary-entry-link" href="${diaryURL(k)}" data-moe="${diaryURL(k)}" data-focus-key="${diaryURL(k)}"><h3>${esc(diaryLabel(k))}, ${esc(diaryWeekday(k))}</h3>${diaryLine(e)}</a>${diaryEditButton(k)}</article>`;
}
export function diaryHTML(group, ref, view) {
  const all = Diary.all(), today = dayKey(), entry = all[group], draft = jget('vdoh-drafts', {})[diaryDraftId(group)];
  if (group === 'history') {
    const keys = Object.keys(all).sort().reverse(), limit = +(view.diaryLimit || 10);
    let month = '';
    return `<section data-diary-history data-limit="${limit}">${keys.length ? keys.slice(0, limit).map(k => { const m = k.slice(0, 7), heading = m !== month ? `<h2 class="diary-month">${diaryDate(k).toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</h2>` : ''; month = m; return heading + diaryRow(k, all[k]); }).join('') : '<p>Здесь будут твои записи. Можно писать время от времени.</p>'}${keys.length > limit ? mineButton('data-diary-more', 'Показать ещё') : ''}</section>`;
  }
  if (group === 'new') return `<div data-diary-date-picker><label for="diaryPickDate">Дата записи</label><input class="field" id="diaryPickDate" type="date" value="${today}" max="${today}"><p class="sh-note">Можно выбрать сегодняшнюю или прошедшую дату. Если запись уже есть, откроется её редактирование.</p>${mineButton('data-diary-open-date', 'Продолжить', true)}</div>`;
  if (diaryValidDate(group) && group <= today && ref === 'edit') {
    const date = group === 'new' ? today : group, saved = all[date], pending = jget('vdoh-drafts', {})[diaryDraftId(date)];
    const seed = takeSeed();
    const value = pending?.value && isObj(pending.value) ? pending.value : saved || seed || {};
    if (!mine.editor || mine.editor.date !== date) mine.editor = { date, path: mine.path, state: history.state, value: { ...value }, sleepInput: pending?.sleepInput, clearSleep: pending?.clearSleep, dirty: !!pending, saved: !!saved };
    return diaryFormHTML(date, mine.editor.value, !!saved);
  }
  if (diaryValidDate(group)) {
    if (!entry) return `<p>Записи за эту дату нет.</p>${group <= today ? mineButton(`data-diary-edit="${group}"`, 'Добавить запись', true) : ''}`;
    return `<article class="diary-entry-view">${diaryEditButton(group)}<p class="saved-date">${diaryDate(group).getFullYear()} г.</p>${diarySummary(entry)}${draft ? mineDraftBanner(diaryDraftId(group), diaryURL(group) + 'edit/') : ''}<div class="diary-view-actions">${group === today ? '<button type="button" class="link-btn" data-diary-recommend>Подходящие практики</button>' : ''}<button type="button" class="link-btn" data-diary-delete="${group}">Удалить запись</button></div></article>`;
  }
  if (group) return '<p>Такой страницы дневника нет.</p>';
  const previous = Object.keys(all).filter(k => k < today).sort().reverse();
  const drafts = Object.entries(jget('vdoh-drafts', {})).filter(([id, v]) => id.startsWith('diary-') && diaryValidDate(id.slice(6)) && id.slice(6) <= today && isObj(v?.value));
  return `<p class="mine-private">Хранится только на этом устройстве</p><div class="seg diary-tabs" role="group" aria-label="Раздел дневника"><button type="button" data-diary-tab="records" aria-pressed="${diaryStats.tab === 'records'}">Записи</button><button type="button" data-diary-tab="stats" aria-pressed="${diaryStats.tab === 'stats'}">Статистика</button></div><div data-diary-panel="records"${diaryStats.tab !== 'records' ? ' hidden' : ''}><section class="diary-today diary-entry-card"><h2>Сегодня, ${esc(diaryLabel(today))}</h2>${all[today] ? `${diaryEditButton(today, jget('vdoh-drafts', {})[diaryDraftId(today)] ? 'Продолжить запись' : 'Изменить запись')}<a class="diary-entry-link" href="${diaryURL(today)}" data-moe="${diaryURL(today)}">${diarySummary(all[today], true)}</a><button type="button" class="link-btn diary-recommend" data-diary-recommend>Подходящие практики</button>` : `<p class="sh-lead">Можно отметить состояние или просто написать пару строк.</p>${mineButton(`data-diary-edit="${today}"`, jget('vdoh-drafts', {})[diaryDraftId(today)] ? 'Продолжить запись' : 'Добавить запись', true)}`}</section>${drafts.filter(([id]) => id !== diaryDraftId(today)).map(([id]) => mineDraftBanner(id, diaryURL(id.slice(6)) + 'edit/')).join('')}<section class="diary-previous"><h2>Предыдущие записи</h2>${previous.length ? previous.slice(0, 3).map(k => diaryRow(k, all[k])).join('') : '<p class="sh-note">Здесь будут твои записи. Можно писать время от времени.</p>'}${Object.keys(all).length ? mineLink('/moe/diary/history/', 'Все записи', '', 'history') : ''}${mineButton('data-diary-new', 'Записать за другую дату')}</section></div><section data-diary-panel="stats"${diaryStats.tab !== 'stats' ? ' hidden' : ''} class="diary-statistics" aria-labelledby="diaryStatistics"><h2 id="diaryStatistics">Статистика</h2><div data-diary-stats></div></section>`;
}
function diaryFormHTML(date, e, saved) {
  const mood = diaryMood(e), energy = diaryEnergy(e), feelings = diaryFeelings(e);
  const feelingsOpen = feelings.length || diaryString(e, 'ownFeeling').trim(), sleepOpen = diaryHours(e) !== null || diaryLegacySleep(e), basicOpen = BASIC_NEEDS.some(q => diaryAnswerText(e, q)) || diaryString(e, 'foodWater').trim();
  return `<form data-diary-form novalidate>
      <div class="diary-date-field"><label for="diaryDate">Дата записи</label><input class="field" id="diaryDate" type="date" value="${date}" max="${dayKey()}"${saved ? ' disabled' : ''}>${saved ? '<p class="sh-note">Изменения относятся к этой дате.</p>' : ''}</div>
      <section class="diary-form-state" aria-labelledby="diaryStateTitle"><h2 id="diaryStateTitle">Состояние</h2>
        <fieldset><legend>Как ты сейчас?</legend><div class="diary-mood">${MOOD7.map(([v, l]) => `<button type="button" data-dm="${v}" aria-pressed="${mood === v}" aria-label="${v}: ${esc(l)}"><b>${v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0'}</b></button>`).join('')}</div><p class="diary-lab" data-dl aria-live="polite">${mood !== null ? esc(MOOD7.find(([v]) => v === mood)[1]) : 'От «тяжело» до «через край»'}</p></fieldset>
        <fieldset><legend>Сколько сил?</legend><div class="seg">${ENERGY.map((label, i) => `<button type="button" data-de="${i}" aria-pressed="${energy === i}">${label}</button>`).join('')}</div></fieldset>
      </section>
      <details class="diary-extra"${feelingsOpen ? ' open' : ''}><summary>Чувства${ICON.next}<span>Необязательно</span></summary><fieldset><legend>Что ты чувствуешь?</legend><div class="seg">${DIARY_FEEL.map(([k, l]) => `<button type="button" class="chip" data-df="${k}" aria-pressed="${feelings.includes(k)}">${l}</button>`).join('')}</div></fieldset><label for="diaryOwn">Своё слово</label><input class="field" id="diaryOwn" value="${esc(diaryString(e, 'ownFeeling'))}"></details>
      <details class="diary-extra"${sleepOpen ? ' open' : ''}><summary>Сон${ICON.next}<span>Необязательно</span></summary><label for="diarySleep">Сон прошлой ночью</label><div class="diary-hours"><input class="field" id="diarySleep" type="text" inputmode="decimal" value="${diaryHours(e) !== null ? String(diaryHours(e)).replace('.', ',') : ''}" aria-describedby="diarySleepHelp"><span>часов</span></div><p id="diarySleepHelp" class="sh-note">От 0 до 24 часов, шаг 0,5. Можно использовать запятую или точку.</p>${diaryLegacySleep(e) && diaryHours(e) === null ? `<p data-diary-old-sleep class="sh-note">Раньше отмечено: ${esc(diaryLegacySleep(e))}. Диапазон останется, пока ты не заменишь его точным числом. <button type="button" class="link-btn" data-diary-clear-sleep>Убрать отметку</button></p>` : ''}</details>
      <details class="diary-extra"${basicOpen ? ' open' : ''}><summary>Еда и вода${ICON.next}<span>Необязательно</span></summary>${BASIC_NEEDS.slice().reverse().map(q => `<fieldset><legend>${esc(q.q)}</legend><div class="seg" role="group" aria-label="${esc(q.q)}">${q.a.map((label, i) => `<button type="button" data-db="${q.k}Answer" data-da="${2 - i}" aria-pressed="${diaryAnswer(e, q.k + 'Answer') === 2 - i}">${esc(label)}</button>`).join('')}</div></fieldset>`).join('')}${diaryString(e, 'foodWater').trim() ? `<div class="diary-legacy"><p class="sh-note">Прежняя заметка</p>${mineText(diaryString(e, 'foodWater'))}</div>` : ''}<p class="sh-note">Эти ответы не учитываются в статистике.</p></details>
      <label class="diary-note-title" for="diaryNote">Заметка</label><textarea class="field" id="diaryNote" rows="5" placeholder="Что происходит? Что помогает или мешает?">${esc(diaryString(e, 'n'))}</textarea>
      <p class="sh-note" data-diary-draft role="status">${mine.editor?.dirty ? 'Черновик сохранён на этом устройстве. Запись ещё не изменена.' : 'Запись сохранится после нажатия кнопки.'}</p><p class="diary-error" data-diary-error role="alert"></p><div class="diary-actions">${mineButton('data-diary-save', saved ? 'Сохранить изменения' : 'Сохранить запись', true)}<button type="button" class="link-btn" data-diary-cancel>Отмена</button></div>
    </form>`;
}
export function bindDiary(host, group, ref, view) {
  $('[data-diary-open-date]', host)?.addEventListener('click', () => {
    const date = $('#diaryPickDate', host).value;
    if (!diaryValidDate(date) || date > dayKey()) { toast('Выбери сегодняшнюю или прошедшую дату.'); return; }
    mineGo(diaryURL(date) + 'edit/');
  });
  $$('[data-diary-tab]', host).forEach(b => b.addEventListener('click', () => {
    diaryStats.tab = b.dataset.diaryTab;
    $$('[data-diary-tab]', host).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-diary-panel]', host).forEach(x => x.hidden = x.dataset.diaryPanel !== diaryStats.tab);
    if (diaryStats.tab === 'stats' && $('[data-diary-stats]', host)) diaryRenderStats(host);
  }));
  $$('[data-diary-edit]', host).forEach(b => b.addEventListener('click', () => mineGo(diaryURL(b.dataset.diaryEdit) + 'edit/')));
  $('[data-diary-new]', host)?.addEventListener('click', () => mineGo('/moe/diary/new/'));
  $('[data-diary-more]', host)?.addEventListener('click', () => {
    const list = $('[data-diary-history]', host), limit = +list.dataset.limit + 10, y = window.scrollY || 0;
    mineViews.set(history.state?.moeId, { ...view, y, diaryLimit: limit }); renderMine(mine.page);
  });
  $('[data-diary-recommend]', host)?.addEventListener('click', diaryRecommend);
  $('[data-diary-delete]', host)?.addEventListener('click', async e => {
    const date = e.currentTarget.dataset.diaryDelete;
    if (!await askConfirm('Удалить эту запись?', 'Удалить')) return;
    const all = Diary.raw(), entry = all[date], drafts = jget('vdoh-drafts', {}), draft = drafts[diaryDraftId(date)];
    delete all[date]; delete drafts[diaryDraftId(date)];
    if (!mineTransaction({ 'vdoh-diary': JSON.stringify(all), 'vdoh-drafts': JSON.stringify(drafts) })) return;
    mineBack('/moe/diary/history/');
    let restored = false;
    toast('Запись удалена.', { label: 'Отменить', run: () => {
      if (restored) return;
      const current = Diary.raw(), pending = jget('vdoh-drafts', {});
      if (current[date] || pending[diaryDraftId(date)]) { toast('За эту дату уже есть новая запись или черновик. Отмена не заменит их.'); return; }
      current[date] = entry; if (draft) pending[diaryDraftId(date)] = draft;
      if (mineTransaction({ 'vdoh-diary': JSON.stringify(current), 'vdoh-drafts': JSON.stringify(pending) })) { restored = true; renderMine(mine.page); }
    } });
  });
  const form = $('[data-diary-form]', host);
  if (form) {
    const session = mine.editor;
    $('#diaryNote', form).value = diaryString(session.value, 'n');
    $('#diaryOwn', form).value = diaryString(session.value, 'ownFeeling');
    const saveDraft = () => {
      session.value.n = $('#diaryNote', form).value; session.value.ownFeeling = $('#diaryOwn', form).value;
      session.sleepInput = $('#diarySleep', form).value; session.dirty = true;
      const drafts = jget('vdoh-drafts', {}); drafts[diaryDraftId(session.date)] = { v: 1, t: Date.now(), value: session.value, sleepInput: session.sleepInput, clearSleep: session.clearSleep };
      const ok = mineSave('vdoh-drafts', drafts);
      $('[data-diary-draft]', form).textContent = ok ? 'Черновик сохранён на этом устройстве. Запись ещё не изменена.' : 'Черновик не сохранён. Оставь этот экран открытым и попробуй ещё раз.';
      return ok;
    };
    if (typeof session.sleepInput === 'string') $('#diarySleep', form).value = session.sleepInput;
    form.addEventListener('submit', e => { e.preventDefault(); $('[data-diary-save]', form).click(); });
    form.addEventListener('input', e => { if (e.target.id !== 'diaryDate') saveDraft(); });
    const select = (attr, field, numeric = false) => $$(attr, form).forEach(b => b.addEventListener('click', () => {
      const value = numeric ? +b.dataset[field === 'm' ? 'dm' : 'de'] : b.dataset.df;
      if (field === 'feelings') {
        const list = diaryFeelings(session.value); session.value.feelings = list.includes(value) ? list.filter(x => x !== value) : [...list, value];
        b.setAttribute('aria-pressed', String(session.value.feelings.includes(value)));
      } else {
        session.value[field] = session.value[field] === value ? null : value;
        $$(attr, form).forEach(x => x.setAttribute('aria-pressed', String(+x.dataset[field === 'm' ? 'dm' : 'de'] === session.value[field])));
        if (field === 'm') $('[data-dl]', form).textContent = diaryMood(session.value) !== null ? MOOD7.find(([v]) => v === session.value.m)[1] : 'От «тяжело» до «через край»';
      }
      saveDraft();
    }));
    select('[data-dm]', 'm', true); select('[data-de]', 'energy', true); select('[data-df]', 'feelings');
    $$('[data-db]', form).forEach(b => b.addEventListener('click', () => {
      const field = b.dataset.db, value = +b.dataset.da;
      session.value[field] = diaryAnswer(session.value, field) === value ? null : value;
      $$('[data-db]', form).filter(x => x.dataset.db === field).forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.da === session.value[field])));
      saveDraft();
    }));
    $('[data-diary-clear-sleep]', form)?.addEventListener('click', () => { delete session.value.s; session.clearSleep = true; $('[data-diary-old-sleep]', form).remove(); saveDraft(); });
    $('#diaryDate', form).addEventListener('change', async () => {
      const date = $('#diaryDate', form).value;
      if (!diaryValidDate(date) || date > dayKey()) { $('#diaryDate', form).value = session.date; toast('Выбери сегодняшнюю или прошедшую дату.'); return; }
      if (date === session.date) return;
      if (session.dirty && !saveDraft()) { $('#diaryDate', form).value = session.date; return; }
      if (jget('vdoh-drafts', {})[diaryDraftId(date)] && !await askConfirm('За эту дату есть черновик. Продолжить его редактирование?', 'Продолжить черновик', true)) { $('#diaryDate', form).value = session.date; return; }
      if (mine.editor !== session) return;
      mine.editor = null; mineGo(diaryURL(date) + 'edit/');
    });
    $('[data-diary-cancel]', form).addEventListener('click', () => mineBack(session.saved ? diaryURL(session.date) : '/moe/diary/'));
    $('[data-diary-save]', form).addEventListener('click', () => {
      const input = $('#diarySleep', form).value.trim().replace(',', '.'), error = $('[data-diary-error]', form);
      if (input && (!/^\d{1,2}(?:\.\d+)?$/.test(input) || !diaryNumber(input, 0, 24) || (+input * 2) % 1 !== 0)) { error.textContent = 'Укажи сон от 0 до 24 часов с шагом 0,5.'; $('#diarySleep', form).focus(); return; }
      const v = { ...session.value, n: $('#diaryNote', form).value, ownFeeling: $('#diaryOwn', form).value };
      if (input) { v.sleepHours = +input; delete v.s; }
      else { delete v.sleepHours; if (session.clearSleep) delete v.s; }
      if (diaryMood(v) === null && diaryEnergy(v) === null && !diaryFeelings(v).length && !v.n.trim() && !v.ownFeeling.trim() && diaryHours(v) === null && !diaryLegacySleep(v) && !diaryString(v, 'foodWater').trim() && diaryAnswer(v, 'foodAnswer') === null && diaryAnswer(v, 'waterAnswer') === null) { error.textContent = 'Отметь состояние или добавь пару слов.'; return; }
      const all = Diary.raw(), drafts = jget('vdoh-drafts', {}); all[session.date] = { ...(all[session.date] || {}), ...v, t: Date.now(), v: 2 };
      if (!input) delete all[session.date].sleepHours;
      if (input || session.clearSleep) delete all[session.date].s;
      delete drafts[diaryDraftId(session.date)];
      if (!mineTransaction({ 'vdoh-diary': JSON.stringify(all), 'vdoh-drafts': JSON.stringify(drafts) })) { error.textContent = 'Не удалось сохранить. Ввод и прежняя запись оставлены.'; return; }
      mine.editor = null; mineGo(diaryURL(session.date), true); toast('Запись сохранена.');
    });
  }
  if ($('[data-diary-stats]', host)) diaryRenderStats(host);
}
function diaryChartData() {
  const all = Diary.all(), now = new Date(), days = [];
  for (let i = diaryStats.days - 1; i >= 0; i--) { const d = new Date(now); d.setDate(now.getDate() - i); const key = dayKey(d); days.push({ key, e: all[key] }); }
  const max = Object.values(all).reduce((v, e) => Math.max(v, diaryHours(e) || 0), 12);
  return { days, max: Math.ceil(max / 2) * 2 };
}
function diaryChartHTML(days, max, width) {
  const W = Math.max(280, Math.round(width || 400)), left = diaryStats.visible.mood ? 36 : diaryStats.visible.energy ? 88 : 12, right = W - (diaryStats.visible.sleep ? 36 : 12), top = 30, bottom = 232, x = i => left + i * (right - left) / (days.length - 1), y = (v, lo, hi) => bottom - (v - lo) / (hi - lo) * (bottom - top);
  const axes = [3, 0, -3].map(v => `<line x1="${left}" x2="${right}" y1="${y(v, -3, 3)}" y2="${y(v, -3, 3)}" class="dchart-grid"/>${diaryStats.visible.mood ? `<text x="${left - 10}" y="${y(v, -3, 3) + 4}" text-anchor="end">${v > 0 ? '+' + v : v < 0 ? '−' + -v : 0}</text>` : diaryStats.visible.energy ? `<text x="${left - 6}" y="${y(v, -3, 3) + 4}" text-anchor="end">${ENERGY[(v + 3) / 3].toLowerCase()}</text>` : ''}${diaryStats.visible.sleep ? `<text x="${right + 10}" y="${y(v, -3, 3) + 4}">${(v + 3) / 6 * max}</text>` : ''}`).join('');
  const series = [['mood', e => diaryMood(e), v => y(v, -3, 3)], ['energy', e => diaryEnergy(e), v => y(v, 0, 2)], ['sleep', e => diaryHours(e), v => y(v, 0, max)]].filter(([key]) => diaryStats.visible[key]).map(([key, read, yy]) => {
    let connected = false, path = '', marks = '';
    days.forEach((d, i) => {
      const value = read(d.e);
      if (value === null) { connected = false; return; }
      const px = x(i).toFixed(2), py = yy(value).toFixed(2);
      path += (connected ? 'L' : 'M') + px + ' ' + py; connected = true;
      marks += key === 'mood' ? `<circle cx="${px}" cy="${py}" r="4"/>` : key === 'energy' ? `<rect x="${x(i) - 3.5}" y="${yy(value) - 3.5}" width="7" height="7"/>` : `<path d="M${px} ${yy(value) - 5}l5 5-5 5-5-5Z"/>`;
    });
    return `<g class="dchart-series dchart-${key}" data-chart-series="${key}"><path class="dchart-line" d="${path}"/>${marks}</g>`;
  }).join('');
  const selected = Math.max(0, days.findIndex(d => d.key === diaryStats.date));
  return `<svg class="dchart" viewBox="0 0 ${W} 280" role="img" aria-label="Настроение, силы и сон по датам. Подробности выбранного дня под графиком." data-chart-sleep-max="${max}" data-chart-width="${W}">${axes}${diaryStats.visible.mood ? `<text x="${left}" y="15">Настроение</text>` : diaryStats.visible.energy ? `<text x="${left}" y="15">Силы</text>` : ''}${diaryStats.visible.sleep ? `<text x="${right}" y="15" text-anchor="end">Сон, ч</text>` : ''}${series}<line class="dchart-guide" x1="${x(selected)}" x2="${x(selected)}" y1="${top}" y2="${bottom}"/>${days.map((d, i) => i === 0 || i === days.length - 1 || (days.length === 7 ? i % 2 === 0 : (days.length - 1 - i) % 7 === 0 && i > 2) ? `<text x="${x(i)}" y="261" text-anchor="${i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle'}">${d.key.slice(8)}.${d.key.slice(5, 7)}</text>` : '').join('')}<rect data-chart-hit x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="transparent"/></svg>`;
}
window.addEventListener('resize', () => {
  const host = $('[data-diary]', mine.page);
  if (host && $('[data-diary-panel="stats"]', host)?.hidden === false && $('[data-diary-stats]', host)) diaryRenderStats(host);
});
function diaryDayHTML(e, active) {
  return `<h3>${esc(diaryLabel(diaryStats.date, true))}</h3>${!e ? '<p>Нет записи</p>' : active ? `<dl>${diaryStats.visible.mood ? `<div><dt>Настроение</dt><dd>${diaryMood(e) !== null ? esc(capFirst(MOOD7.find(([v]) => v === diaryMood(e))[1])) : 'Не отмечено'}</dd></div>` : ''}${diaryStats.visible.energy ? `<div><dt>Силы</dt><dd>${diaryEnergy(e) !== null ? ENERGY[diaryEnergy(e)] : 'Не отмечено'}</dd></div>` : ''}${diaryStats.visible.sleep ? `<div><dt>Сон</dt><dd>${esc(diarySleepText(e) || 'Не отмечено')}${diaryLegacySleep(e) && diaryHours(e) === null ? ' (ранняя отметка диапазоном)' : ''}</dd></div>` : ''}</dl>` : ''}`;
}
function diaryRenderStats(host) {
  const target = $('[data-diary-stats]', host), { days, max } = diaryChartData();
  if (!days.some(d => d.key === diaryStats.date)) diaryStats.date = days[days.length - 1].key;
  const active = Object.values(diaryStats.visible).some(Boolean), e = days.find(d => d.key === diaryStats.date)?.e;
  const legends = [['mood', 'Настроение', 'От −3 до +3; 0 — нормально'], ['energy', 'Силы', 'Мало — низ, достаточно — середина, много — верх'], ['sleep', 'Сон', 'Продолжительность в часах; шкала справа']];
  target.innerHTML = `<div class="seg diary-period" role="group" aria-label="Период статистики">${[[7, '7 дней'], [30, 'Месяц']].map(([n, label]) => `<button type="button" data-diary-period="${n}" aria-pressed="${diaryStats.days === n}">${label}</button>`).join('')}</div><p class="sh-note">${esc(diaryLabel(days[0].key))} — ${esc(diaryLabel(days[days.length - 1].key))}</p>${active && days.some(d => d.e) ? diaryChartHTML(days, max, target.getBoundingClientRect().width) : active ? '<p class="sh-note">График появится после записей.</p>' : '<p class="diary-chart-empty">Включи линии в легенде</p>'}<div class="diary-legend">${legends.map(([k, title, note]) => `<label class="switch"><span class="diary-legend-copy"><b><svg class="dchart-${k}" viewBox="0 0 46 14" aria-hidden="true"><path class="dchart-line" d="M2 7H44"/>${k === 'mood' ? '<circle cx="23" cy="7" r="4"/>' : k === 'energy' ? '<rect x="19.5" y="3.5" width="7" height="7"/>' : '<path d="M23 2l5 5-5 5-5-5Z"/>'}</svg>${title}</b><small>${note}</small></span><input type="checkbox" data-diary-line="${k}"${diaryStats.visible[k] ? ' checked' : ''}><span class="track" aria-hidden="true"></span></label>`).join('')}</div><p class="sh-note">У линий разные шкалы. Совпадение по высоте не означает одинаковые значения.</p><label for="diaryDay">Выбрать день</label><input id="diaryDay" class="diary-day-slider" type="range" min="0" max="${days.length - 1}" value="${days.findIndex(d => d.key === diaryStats.date)}" step="1" aria-valuetext="${esc(diaryLabel(diaryStats.date, true))}"><section class="diary-day-values" aria-live="polite">${diaryDayHTML(e, active)}</section>${!days.some(d => d.e) ? '<p class="sh-note">За этот период записей нет.</p>' : ''}`;
  const focusRender = (selector, update) => { update(); diaryRenderStats(host); $(selector, host)?.focus({ preventScroll: true }); };
  $$('[data-diary-period]', target).forEach(b => b.addEventListener('click', () => focusRender(`[data-diary-period="${b.dataset.diaryPeriod}"]`, () => diaryStats.days = +b.dataset.diaryPeriod)));
  $$('[data-diary-line]', target).forEach(b => { b.checked = diaryStats.visible[b.dataset.diaryLine]; b.addEventListener('change', () => focusRender(`[data-diary-line="${b.dataset.diaryLine}"]`, () => diaryStats.visible[b.dataset.diaryLine] = b.checked)); });
  const choose = index => {
    const day = days[Math.max(0, Math.min(days.length - 1, index))]; diaryStats.date = day.key;
    const slider = $('#diaryDay', target); slider.value = String(days.indexOf(day)); slider.setAttribute('aria-valuetext', diaryLabel(day.key, true));
    $('.diary-day-values', target).innerHTML = diaryDayHTML(day.e, active);
    const svg = $('.dchart', target);
    if (svg) {
      const guide = $('.dchart-guide', svg), hit = $('[data-chart-hit]', svg), x = +hit.getAttribute('x') + days.indexOf(day) * +hit.getAttribute('width') / (days.length - 1);
      guide.setAttribute('x1', x); guide.setAttribute('x2', x);
    }
  };
  $('#diaryDay', target).addEventListener('input', e => choose(+e.target.value));
  $('[data-chart-hit]', target)?.addEventListener('click', e => { const svg = $('.dchart', target), rect = svg.getBoundingClientRect(), hit = $('[data-chart-hit]', svg), px = (e.clientX - rect.left) / rect.width * +svg.dataset.chartWidth; choose(Math.round((px - +hit.getAttribute('x')) / +hit.getAttribute('width') * (days.length - 1))); });
}
function diaryRecommendationFilter(e, extra = []) {
  const mapping = { anxious: 'anxiety', angry: 'anger' };
  const feel = [...new Set([...diaryFeelings(e).map(k => mapping[k] || k), ...extra].filter(k => FEEL.some(([id]) => id === k)))];
  if (diaryEnergy(e) === 0 && !feel.includes('tired')) feel.push('tired');
  const needs = diaryHours(e) === null && !diaryLegacySleep(e) || diaryAnswer(e, 'foodAnswer') === null || diaryAnswer(e, 'waterAnswer') === null;
  return { feel, want: diaryFeelings(e).includes('calm') ? ['calm'] : [], include: needs ? ['needs'] : [] };
}
function diaryRecommend() {
  const e = Diary.all()[dayKey()]; if (!e) return;
  const filter = diaryRecommendationFilter(e), go = q => goPraktiki({ pick: q });
  if (filter.feel.length || filter.want.length) { go(filter); return; }
  openPop('Что сейчас ближе?', `<p class="sh-note">Выбери состояние для подбора практик. Запись дневника не изменится.</p><div class="seg">${FEEL.map(([k, label]) => `<button type="button" class="chip" data-diary-rec="${k}" aria-pressed="false">${esc(label)}</button>`).join('')}</div><div class="pop-foot">${mineButton('data-diary-rec-show', 'Показать подходящие практики', true)}</div>`, host => {
    const chosen = new Set();
    $$('[data-diary-rec]', host).forEach(b => b.addEventListener('click', () => { const k = b.dataset.diaryRec; if (chosen.has(k)) chosen.delete(k); else chosen.add(k); b.setAttribute('aria-pressed', chosen.has(k)); }));
    $('[data-diary-rec-show]', host).addEventListener('click', () => closePop(false, () => go(diaryRecommendationFilter(e, [...chosen]))));
  });
}
