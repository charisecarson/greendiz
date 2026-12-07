import { $ } from '../app/core/dom.js';
import { Snd } from '../app/core/device.js';
import { popLayer } from '../app/core/popup.js';
import { jget } from '../app/core/storage.js';
import { shell, sheetViews, trail } from '../app/shell/state.js';
import { resetShell, sheetBody } from '../app/shell/view.js';
import { testEnv } from '../app/tests/env.js';
import { openTest } from '../app/tests/run.js';
import { AudioKit } from '../audio.js';
import { collapseHistory, dropBack, pushBack } from './back.js';

const card = $('[data-test-page]'), main = card.closest('main'), stage = $('#sheet');
const key = card.dataset.testPage, recs = JSON.parse(card.dataset.run);
const start = $('[data-launch]', card);
const intro = [...main.children].filter(el => !el.matches('#sheet, svg'));
let cleanup = null;

trail.entry = Date.now();
collapseHistory();
shell.scroller = {
  get scrollHeight() { return document.documentElement.scrollHeight; },
  set scrollTop(top) { window.scrollTo({ top, behavior: 'instant' }); },
  scrollTo: options => window.scrollTo(options)
};

function stop() {
  if (cleanup) { const f = cleanup; cleanup = null; try { f(); } catch (e) {} }
  resetShell();
  sheetBody.innerHTML = '';
}
function render(build) {
  stop();
  intro.forEach(el => { el.hidden = true; });
  stage.hidden = false;
  const c = build(sheetBody);
  cleanup = typeof c === 'function' ? c : null;
  if (!stage.contains(document.activeElement)) sheetBody.focus({ preventScroll: true });
}
function toIntro() {
  stop();
  stage.hidden = true;
  intro.forEach(el => { el.hidden = false; });
  window.scrollTo({ top: 0, behavior: 'instant' });
  start.focus({ preventScroll: true });
}

Object.assign(testEnv, {
  show: (k, build) => render(build),
  help: () => location.assign('/#help'),
  hidden: id => jget('vdoh-hidden', []).includes(id),
  practice: id => recs[id] || null,
  isOpen: () => !stage.hidden
});
popLayer.push = close => pushBack('pop', close);
popLayer.drop = then => dropBack('pop', then);

addEventListener('popstate', () => {
  const state = history.state;
  if (state?.vdohPage) return;
  const id = state?.vdohEntry;
  if (id && !stage.hidden && shell.nav?.entry === id) return;
  const view = id && sheetViews.get(id);
  if (!view?.restore) { toIntro(); return; }
  trail.restoring = true;
  try { view.restore(); } finally { trail.restoring = false; }
});
start.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (Snd.on) AudioKit.ensure();
  history.pushState({ vdoh: 'sheet', vdohEntry: ++trail.entry, vdohDepth: 2 }, '', location.href);
  openTest(key);
});
