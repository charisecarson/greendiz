import { $, store } from './dom.js';
import { toast } from './ui.js';
import { Players } from '../breath/views.js';
import { BREATH_VIEW_KEYS } from '../../data/breath.js';
import { AudioKit } from '../../audio.js';

export const Settings = {
  viz: BREATH_VIEW_KEYS.includes(store.get('vdoh-viz')) ? store.get('vdoh-viz') : 'circle',
  snd: ['birds', 'relax', 'rain', 'forest', 'breath'].includes(store.get('vdoh-snd')) ? store.get('vdoh-snd') : 'birds',
  char: store.get('vdoh-char') === 'girl' ? 'girl' : 'cat',
  vib: store.get('vdoh-vib') !== '0',
  set(k, v) { this[k] = v; store.set('vdoh-' + k, typeof v === 'boolean' ? (v ? '1' : '0') : v); Players.forEach(p => p.sync()); }
};
export const canVibrate = 'vibrate' in navigator;
export const vib = ms => { if (Settings.vib && canVibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(ms); } catch (e) {} };
export const Wake = {
  want: false, lock: null, pending: false,
  async on() {
    this.want = true;
    if (this.lock || this.pending || document.hidden || !navigator.wakeLock) return;
    this.pending = true;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (!this.want) { lock.release().catch(() => {}); return; }
      this.lock = lock;
      lock.addEventListener('release', () => { if (this.lock === lock) this.lock = null; });
    } catch (e) {} finally { this.pending = false; }
  },
  off() {
    this.want = false;
    if (this.lock) { const lock = this.lock; this.lock = null; lock.release().catch(() => {}); }
  }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && Wake.want) Wake.on(); });

export const Snd = {
  on: store.get('vdoh-psound') !== '0',
  listener: null,
  set(v) {
    this.on = v;
    if (v && !AudioKit.ensure()) { this.on = false; toast('Звук недоступен в этом браузере.'); }
    store.set('vdoh-psound', this.on ? '1' : '0');
    Players.forEach(p => p.globalSound(this.on));
    syncGlobalSound();
    if (this.listener) this.listener(this.on);
  }
};


const globalSound = $('#globalSound');
function syncGlobalSound() {
  if (!globalSound) return;
  globalSound.setAttribute('aria-pressed', String(Snd.on));
  globalSound.setAttribute('aria-label', Snd.on ? 'Выключить звук' : 'Включить звук');
}
if (globalSound) globalSound.addEventListener('click', () => Snd.set(!Snd.on));
syncGlobalSound();

export function setLabel(el, txt) {
  if (!el || el.textContent === txt) return;
  el.textContent = txt;
  el.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
}
