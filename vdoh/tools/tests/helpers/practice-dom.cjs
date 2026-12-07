const fs = require('fs'), vm = require('vm'), assert = require('assert/strict'), path = require('path');
const { parseHTML } = require('linkedom');
const root = path.resolve(__dirname, '../../../site');
const data = vm.createContext({});
vm.runInContext(`${require('./data-source.cjs')()}\nthis.api = { PRACTICES, byId, TESTS };`, data);
const { PRACTICES, byId, TESTS } = data.api;
const slugOf = id => { const p = byId[id]; assert(p, 'Unknown practice ' + id); return p.slug; };

function harness({ storage = {}, session: sessionInit = {}, realHistory = true, at, drafts = true, clock = false, nav = 'navigate' } = {}) {
  const store = new Map(Object.entries(storage)), session = new Map(Object.entries(sessionInit)), errors = [], assigned = [];
  let cur = null, now = 0;
  const kitOverrides = {}, navigatorOverrides = {}, localOverrides = {}, pending = {};
  const T0 = Date.now();

  function load(route, loadOptions = {}) {
    const html = fs.readFileSync(path.join(root, route, 'index.html'), 'utf8');
    const { window } = parseHTML(html);
    const raf = new Map(), timers = new Map(), micro = []; let seq = 0;
    window.Element.prototype.getBoundingClientRect = () => ({ width: 390, height: 390, left: 0, top: 0, bottom: 390 });
    window.Element.prototype.animate = () => ({ cancel() {}, finished: Promise.resolve() });
    window.Element.prototype.scrollIntoView = () => {};
    window.Element.prototype.focus = function () { window.document.activeElement = this; };
    window.HTMLTextAreaElement.prototype.setSelectionRange = function () {};
    window.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (_, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {} });
    window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,AA==';
    const loc = { origin: 'https://vdoh.test', pathname: route, hash: '', search: '', href: 'https://vdoh.test' + route };
    const navigate = url => { const u = new URL(url, loc.href); Object.assign(loc, { href: u.href, pathname: u.pathname, hash: u.hash, search: u.search }); };
    loc.assign = u => assigned.push(new URL(u, loc.href).href.replace(loc.origin, ''));
    loc.replace = loc.assign;
    const stack = [{ url: loc.href, state: null }]; let stackIndex = 0;
    const pop = () => { navigate(stack[stackIndex].url); const e = new window.Event('popstate'); e.state = stack[stackIndex].state; window.dispatchEvent(e); };
    const history = { get state() { return stack[stackIndex].state; }, get length() { return stack.length; },
      replaceState(state, _, u) { navigate(u); stack[stackIndex] = { url: loc.href, state }; },
      pushState(state, _, u) { navigate(u); stack.splice(++stackIndex); stack.push({ url: loc.href, state }); },
      go(n) { if (!realHistory) return; const next = stackIndex + n; if (next < 0 || next >= stack.length) return; stackIndex = next; pop(); },
      back() { this.go(-1); }, forward() { this.go(1); } };
    window.scrollTo = () => {};
    const context = { SHOW_DRAFTS: drafts, document: window.document, window, location: loc, history,
      navigator: { userActivation: { hasBeenActive: false } },
      localStorage: { get length() { return store.size; }, key: i => [...store.keys()][i], getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
      sessionStorage: { getItem: k => session.has(k) ? session.get(k) : null, setItem: (k, v) => session.set(k, String(v)), removeItem: k => session.delete(k) },
      console: { log() {}, error: e => errors.push(String(e && e.stack || e)) }, Image: class { set src(v) {} }, URL, Blob, Map, Set, Math, Promise, JSON, Event: window.Event,
      Date: at ? class extends Date { constructor(...args) { super(...(args.length ? args : [at])); } static now() { return +new Date(at); } } : clock ? class extends Date { constructor(...args) { super(...(args.length ? args : [T0 + now])); } static now() { return T0 + now; } } : Date,
      innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, scrollY: 0, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
      getComputedStyle: () => ({ getPropertyValue: () => '#000000' }), performance: { now: () => now, getEntriesByType: type => type === 'navigation' ? [{ type: nav }] : [] },
      addEventListener: window.addEventListener.bind(window), removeEventListener: window.removeEventListener.bind(window),
      IntersectionObserver: class { observe() {} disconnect() {} }, ResizeObserver: class { observe() {} disconnect() {} },
      requestAnimationFrame: f => { raf.set(++seq, f); return seq; }, cancelAnimationFrame: i => raf.delete(i), queueMicrotask: f => micro.push(f),
      setTimeout: f => { timers.set(++seq, f); return seq; }, clearTimeout: i => timers.delete(i), setInterval: f => { timers.set(++seq, f); return seq; }, clearInterval: i => timers.delete(i) };
    vm.createContext(context);
    const flush = () => { while (micro.length) micro.shift()(); };
    Object.assign(context.localStorage, localOverrides);
    for (const src of [...window.document.querySelectorAll('script[src]')].map(s => s.getAttribute('src').replace(/\?.*/, ''))) {
      let code = fs.readFileSync(path.join(root, src), 'utf8');
      code = code.replace('  var AudioKit = (() => {', '  globalThis.AudioKit = (() => {');
      try { vm.runInContext(code, context, { filename: src }); } catch (e) { errors.push(String(e && e.stack || e)); }
    }
    const $ = sel => window.document.querySelector(sel), $$ = sel => [...window.document.querySelectorAll(sel)];
    const click = sel => { if ((sel === '#sheetBody [data-go]' || sel === '[data-go]') && $('#sheet').hidden && $('[data-launch]')) sel = '[data-launch]'; const e = typeof sel === 'string' ? $(sel) : sel; assert(e, 'Missing ' + sel); assert(!e.disabled, 'Disabled ' + sel); e.click(); flush(); };
    const input = (sel, text) => { const e = typeof sel === 'string' ? $(sel) : sel; assert(e, sel); e.value = text; e.dispatchEvent(new window.Event('input', { bubbles: true })); flush(); };
    const frame = () => { now += 50; const pending = [...raf]; raf.clear(); for (const [, f] of pending) f(now); flush(); };
    const timed = () => { const pending = [...timers]; timers.clear(); for (const [, f] of pending) f(); flush(); };
    const settle = async () => { for (let i = 0; i < 5; i++) { await new Promise(r => setImmediate(r)); flush(); } };
    const answer = async ok => { for (let i = 0; i < 20 && !$('.confirm'); i++) await new Promise(r => setImmediate(r)); click(ok ? '.confirm [data-confirm-ok]' : '.confirm [data-confirm-no]'); await settle(); };
    Object.assign(context.AudioKit || {}, kitOverrides);
    if (pending.AudioKit && pending.AudioKit !== kitProxy) context.AudioKit = pending.AudioKit;
    for (const [k, v] of Object.entries(pending)) if (!['AudioKit', 'navigator', 'localStorage', 'appTest'].includes(k)) context[k] = v;
    Object.assign(context.navigator, navigatorOverrides);
    cur = { context, window, document: window.document, navigate, history, stack, flush, click, input, frame, timed, settle, answer, raf, timers, loc };
    context.appTest = { practices: PRACTICES, previousPracticeStep: () => { cur.click(cur.document.querySelector('[data-practice-back]') ? '[data-practice-back]' : '#sheetBack'); } };
    flush();
    return cur;
  }

  function openPractice(id, o = {}) {
    const page = load('/praktiki/' + slugOf(id) + '/');
    page.context.appTest.openPractice = openPractice;
    if (o.mode) page.click(`[data-mode="${o.mode}"]`);
    if (o.start) {
      page.click('[data-launch]');
      if (!o.rating && page.document.querySelector('#sheetBody [data-begin]')) { page.document.querySelector('#sheetBody [data-skip]')?.click(); page.flush(); }
    }
  }
  function openTest(key, o = {}) {
    const page = load('/testy/' + TESTS[key].slug + '/');
    page.context.appTest.openTest = openTest;
    if (o.start !== false) page.click('[data-launch]');
  }
  const startPractice = id => { openPractice(id, { start: true }); if (cur.document.querySelector('#sheetBody .charge-settings')) cur.click('#sheetBody [data-go]'); };
  const scale = v => { cur.input('#sheetBody .sl-in', String(v)); cur.click('#sheetBody [data-next]'); cur.timed(); };
  const jump = ms => { now += ms; };
  const must = () => { assert(cur, 'Open a practice first'); return cur; };
  const kitProxy = new Proxy(kitOverrides, { set(t, k, v) { t[k] = v; return true; } });
  const preTarget = { appTest: { openPractice, openTest, practices: PRACTICES }, AudioKit: kitProxy, localStorage: new Proxy(localOverrides, { set(t, k, v) { t[k] = v; return true; } }), navigator: new Proxy(navigatorOverrides, { set(t, k, v) { t[k] = v; return true; } }) };
  const pre = new Proxy(preTarget, { set(t, k, v) { pending[k] = v; t[k] = v; return true; } });
  const h = {
    store, errors, assigned, startPractice, scale, jump, load,
    get context() { return cur ? cur.context : pre; },
    get document() { return must().document; }, get history() { return must().history; }, get stack() { return must().stack; },
    get navigate() { return must().navigate; }, get raf() { return must().raf; }, get timers() { return must().timers; },
    flush: () => must().flush(), click: s => must().click(s), input: (s, t) => must().input(s, t), frame: () => must().frame(), timed: () => must().timed(), settle: () => must().settle(), answer: ok => must().answer(ok),
    get page() { return must(); }
  };
  return h;
}

module.exports = harness;
