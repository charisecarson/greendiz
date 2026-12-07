import './mine-data.js';
import { $$ } from '../app/core/dom.js';
import { jget, jset } from '../app/core/storage.js';
import { toast } from '../app/core/ui.js';
import { popLayer } from '../app/core/popup.js';
import { afterListChange } from '../app/catalog/id-list.js';
import { mine } from '../app/mine/state.js';
import { bindMineLinks, Hidden, loadViews, mineGo, mineRestore, saveViews, showMine } from '../app/mine/base.js';
import { diaryGuardPop } from '../app/mine/diary.js';
import { dropBack, pushBack } from './back.js';

popLayer.push = close => pushBack('pop', close);
popLayer.drop = then => dropBack('pop', then);

$$('[data-mine]').forEach(a => a.setAttribute('aria-current', 'page'));
loadViews();
bindMineLinks();
document.addEventListener('click', e => {
  const u = e.target.closest?.('[data-unhide]');
  if (u && mine.page.contains(u)) afterListChange(Hidden.set(u.dataset.unhide, false), () => toast('Снова будем предлагать эту практику.'));
});
const refresh = () => { if (!mine.editor?.dirty) showMine(); };
Hidden.on(refresh);
addEventListener('popstate', e => {
  if (diaryGuardPop(e)) return;
  const state = history.state;
  if (state?.vdohPage) return;
  if (state?.moeId && state.moeId === mine.shown && location.pathname === mine.path) return;
  mineRestore();
});
addEventListener('pagehide', saveViews);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveViews(); });
addEventListener('pageshow', e => { if (e.persisted) refresh(); });
mineRestore();
setTimeout(() => {
  const due = jget('vdoh-future', []).filter(x => x.at <= Date.now() && !x.seen);
  if (!due.length) return;
  jset('vdoh-future', jget('vdoh-future', []).map(x => x.at <= Date.now() ? { ...x, seen: true } : x));
  toast('Пришло письмо из прошлого — от тебя же.', { label: 'Прочитать', run: () => mineGo('/moe/saved/future_/') });
}, 4200);
