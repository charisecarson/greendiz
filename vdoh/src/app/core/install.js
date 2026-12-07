import { $, $$, store } from './dom.js';
import { toast } from './ui.js';
import { offlineSync } from './offline.js';

let deferredPrompt = null;
let installPending = false;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
addEventListener('appinstalled', () => { deferredPrompt = null; toast('«Вдох» установлен. Его можно открыть с главного экрана.'); });
async function installApp() {
  if (installPending) return;
  if (isStandalone()) { toast('«Вдох» уже открыт как приложение.'); return; }
  if (deferredPrompt) {
    const prompt = deferredPrompt;
    deferredPrompt = null;
    installPending = true;
    try { await prompt.prompt(); await prompt.userChoice; return; }
    catch (e) {}
    finally { installPending = false; }
  }
  toast(isIOS() ? 'В Safari нажми «Поделиться», затем «На экран „Домой“».' : 'Открой меню браузера и выбери «Установить приложение» или «Добавить на главный экран».');
}
$$('.js-install').forEach(b => b.addEventListener('click', installApp));
const INSTALL_SEEN = 'vdoh-install-seen';
let installNote = null;
function closeInstallNote(remember = true) {
  if (remember) store.set(INSTALL_SEEN, '1');
  if (!installNote) return;
  const n = installNote; installNote = null;
  n.classList.remove('show');
  setTimeout(() => n.remove(), 500);
}
function showInstallNote() {
  if (installNote || store.get(INSTALL_SEEN) || location.pathname !== '/' || isStandalone()) return;
  if (!isIOS() && !deferredPrompt) return;
  const n = document.createElement('div');
  n.className = 'install-note';
  n.setAttribute('role', 'region');
  n.setAttribute('aria-label', 'Установка приложения');
  n.innerHTML = '<p>Установи «Вдох» как приложение: он будет под рукой, когда понадобится. Даже без интернета.</p><div class="install-note-actions"><button type="button" class="install-go">Установить</button><button type="button" class="toast-btn">Не сейчас</button></div>';
  $('.install-go', n).addEventListener('click', () => { closeInstallNote(); installApp(); });
  $('.toast-btn', n).addEventListener('click', () => closeInstallNote());
  document.body.appendChild(n);
  installNote = n;
  requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('show')));
}
$$('.js-install').forEach(b => b.addEventListener('click', () => closeInstallNote()));
addEventListener('appinstalled', () => closeInstallNote());
setTimeout(showInstallNote, 5000);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const register = () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  if (document.readyState === 'complete') register();
  else addEventListener('load', register, { once: true });
}
offlineSync();
