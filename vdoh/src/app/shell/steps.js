import { shell, sheetViews, trail } from './state.js';
import { sheetBody } from './view.js';

export function savePracticeDraft() {
  const view = sheetViews.get(shell.nav?.entry);
  if (!view || view.practice !== shell.nav) return;
  view.draft = [...sheetBody.querySelectorAll('input:not(.sl-in), textarea, select')].map(el => ({ value: el.value, checked: el.checked }));
}
export function forgetPracticeDrafts() {
  sheetViews.forEach(v => { if (v.practice === shell.nav) v.draft = null; });
}
export function restorePracticeDraft(view) {
  const fields = [...sheetBody.querySelectorAll('input:not(.sl-in), textarea, select')];
  (view.draft || []).forEach((draft, i) => {
    const el = fields[i]; if (!el) return;
    el.value = draft.value; if (draft.checked !== undefined) el.checked = draft.checked;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
export function practiceCheckpoint(key, render) {
  const nav = shell.nav;
  if (!nav) return;
  const current = sheetViews.get(nav.entry);
  if (trail.restoring && current?.practice === nav) return;
  if (current?.practice === nav && current.key === key && !nav.starting) return;
  savePracticeDraft();
  const reuse = !current?.practice || nav.starting || current.key === key;
  const previous = reuse ? current?.previous : nav.entry;
  if (!reuse) {
    history.pushState({ vdoh: 'sheet', vdohEntry: ++trail.entry, vdohDepth: (history.state?.vdohDepth || 1) + 1 }, '', location.href);
  }
  nav.entry = history.state?.vdohEntry;
  trail.depth = history.state?.vdohDepth || 1;
  const view = { url: location.pathname + location.hash, practice: nav, key, previous, render, depth: trail.depth, draft: reuse ? current?.draft : null };
  view.restore = () => nav.restore(view);
  sheetViews.set(nav.entry, view);
  queueMicrotask(() => { if (shell.nav === nav && sheetViews.get(nav.entry) === view) view.cleanup = nav.cleanup(); });
}
