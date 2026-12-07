export const OFFLINE_KEY = 'vdoh-offline';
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
export function offlineSync() {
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
