const OFFLINE_KEY = 'vdoh-offline';
const OFFLINE_TEXT = {
  label: 'Загрузка для работы без интернета',
  run: 'Загрузка для работы без интернета',
  done: 'Готово: практики, звуки и картинки работают без интернета.',
  offline: 'Связь прервалась. Остальное загрузится при следующем запуске.',
  partial: 'Часть файлов не загрузилась. Загрузка повторится при следующем запуске.',
  full: 'Не хватает места на устройстве. Звуки будут загружаться при первом прослушивании.',
  hide: 'Скрыть'
};
const offlineStore = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const megabytes = n => (n / 1048576).toFixed(1).replace('.', ',');
function offlineSync() {
  const sw = typeof navigator !== 'undefined' && navigator.serviceWorker;
  if (!sw || !/^https?:$/.test(location.protocol)) return;
  let first = offlineStore.get(OFFLINE_KEY) !== '1', started = false, closed = false, note = null, quietUntil = 0;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ask = () => sw.ready.then(r => { if (r.active) r.active.postMessage({ type: 'vdoh-sync' }); }).catch(() => {});
  const start = () => {
    if (started) return;
    started = true;
    ask();
    sw.addEventListener('controllerchange', ask);
  };
  const close = () => {
    if (!note) return;
    const n = note; note = null;
    n.classList.remove('show');
    setTimeout(() => n.remove(), 500);
  };
  const view = () => {
    if (note) return note;
    const n = document.createElement('div');
    n.className = 'install-note offline-note';
    n.setAttribute('role', 'region');
    n.setAttribute('aria-label', OFFLINE_TEXT.label);
    n.innerHTML = '<p class="offline-msg" aria-live="polite"></p><div class="offline-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span></span></div><div class="offline-row"><span class="offline-size"></span><button type="button" class="toast-btn offline-hide"></button></div>';
    const hide = n.querySelector('.offline-hide');
    hide.textContent = OFFLINE_TEXT.hide;
    hide.addEventListener('click', () => { closed = true; close(); });
    document.body.appendChild(n);
    note = n;
    requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('show')));
    return n;
  };
  const show = (state, have, all) => {
    const n = view();
    const msg = n.querySelector('.offline-msg'), bar = n.querySelector('.offline-bar'), size = n.querySelector('.offline-size');
    const pct = state === 'done' ? 100 : Math.min(100, Math.floor(have / all * 100)) || 0;
    n.dataset.state = state;
    if (msg.textContent !== OFFLINE_TEXT[state]) msg.textContent = OFFLINE_TEXT[state];
    bar.hidden = state !== 'run' && state !== 'done';
    bar.setAttribute('aria-valuenow', String(pct));
    bar.firstElementChild.style.width = `${pct}%`;
    size.textContent = state === 'run' ? `${megabytes(have)} из ${megabytes(all)} МБ` : '';
  };
  sw.addEventListener('message', e => {
    const d = e.data;
    if (!started || !d || d.type !== 'vdoh-sync') return;
    if (d.state === 'done') {
      offlineStore.set(OFFLINE_KEY, '1');
      first = false;
      if (note && !closed) { show('done', d.have, d.all); setTimeout(close, 4000); }
      return;
    }
    if (!first || closed || Date.now() < quietUntil) return;
    if (d.state === 'run') { if (d.have < d.all) show('run', d.have, d.all); return; }
    if (OFFLINE_TEXT[d.state] !== undefined) { show(d.state, d.have, d.all); setTimeout(close, 8000); }
  });
  if (standalone()) start();
  addEventListener('appinstalled', () => { quietUntil = Date.now() + 4500; start(); });
}

(() => {
  'use strict';
  const root = document.documentElement;
  const header = document.querySelector('.top');
  const theme = document.getElementById('themeToggle');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const main = document.querySelector('main');
  if (!header || !theme || !burger || !menu) return;
  const active = () => document.contains(header);
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.setAttribute('aria-label', dark ? 'Включить дневной режим' : 'Включить ночной режим');
    document.querySelector('meta[name="theme-color"]').content = dark ? '#161614' : '#F4EFE6';
  };
  syncTheme();
  const sound = document.getElementById('globalSound');
  const syncSound = () => {
    if (!sound) return;
    let on = true;
    try { on = localStorage.getItem('vdoh-psound') !== '0'; } catch (err) {}
    sound.setAttribute('aria-pressed', String(on));
    sound.setAttribute('aria-label', on ? 'Выключить звук' : 'Включить звук');
  };
  if (sound) sound.addEventListener('click', () => {
    try { localStorage.setItem('vdoh-psound', sound.getAttribute('aria-pressed') === 'true' ? '0' : '1'); } catch (err) {}
    syncSound();
  });
  syncSound();
  theme.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('vdoh-theme', next); } catch (err) {}
    const apply = () => { root.dataset.theme = next; syncTheme(); };
    if (!document.startViewTransition) { apply(); return; }
    const r = theme.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt');
    const transition = document.startViewTransition(apply);
    transition.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(.77,0,.18,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    transition.finished.finally(() => root.classList.remove('vt'));
  });
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    root.classList.toggle('lock', open);
    if (main) main.inert = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) menu.querySelector('a').focus({ preventScroll: true });
    else burger.focus({ preventScroll: true });
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (!active() || !menu.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); return; }
    if (e.key !== 'Tab') return;
    const items = [...header.querySelectorAll('a, button'), ...menu.querySelectorAll('a, button')];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener('click', e => {
    const link = active() && e.target.closest ? e.target.closest('[data-site-back]') : null;
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let same = false;
    try { same = history.length > 1 && Boolean(document.referrer) && new URL(document.referrer).origin === location.origin; } catch (err) {}
    if (!same) return;
    e.preventDefault();
    history.back();
  });
  const onScroll = () => { if (active()) header.classList.toggle('scrolled', scrollY > 8); };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
offlineSync();
