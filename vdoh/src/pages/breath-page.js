import { $ } from '../app/core/dom.js';
import { toast } from '../app/core/ui.js';
import { Snd, Wake } from '../app/core/device.js';
import { ICON } from '../app/core/icons.js';
import { popLayer } from '../app/core/popup.js';
import { bindFelt, doneCover, doneHTML } from '../app/practice/done-screen.js';
import { breath } from '../app/runners/breath.js';
import { AudioKit } from '../audio.js';
import { collapseHistory, dropBack, pushBack } from './back.js';
import { practiceLists } from './practice-lists.js';

collapseHistory();
const card = $('[data-practice]'), main = card.closest('main');
const p = { id: card.dataset.practice, title: card.dataset.title, type: 'breath', ...JSON.parse(card.dataset.run) };
const start = $('[data-launch]', card), fav = $('[data-static-fav]', card), hide = $('[data-static-hide]', card);
const share = $('[data-static-share]', card), status = $('[data-static-status]', card);
const glyph = $('.cover-hero .glyph', main).outerHTML;
const intro = [...main.children];
const stage = document.createElement('div');
stage.className = 'practice-stage'; stage.hidden = true; stage.setAttribute('tabindex', '-1');
stage.innerHTML = '<div class="practice-name"><span></span></div><div class="practice-body"></div>';
const name = stage.firstChild, body = stage.lastChild;
name.firstChild.textContent = p.title;
main.appendChild(stage);

let view = 'intro', stopRun = null;
const setRun = fn => { if (stopRun) { const f = stopRun; stopRun = null; f(); } stopRun = fn || null; };
const HIDDEN_HTML = 'Больше ты не увидишь эту практику в подборках. Вернуть её можно в разделе <a href="/moe/data/">Моё → Управление данными</a>, в списке «Скрытые практики».';
const message = (text, html) => {
  if (view !== 'intro') { toast(text); return; }
  status.hidden = false;
  if (html) status.innerHTML = html; else status.textContent = text;
};
const SAVE_ERROR = 'Не удалось сохранить изменение. Попробуй ещё раз.';

const lists = practiceLists(p.id, state => {
  fav.setAttribute('aria-pressed', String(state.fav));
  fav.setAttribute('aria-label', state.fav ? 'Убрать из избранного' : 'Добавить в избранное');
  hide.textContent = state.hidden ? 'Предлагать снова' : 'Не предлагать эту практику';
  fav.disabled = hide.disabled = !state.ok;
  const again = $('[data-fav]', body);
  if (again) { again.textContent = state.fav ? 'Уже в избранном' : 'В избранное'; again.disabled = state.fav; }
}, () => message(SAVE_ERROR));
fav.addEventListener('click', () => lists.toggle('fav'));
hide.addEventListener('click', () => lists.toggle('hidden', () => lists.state.hidden ? message('', HIDDEN_HTML) : message('Снова будем предлагать эту практику.')));
share.disabled = false;
share.addEventListener('click', async () => {
  const url = $('link[rel="canonical"]').href;
  if (navigator.share) {
    try { await navigator.share({ title: 'Вдох', text: `${p.title} — практика на «Вдохе».`, url }); } catch (err) {}
    return;
  }
  try { await navigator.clipboard.writeText(url); message('Ссылка скопирована. Её можно вставить в любой мессенджер.'); }
  catch (err) { message('Скопируй ссылку из адресной строки: ' + url); }
});
lists.sync();

function show(next) {
  view = next;
  intro.forEach(el => { el.hidden = next !== 'intro'; });
  stage.hidden = next === 'intro';
  name.hidden = next !== 'run';
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function screen(host, html) {
  host.innerHTML = '';
  const s = document.createElement('div');
  s.className = 'screen';
  s.innerHTML = html;
  host.appendChild(s);
  const row = document.createElement('div');
  row.className = 'practice-back-row';
  row.innerHTML = `<button class="link-btn" type="button" data-practice-back>${ICON.prev}Назад</button>`;
  row.firstChild.addEventListener('click', () => dropBack('practice', toIntro));
  s.appendChild(row);
  const h = s.querySelector('[data-focus]');
  if (h) h.setAttribute('tabindex', '-1');
  (h || stage).focus({ preventScroll: true });
  return s;
}
function toIntro() {
  setRun(null);
  Wake.off();
  body.innerHTML = '';
  show('intro');
  start.focus({ preventScroll: true });
}
function run(seconds) {
  if (view === 'intro') pushBack('practice', toIntro);
  show('run');
  setRun(breath(seconds ? { ...p, seconds } : p, body, done, false, { screen }));
  Wake.on();
}
function done() {
  setRun(null);
  Wake.off();
  show('done');
  if (Snd.on) [392, 523.25, 659.25].forEach((f, k) => AudioKit.chime(f, { delay: k * .22, gain: .09 }));
  const s = screen(body, doneHTML(p, { cover: doneCover(p.title, glyph), extend: !p.noMore, fav: lists.state.fav }));
  bindFelt(s);
  const more = $('[data-extend]', s);
  if (more) more.addEventListener('click', () => run(120));
  $('[data-again]', s).addEventListener('click', () => run());
  const again = $('[data-fav]', s);
  again.disabled = lists.state.fav;
  again.addEventListener('click', () => lists.set('fav', true));
}

popLayer.push = close => pushBack('pop', close);
popLayer.drop = then => dropBack('pop', then);
start.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (Snd.on) AudioKit.ensure();
  run();
});
