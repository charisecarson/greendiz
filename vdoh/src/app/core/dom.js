export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement;
export const tapFocus = f => { if (matchMedia('(pointer: fine)').matches) f.focus(); else f.blur(); };
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
export const OBSOLETE_KEYS = ['vdoh-movement-sessions', 'vdoh-movement-debug'];
export const IGNORED_KEYS = ['vdoh-worries', 'vdoh-good', 'vdoh-plan', 'vdoh-contacts', 'vdoh-focus-run', 'vdoh-plants', 'vdoh-install-seen', 'vdoh-offline'];
export const RETIRED_IDS = ['contact', 'stopframe', 'temp', 'opposite', 'safe', 'good3', 'pleasant'];
try { OBSOLETE_KEYS.forEach(k => localStorage.removeItem(k)); } catch (e) {}
