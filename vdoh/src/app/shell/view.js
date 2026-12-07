import { $ } from '../core/dom.js';
import { clamp01 } from '../core/format.js';
import { Snd, Wake } from '../core/device.js';
import { ICON } from '../core/icons.js';
import { shell, sheetViews } from './state.js';

export const sheet = $('#sheet'), sheetBody = $('#sheetBody'), sheetTitle = $('#sheetTitle');
export const sheetSound = $('#sheetSound'), sheetProg = $('#sheetProg'), sheetFav = $('#sheetFav');
export const sheetBack = $('#sheetBack');
const practiceName = document.createElement('div');
practiceName.className = 'practice-name'; practiceName.hidden = true; practiceName.innerHTML = '<span></span><b class="practice-time" role="timer" hidden></b>';
sheetBody.before(practiceName);
const practiceTime = practiceName.lastChild;
export const setPracticeTime = t => { practiceTime.hidden = t == null; practiceName.classList.toggle('timed', t != null); practiceName.classList.remove('counted'); practiceTime.setAttribute('role', 'timer'); if (t != null && practiceTime.textContent !== t) practiceTime.textContent = t; };
export const setPracticeCount = t => { practiceTime.hidden = false; practiceName.classList.add('timed', 'counted'); practiceTime.removeAttribute('role'); if (practiceTime.textContent !== t) practiceTime.textContent = t; };
export function syncPracticeName(p, key) {
  const on = key !== 'intro' && (key !== 'done' || p.ex);
  practiceName.hidden = !on;
  setPracticeTime(null);
  if (on) practiceName.firstChild.textContent = p.title;
}
export function previousPracticeStep() {
  const view = sheetViews.get(history.state?.vdohEntry);
  if (shell.nav && view?.practice === shell.nav && view.previous) { history.back(); return; }
  const previous = $('[data-prev]:not([disabled]), [data-back]', sheetBody);
  if (previous) previous.click();
  else if (shell.stepBack) shell.stepBack();
  else if (shell.back) shell.back();
}
if (sheetBack) sheetBack.addEventListener('click', previousPracticeStep);

export function syncSheetSound() {
  sheetSound.setAttribute('aria-pressed', String(Snd.on));
  sheetSound.setAttribute('aria-label', Snd.on ? 'Выключить звук' : 'Включить звук');
}
sheetSound.addEventListener('click', () => { Snd.set(!Snd.on); syncSheetSound(); });
const scrollBox = () => shell.scroller || sheet;
export function scrollToEnd(behavior) { const box = scrollBox(); box.scrollTo({ top: box.scrollHeight, behavior }); }
export function setProgress(p) { sheetProg.firstElementChild.style.width = (clamp01(p) * 100).toFixed(1) + '%'; }
export function resetShell() {
  Wake.off(); Snd.listener = null; shell.back = null; shell.stepBack = null; shell.nav = null;
  if (sheetBack) sheetBack.hidden = true;
  practiceName.hidden = true;
  shell.privacy = null;
}
function arrangePracticeBack(s) {
  if (!shell.back || !sheetBack) return;
  const first = sheetBack.hidden;
  if (!first) s.querySelectorAll('[data-prev], [data-back]').forEach(b => { b.hidden = true; });
  const row = document.createElement('div');
  row.className = 'practice-back-row' + (first ? ' first' : '');
  s.appendChild(row);
  if (!first) {
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'link-btn'; back.innerHTML = ICON.prev + 'Назад';
    back.setAttribute('data-practice-back', '');
    back.addEventListener('click', previousPracticeStep);
    row.appendChild(back);
  }
  const exit = document.createElement('button');
  exit.type = 'button'; exit.className = 'link-btn'; exit.textContent = 'Выход';
  exit.setAttribute('data-practice-exit', '');
  exit.addEventListener('click', () => shell.exit());
  row.appendChild(exit);
}
export function screen(host, html) {
  shell.stepBack = null;
  host.innerHTML = '';
  const s = document.createElement('div');
  s.className = 'screen';
  s.innerHTML = html;
  host.appendChild(s);
  const note = s.querySelector('.privacy');
  if (note) {
    const key = (s.querySelector('[data-focus]') || s.querySelector('h2'))?.textContent || '';
    if (shell.privacy === null) shell.privacy = key;
    if (shell.privacy !== key) note.remove();
  }
  queueMicrotask(() => { if (s.isConnected) arrangePracticeBack(s); });
  scrollBox().scrollTop = 0;
  const h = s.querySelector('[data-focus]') || s.querySelector('h2');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  return s;
}
