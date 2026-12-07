const fs = require('fs'), vm = require('vm'), assert = require('assert/strict'), path = require('path');
const { parseHTML } = require('linkedom');
const root = path.resolve(__dirname, '../../../site');
function mineHarness({ url = 'https://vdoh.test/moe/', storage = {}, session = {}, at, clock = false, file, persisted = false, state = null } = {}) {
  const start = new URL(url, 'https://vdoh.test/');
  const local = path.join(start.pathname.replace(/index\.html$/, ''), 'index.html');
  const page = file || (fs.existsSync(path.join(root, local)) ? local : 'moe/index.html');
  const { window } = parseHTML(fs.readFileSync(path.join(root, page), 'utf8'));
  const document = window.document;
  const raf = new Map(), timers = new Map(), micro = []; let seq = 0, now = 0; const T0 = Date.now();
  const errors = [], assigned = [], scrolls = [], store = new Map(Object.entries(storage)), sstore = new Map(Object.entries(session)), copied = [], shared = [];
  window.Element.prototype.getBoundingClientRect = () => ({ width: 390, height: 390, left: 0, top: 0, bottom: 390 });
  window.Element.prototype.animate = () => ({ cancel() {}, finished: Promise.resolve() });
  window.Element.prototype.scrollIntoView = function () { scrolls.push({ into: this.id }); };
  window.Element.prototype.focus = function () { document.activeElement = this; };
  const loc = { origin: 'https://vdoh.test', pathname: '/', hash: '', search: '', href: 'https://vdoh.test/' };
  const navigate = u => { const x = new URL(u, loc.href); Object.assign(loc, { href: x.href, pathname: x.pathname, hash: x.hash, search: x.search }); };
  navigate(start.href);
  loc.assign = u => assigned.push(new URL(u, loc.href).href.replace(loc.origin, ''));
  loc.replace = u => assigned.push(new URL(u, loc.href).href.replace(loc.origin, ''));
  loc.reload = () => assigned.push('reload');
  const stack = [{ url: loc.href, state }]; let index = 0;
  const pop = () => { navigate(stack[index].url); const e = new window.Event('popstate'); e.state = stack[index].state; window.dispatchEvent(e); flush(); };
  const history = {
    get state() { return stack[index].state; }, get length() { return stack.length; },
    replaceState(state, _, u) { navigate(u); stack[index] = { url: loc.href, state }; },
    pushState(state, _, u) { navigate(u); stack.splice(++index); stack.push({ url: loc.href, state }); },
    go(n) { const next = index + n; if (next < 0 || next >= stack.length) return; index = next; pop(); },
    back() { this.go(-1); }, forward() { this.go(1); }
  };
  const Clock = at ? class extends Date { constructor(...args) { super(...(args.length ? args : [at])); } static now() { return +new Date(at); } }
    : clock ? class extends Date { constructor(...args) { super(...(args.length ? args : [T0 + now])); } static now() { return T0 + now; } } : Date;
  const storageApi = map => ({ get length() { return map.size; }, key: i => [...map.keys()][i] ?? null, getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => { map.set(k, String(v)); }, removeItem: k => { map.delete(k); } });
  const context = { document, window, location: loc, history,
    navigator: { userActivation: { hasBeenActive: true }, userAgent: 'node', clipboard: { async writeText(t) { copied.push(t); } } },
    localStorage: storageApi(store), sessionStorage: storageApi(sstore),
    console: { log() {}, error: e => errors.push(String(e && e.stack || e)) }, URL, Blob, File, Map, Set, Date: Clock, Math, Promise, JSON, Event: window.Event,
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, scrollY: 0, scrollTo: o => { scrolls.push(o); }, matchMedia: () => ({ matches: false, addEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => '#000000' }), performance: { now: () => now, getEntriesByType: () => [] },
    addEventListener: window.addEventListener.bind(window), removeEventListener: window.removeEventListener.bind(window),
    IntersectionObserver: class { observe() {} disconnect() {} }, ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: f => { raf.set(++seq, f); return seq; }, cancelAnimationFrame: i => raf.delete(i), queueMicrotask: f => micro.push(f),
    setTimeout: f => { timers.set(++seq, f); return seq; }, clearTimeout: i => timers.delete(i), setInterval: f => { timers.set(++seq, f); return seq; }, clearInterval: i => timers.delete(i) };
  context.window = new Proxy(window, { get: (t, k) => k in context && k !== 'document' ? context[k] : Reflect.get(t, k), set: (t, k, v) => { if (k in context) context[k] = v; else t[k] = v; return true; } });
  vm.createContext(context);
  const scripts = [...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src').replace(/\?.*/, ''));
  for (const src of scripts) {
    try { vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), context, { filename: src }); }
    catch (e) { errors.push(String(e && e.stack || e)); }
  }
  if (persisted) { const e = new window.Event('pageshow'); e.persisted = true; window.dispatchEvent(e); }
  const flush = () => { while (micro.length) micro.shift()(); };
  flush();
  const $ = sel => document.querySelector(sel), $$ = sel => [...document.querySelectorAll(sel)];
  const click = sel => { const e = typeof sel === 'string' ? $(sel) : sel; assert(e, 'Missing ' + sel); assert(!e.disabled, 'Disabled ' + sel); e.click(); flush(); };
  const input = (sel, text) => { const e = typeof sel === 'string' ? $(sel) : sel; assert(e, sel); e.value = text; e.dispatchEvent(new window.Event('input', { bubbles: true })); flush(); };
  const jump = ms => { now += ms; };
  const frame = () => { now += 50; const pending = [...raf]; raf.clear(); for (const [, f] of pending) f(now); flush(); };
  const timed = () => { const pending = [...timers]; timers.clear(); for (const [, f] of pending) f(); flush(); };
  const settle = async () => { for (let i = 0; i < 5; i++) { await new Promise(r => setImmediate(r)); flush(); } };
  const answer = async ok => { for (let i = 0; i < 20 && !$('.confirm'); i++) await new Promise(r => setImmediate(r)); click(ok ? '.confirm [data-confirm-ok]' : '.confirm [data-confirm-no]'); await settle(); };
  const pagehide = () => { window.dispatchEvent(new window.Event('pagehide')); flush(); };
  const reload = (options = {}) => { pagehide(); return mineHarness({ url: loc.href, storage: Object.fromEntries(store), session: Object.fromEntries(sstore), at, clock, ...options }); };
  return { context, window, document, navigate, history, stack, store, sstore, assigned, scrolls, scripts, errors, copied, shared, raf, timers, $, $$, flush, click, input, frame, jump, timed, settle, answer, pagehide, reload };
}
module.exports = mineHarness;
