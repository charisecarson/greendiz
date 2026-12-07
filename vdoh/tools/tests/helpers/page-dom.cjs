const fs = require('fs'), vm = require('vm'), assert = require('assert/strict'), path = require('path');
const { parseHTML } = require('linkedom');
const root = path.resolve(__dirname, '../../../site');
const stub = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : stub(), apply: () => stub(), construct: () => stub(), set: () => true });
function pageHarness(route, { storage = {}, session = {}, nav = 'navigate', scrollY = 0, blocked = false, audio = false, share = false, locks = null, vibrate = false, states = [null], code = {} } = {}) {
  const html = fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
  const { window } = parseHTML(html);
  const document = window.document;
  const raf = new Map(), timers = new Map(); let seq = 0, now = 0;
  const errors = [], scrolls = [], store = new Map(Object.entries(storage)), sstore = new Map(Object.entries(session)), shared = [], copied = [], wake = [], contexts = [];
  window.Element.prototype.getBoundingClientRect = () => ({ width: 390, height: 390, left: 0, top: 0, bottom: 390 });
  window.Element.prototype.animate = () => ({ cancel() {}, finished: Promise.resolve() });
  window.Element.prototype.focus = function () { document.activeElement = this; };
  window.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (_, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {} });
  const win = Object.create(window);
  win.scrollTo = o => { scrolls.push(o); };
  win.scrollY = scrollY;
  window.Element.prototype.scrollIntoView = function () { scrolls.push({ into: this.id }); };
  win.AudioContext = audio ? function () { contexts.push(this); return stub(); } : undefined;
  win.webkitAudioContext = undefined;
  const base = 'https://vdoh.test' + route;
  const loc = { origin: 'https://vdoh.test', pathname: route, hash: '', search: '', href: base };
  const navigate = url => { const u = new URL(url, loc.href); Object.assign(loc, { href: u.href, pathname: u.pathname, hash: u.hash, search: u.search }); };
  const stack = states.map(state => ({ url: loc.href, state })); let index = stack.length - 1;
  const history = {
    get state() { return stack[index].state; }, get length() { return stack.length; }, get index() { return index; },
    pushState(state, _, u) { navigate(u); stack.splice(++index); stack.push({ url: loc.href, state }); },
    replaceState(state, _, u) { navigate(u); stack[index] = { url: loc.href, state }; },
    go(n) { const next = index + n; if (next < 0 || next >= stack.length) return; index = next; navigate(stack[index].url); const e = new window.Event('popstate'); e.state = stack[index].state; window.dispatchEvent(e); },
    back() { this.go(-1); }
  };
  const guard = f => (...a) => { if (blocked) throw new Error('blocked'); return f(...a); };
  const navigator = { userActivation: { hasBeenActive: true }, clipboard: { async writeText(url) { copied.push(url); } },
    wakeLock: { async request() { wake.push('on'); return { addEventListener() {}, async release() { wake.push('off'); } }; } } };
  if (share) navigator.share = async data => { shared.push(data); };
  if (locks) navigator.locks = locks;
  if (vibrate) navigator.vibrate = typeof vibrate === 'function' ? vibrate : () => true;
  const context = { document, window: win, location: loc, history, navigator, fetch: () => Promise.reject(new Error('offline')),
    localStorage: { getItem: guard(k => store.has(k) ? store.get(k) : null), setItem: guard((k, v) => { store.set(k, String(v)); }), removeItem: guard(k => { store.delete(k); }) },
    sessionStorage: { getItem: guard(k => sstore.has(k) ? sstore.get(k) : null), setItem: guard((k, v) => { sstore.set(k, String(v)); }), removeItem: guard(k => { sstore.delete(k); }) },
    console: { log() {}, error: e => errors.push(String(e && e.stack || e)) }, URL, Map, Set, Date, Math, Promise, JSON, Event: window.Event,
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, scrollY: 0, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => '#000000' }), performance: { now: () => now, getEntriesByType: type => type === 'navigation' ? [{ type: nav }] : [] },
    addEventListener: window.addEventListener.bind(window), removeEventListener: window.removeEventListener.bind(window),
    IntersectionObserver: class { observe() {} disconnect() {} }, ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: f => { raf.set(++seq, f); return seq; }, cancelAnimationFrame: i => raf.delete(i),
    setTimeout: f => { timers.set(++seq, f); return seq; }, clearTimeout: i => timers.delete(i), queueMicrotask: f => Promise.resolve().then(f) };
  vm.createContext(context);
  const scripts = [...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src'));
  for (const src of scripts) {
    const file = src.replace(/\?.*/, '');
    try { vm.runInContext(Object.hasOwn(code, file) ? code[file] : fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: src }); }
    catch (e) { errors.push(String(e && e.stack || e)); }
  }
  const $ = sel => document.querySelector(sel), $$ = sel => [...document.querySelectorAll(sel)];
  const click = (sel, init = {}) => {
    const el = typeof sel === 'string' ? $(sel) : sel;
    assert(el, 'Missing ' + sel); assert(!el.disabled, 'Disabled ' + sel);
    const e = new window.Event('click', { bubbles: true, cancelable: true });
    Object.assign(e, { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }, init);
    el.dispatchEvent(e);
    return e;
  };
  const frame = () => { now += 50; const pending = [...raf]; raf.clear(); for (const [, f] of pending) f(now); };
  const timed = () => { const pending = [...timers]; timers.clear(); for (const [, f] of pending) f(); };
  const until = (sel, max = 8000) => { for (let i = 0; i < max && !$(sel); i++) frame(); return $(sel); };
  const settle = async () => { for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); };
  const storageEvent = () => { const e = new window.Event('storage'); e.key = null; window.dispatchEvent(e); };
  const pagehide = () => window.dispatchEvent(new window.Event('pagehide'));
  return { context, window, document, history, stack, store, sstore, scrolls, scripts, errors, shared, copied, wake, contexts, raf, timers, $, $$, click, frame, timed, until, settle, storageEvent, pagehide, get now() { return now; } };
}
module.exports = pageHarness;
