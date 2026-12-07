import { $, root, store } from './dom.js';

const themeBtn = $('#themeToggle');
const themeMeta = $('meta[name="theme-color"]');
function applyTheme(t) {
  root.dataset.theme = t;
  const dark = t === 'dark';
  themeBtn.setAttribute('aria-pressed', String(dark));
  themeBtn.setAttribute('aria-label', dark ? 'Включить дневной режим' : 'Включить ночной режим');
  themeMeta.setAttribute('content', dark ? '#161614' : '#F4EFE6');
  moodTheme.colors = null;
}
export const moodTheme = { colors: null };
applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  store.set('vdoh-theme', next);
  if (!document.startViewTransition) { applyTheme(next); return; }
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('vt');
  const vt = document.startViewTransition(() => applyTheme(next));
  vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
    { duration: 900, easing: 'cubic-bezier(.77,0,.18,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  vt.finished.finally(() => root.classList.remove('vt'));
});
