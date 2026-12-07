(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const tapFocus = f => { if (matchMedia('(pointer: fine)').matches) f.focus(); else f.blur(); };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const OBSOLETE_KEYS = ['vdoh-movement-sessions', 'vdoh-movement-debug'];
  const IGNORED_KEYS = ['vdoh-worries', 'vdoh-good', 'vdoh-plan', 'vdoh-contacts', 'vdoh-focus-run', 'vdoh-plants', 'vdoh-install-seen', 'vdoh-offline'];
  const RETIRED_IDS = ['contact', 'stopframe', 'temp', 'opposite', 'safe', 'good3', 'pleasant'];
  try { OBSOLETE_KEYS.forEach(k => localStorage.removeItem(k)); } catch (e) {}

  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const DRAW_NAMES = ['Тревога', 'Усталость', 'Злость', 'Грусть', 'Пустота', 'Напряжение', 'Спокойствие', 'Радость'];
  const BASIC_NEEDS = [
    { k: 'water', n: 'Вода', q: 'Сколько воды сегодня?', a: ['Пью в течение дня', 'Пара глотков', 'Только кофе или энергетики'] },
    { k: 'food', n: 'Еда', q: 'Когда была нормальная еда, не перекус?', a: ['Меньше 4 часов назад', '4–8 часов назад', 'Больше 8 часов или не помню'] }
  ];
  const arrs = (o, ...ks) => { ks.forEach(k => { o[k] = Array.isArray(o[k]) ? o[k].filter(x => x !== null && x !== undefined) : []; }); return o; };
  const SHAPE = {
    'vdoh-plan-hard': o => arrs(o, 'signs', 'self', 'people', 'pros', 'safe'),
    'vdoh-support': o => arrs(o, 'people', 'places', 'acts', 'things'),
    'vdoh-timeout': o => arrs(o, 'signs', 'cool'),
    'vdoh-values': l => l.filter(isObj).map(x => { ['r', 'vals'].forEach(k => { if (x[k] !== undefined && !Array.isArray(x[k])) delete x[k]; }); return x; }),
    'vdoh-voice': l => l.filter(x => typeof x === 'string'),
    'vdoh-ifthen': l => l.filter(x => typeof x === 'string'),
    'vdoh-decisions': l => l.filter(x => typeof x === 'string'),
    'vdoh-fav': l => l.filter(x => typeof x === 'string'),
    'vdoh-hidden': l => l.filter(x => typeof x === 'string')
  };
  const jget = (k, d) => {
    let v;
    try { v = JSON.parse(store.get(k)); } catch (e) { return d; }
    if (v === null || v === undefined) return d;
    if (Array.isArray(d)) v = Array.isArray(v) ? v.filter(x => x !== null && x !== undefined) : null;
    else if (typeof d === 'number') v = Number.isFinite(+v) && typeof v !== 'object' ? +v : null;
    else if (d === null || typeof d === 'object') v = isObj(v) ? v : null;
    else if (typeof v !== typeof d) v = null;
    if (v === null) return d;
    try { return SHAPE[k] ? SHAPE[k](v) : v; } catch (e) { return d; }
  };
  const jraw = (k, d) => { try { const value = JSON.parse(store.get(k)); return value ?? d; } catch (error) { return d; } };
  const rawList = k => { const value = jraw(k, []); return Array.isArray(value) ? value : []; };
  const allowReplace = new Set();
  const SAVE_LIMITS = { 'vdoh-voice': 20, 'vdoh-ifthen': 20, 'vdoh-decisions': 20, 'vdoh-letters': 30, 'vdoh-grief': 30, 'vdoh-bodymaps': 12, 'vdoh-values': 12, 'vdoh-dumps': 20, 'vdoh-orders': 20, 'vdoh-thoughts': 20 };
  const jset = (k, v) => {
    const limit = SAVE_LIMITS[k];
    if (limit && Array.isArray(v)) {
      const old = jget(k, []);
      if (old.length >= limit && v.length > old.length) {
        if (!allowReplace.has(k)) return false;
        const oldest = old.reduce((a, x, i) => isObj(x) && (+x.t || 0) < (+old[a]?.t || 0) ? i : a, isObj(old[0]) ? 0 : old.length - 1);
        const target = JSON.stringify(old[oldest]);
        const index = v.findIndex(x => JSON.stringify(x) === target);
        if (index >= 0) v = v.filter((_, i) => i !== index);
      }
    }
    if (Array.isArray(v) && ['vdoh-future','vdoh-dumps','vdoh-orders','vdoh-thoughts','vdoh-letters','vdoh-grief','vdoh-bodymaps','vdoh-values','vdoh-deferred'].includes(k)) {
      const old = jget(k, []);
      const identity = x => JSON.stringify(isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k])=>k!=='seen')) : x);
      const identities = new Set(old.map(identity));
      v = v.map(x => isObj(x) && !x.id && !identities.has(identity(x)) ? { ...x, id: `m${Date.now()}-${Math.random().toString(36).slice(2,9)}`, v: 1, source: k, updated: Date.now() } : x);
    }
    return mineSave(k, v);
  };
  function mineSave(k, v) {
    const raw = JSON.stringify(v);
    try { localStorage.setItem(k, raw); if (localStorage.getItem(k) !== raw) throw Error(); return true; }
    catch (e) { toast('Не удалось сохранить. Текущий ввод оставлен — освободи место на устройстве и попробуй ещё раз.'); return false; }
  }
  const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  const BROKEN = '<p class="sh-note">Эту запись не получилось прочитать — возможно, файл был повреждён. Её можно стереть в «Моём» или загрузить файл заново.</p>';
  const MINE_BLOCKS = [
    { key: 'plan_', pid: 'plan', t: 'Мой план на трудные дни', n: () => (jget('vdoh-plan-hard', null) ? 1 : 0) },
    { key: 'future_', pid: 'future', t: 'Письма в будущее', n: () => jget('vdoh-future', []).length },
    { key: 'voice', pid: 'voice', t: 'Фразы поддержки', n: () => jget('vdoh-voice', []).length },
    { key: 'ifthen_', pid: 'ifthen', t: 'Планы «если — то»', n: () => jget('vdoh-ifthen', []).length },
    { key: 'decision_', pid: 'problem', t: 'Решения проблем', n: () => jget('vdoh-decisions', []).length },
    { key: 'letter', pid: 'letter', t: 'Письма', n: () => jget('vdoh-letters', []).length },
    { key: 'grief_', pid: 'grief', t: 'Письма о потере', n: () => jget('vdoh-grief', []).length },
    { key: 'bodymap', pid: 'scan', t: 'Карты тела', n: () => jget('vdoh-bodymaps', []).length },
    { key: 'values', pid: 'values', t: 'Компас ценностей', n: () => jget('vdoh-values', []).filter(x => x.step).length },
    { key: 'dump_', pid: 'dump', t: 'Выгрузки мыслей', n: () => jget('vdoh-dumps', []).length },
    { key: 'order_', pid: 'order', t: 'Списки дел', n: () => jget('vdoh-orders', []).length },
    { key: 'thoughts', pid: 'thought', t: 'Разборы мыслей', n: () => jget('vdoh-thoughts', []).length },
    { key: 'support_', pid: 'support', t: 'Карта опоры', n: () => (jget('vdoh-support', null) ? 1 : 0) },
    { key: 'timeout_', pid: 'timeout', t: 'План тайм-аута', n: () => (jget('vdoh-timeout', null) ? 1 : 0) },
    { key: 'draw_', pid: 'draw', t: 'Рисунки', n: () => jget('vdoh-drawings', []).length },
    { key: 'wave', pid: 'wave', t: 'Отложенные покупки и фонд', n: () => jget('vdoh-deferred', []).length + (jget('vdoh-fund', 0) ? 1 : 0) },
    { key: 'evening_', pid: 'evening', t: 'Закрытые дни', n: () => jget('vdoh-evenings', []).length }
  ];
  const mineKey = { future_: 'vdoh-future', plan_: 'vdoh-plan-hard', dump_: 'vdoh-dumps', order_: 'vdoh-orders', draw_: 'vdoh-drawings', thoughts: 'vdoh-thoughts', support_: 'vdoh-support', timeout_: 'vdoh-timeout', voice: 'vdoh-voice', ifthen_: 'vdoh-ifthen', decision_: 'vdoh-decisions', letter: 'vdoh-letters', grief_: 'vdoh-grief', bodymap: 'vdoh-bodymaps', values: 'vdoh-values', wave: 'vdoh-deferred', evening_: 'vdoh-evenings' };

  const clamp01 = x => Math.min(1, Math.max(0, x));
  const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, f) => { const a = n % 10, b = n % 100; return f[(b > 10 && b < 20) ? 2 : a === 1 ? 0 : (a >= 2 && a <= 4) ? 1 : 2]; };
  const minutesText = n => `${n} ${plural(n, ['минута', 'минуты', 'минут'])}`;
  const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const fmtDate = t => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg, action) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('has-action', !!action);
    if (action) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'toast-btn'; b.textContent = action.label;
      b.addEventListener('click', () => { clearTimeout(toastTimer); toastEl.classList.remove('show'); action.run(); });
      toastEl.appendChild(b);
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), action ? 6000 : 4200);
  }

  const layers = [];
  let skipPops = 0;
  const afterPop = [];
  let entry = 0;
  function pushLayer(name, close, url) {
    layers.push({ name, close });
    try { history.pushState({ vdoh: name, vdohEntry: ++entry }, '', url || location.href); } catch (e) {}
  }
  function dropLayer(name, then) {
    const i = layers.map(l => l.name).lastIndexOf(name);
    if (i < 0) { if (then) then(); return; }
    layers.splice(i, 1);
    skipPops++;
    if (then) afterPop.push(then);
    history.back();
  }
  addEventListener('popstate', () => {
    if (skipPops) {
      skipPops--;
      if (!skipPops) afterPop.splice(0).forEach(f => f());
      return;
    }
    const top = layers.pop();
    if (top) top.close();
  });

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
  const moodTheme = { colors: null };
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

  const header = $('.top');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menu = $('#menu'), burger = $('#burger');
  menu.inert = true;
  function setMenu(open, fromHistory) {
    if (open === menu.classList.contains('open')) return;
    if (open) pushLayer('menu', () => setMenu(false, true));
    else if (!fromHistory) dropLayer('menu');
    menu.classList.toggle('open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    root.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  function closeMenuThen(fn) {
    if (!menu.classList.contains('open')) { fn(); return; }
    menu.classList.remove('open'); menu.inert = true;
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open'); root.classList.remove('lock');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Открыть меню');
    dropLayer('menu', fn);
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a[href^="#"]', menu).forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    const go = () => id === 'tests' ? goTests() : scrollToId(id);
    closeMenuThen(go);
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

  const openHelpMore = () => { const d = document.getElementById('helpMore'); if (d) d.open = true; };
  function scrollToId(id, focusSel) {
    if (id === 'help') openHelpMore();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const f = focusSel ? $(focusSel) : null;
    if (f) { if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); setTimeout(() => f.focus({ preventScroll: true }), 600); }
  }
  $$('main a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault(); scrollToId(id);
  }));

  const pop = $('#pop'), popScrim = $('#popScrim');
  const popLayer = { push() {}, drop(then) { if (then) then(); } };
  let popOnClose = null, popHideTimer = null;
  const CLOSE_ICO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function openPop(title, html, bind, onClose, full = false) {
    clearTimeout(popHideTimer);
    const was = !pop.hidden && pop.classList.contains('open');
    pop.innerHTML = `<div class="pop-grip" aria-hidden="true"></div><div class="pop-head"><h2 id="popTitle">${esc(title)}</h2>
      <button class="icon-btn sm" type="button" data-pop-close aria-label="Закрыть">${CLOSE_ICO}</button></div>${html}`;
    popOnClose = onClose || null;
    pop.classList.toggle('full', !!full);
    pop.classList.remove('picker');
    if (!was) {
      popLayer.push(() => closePop(true));
      pop.hidden = false; popScrim.hidden = false;
      root.classList.add('lock');
      requestAnimationFrame(() => requestAnimationFrame(() => { pop.classList.add('open'); popScrim.classList.add('open'); }));
    }
    $('[data-pop-close]', pop).addEventListener('click', () => closePop());
    if (bind) bind(pop);
    setTimeout(() => { const f = $('[data-pop-close]', pop); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function swipeDownClose(el) {
    el.style.transition = ''; el.style.transform = '';
    if (el._swipeBound) return;
    el._swipeBound = true;
    const opt = {};
    let y0 = 0, dy = 0, drag = false, t0 = 0;
    el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; drag = false; t0 = Date.now(); }, { ...opt, passive: true });
    el.addEventListener('touchmove', e => {
      const d = e.touches[0].clientY - y0;
      if (!drag && !(d > 0 && el.scrollTop <= 0)) return;
      drag = true; dy = Math.max(0, d);
      e.preventDefault();
      el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`;
    }, { ...opt, passive: false });
    const end = () => {
      if (!drag) return;
      drag = false;
      const fast = dy / Math.max(1, Date.now() - t0) > 0.5;
      if (dy > 90 || (fast && dy > 30)) {
        el.style.transition = 'transform .25s ease-out'; el.style.transform = 'translateY(105%)';
        closePop();
        setTimeout(() => { if (!el.classList.contains('open')) { el.style.transition = ''; el.style.transform = ''; } }, 520);
      } else { el.style.transition = 'transform .25s ease-out'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 260); }
    };
    el.addEventListener('touchend', end, opt);
    el.addEventListener('touchcancel', end, opt);
  }
  function closePop(fromHistory, then) {
    if (pop.hidden) { if (then) then(); return; }
    if (fromHistory !== true) popLayer.drop(then);
    pop.classList.remove('open'); popScrim.classList.remove('open');
    if (!document.body.classList.contains('menu-open')) root.classList.remove('lock');
    const f = popOnClose; popOnClose = null; if (f) f();
    popHideTimer = setTimeout(() => { pop.hidden = true; popScrim.hidden = true; pop.innerHTML = ''; }, 460);
    if (fromHistory === true && then) then();
  }
  popScrim.addEventListener('click', () => closePop());

  let confirmOpen = null;
  function askConfirm(text, ok, safe = false) {
    if (confirmOpen) return Promise.resolve(false);
    return new Promise(resolve => {
      const focus = document.activeElement, box = document.createElement('div');
      box.className = 'confirm';
      box.innerHTML = `<section role="alertdialog" aria-modal="true" aria-labelledby="confirmText"><p id="confirmText"${text.length > 60 ? ' class="long"' : ''}>${esc(text)}</p><button class="btn ${safe ? 'btn-primary' : 'btn-ink'} btn-wide" type="button" data-confirm-ok>${esc(ok)}</button><button class="btn btn-ghost btn-wide" type="button" data-confirm-no>Отмена</button></section>`;
      const surfaces = [...document.body.children].filter(x => x.tagName !== 'SCRIPT'), before = surfaces.map(x => x.inert);
      document.body.appendChild(box); surfaces.forEach(x => x.inert = true);
      const close = yes => {
        box.remove(); surfaces.forEach((x, i) => x.inert = before[i]); confirmOpen = null;
        document.removeEventListener('keydown', key, true); removeEventListener('popstate', back);
        if (focus && focus.isConnected !== false) focus.focus?.({ preventScroll: true });
        resolve(yes);
      };
      const back = () => close(false);
      const key = e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(false); }
        else if (e.key === 'Tab') { const b = $$('button', box); e.preventDefault(); (document.activeElement === b[0] ? b[1] : b[0]).focus(); }
      };
      document.addEventListener('keydown', key, true); addEventListener('popstate', back);
      confirmOpen = box;
      $('[data-confirm-ok]', box).addEventListener('click', () => close(true));
      $('[data-confirm-no]', box).addEventListener('click', () => close(false));
      $('[data-confirm-no]', box).focus();
    });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden && pop.classList.contains('open')) { e.stopPropagation(); closePop(); } }, true);

  popLayer.push = close => pushLayer('pop', close);
  popLayer.drop = then => dropLayer('pop', then);

  const Settings = {
    viz: BREATH_VIEW_KEYS.includes(store.get('vdoh-viz')) ? store.get('vdoh-viz') : 'circle',
    snd: ['birds', 'relax', 'rain', 'forest', 'breath'].includes(store.get('vdoh-snd')) ? store.get('vdoh-snd') : 'birds',
    char: store.get('vdoh-char') === 'girl' ? 'girl' : 'cat',
    vib: store.get('vdoh-vib') !== '0',
    set(k, v) { this[k] = v; store.set('vdoh-' + k, typeof v === 'boolean' ? (v ? '1' : '0') : v); Players.forEach(p => p.sync()); }
  };
  const canVibrate = 'vibrate' in navigator;
  const vib = ms => { if (Settings.vib && canVibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(ms); } catch (e) {} };
  const Wake = {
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

  const Snd = {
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

  function setLabel(el, txt) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    el.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
  }

  const DEBUG = /[?&]debug\b/.test(location.search);
  let lastErr = 0;
  function reportError(e) { if (!DEBUG || Date.now() - lastErr < 3000) return; lastErr = Date.now(); toast('Ошибка: ' + (e && e.message ? e.message : e)); }
  addEventListener('error', e => reportError(e.error || e.message));
  addEventListener('unhandledrejection', e => reportError(e.reason));
  function loop(fn) {
    let stopped = false, last = performance.now();
    const f = now => {
      if (stopped) return;
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000));
      last = Math.max(last, now);
      try { fn(dt, now / 1000); } catch (e) { console.error(e); reportError(e); }
      if (!stopped) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    return () => { stopped = true; };
  }

  function phaseAt(seq, total, tau) {
    tau = ((tau % total) + total) % total;
    let acc = 0;
    for (let i = 0; i < seq.length; i++) {
      const [ph, d, target] = seq[i];
      if (tau < acc + d || i === seq.length - 1) {
        const startLevel = seq[(i - 1 + seq.length) % seq.length][2];
        const k = d <= 0 ? 1 : clamp01((tau - acc) / d);
        return { idx: i, ph, level: startLevel + (target - startLevel) * ease(k), remain: Math.max(0, d - (tau - acc)) };
      }
      acc += d;
    }
    return { idx: 0, ph: seq[0][0], level: 0, remain: seq[0][1] };
  }

  const OPT_ICON = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    rain: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6M8 14v6M12 16v6"/>',
    fog: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7M17 21H9"/>',
    storm: '<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>',
    sunset: '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    wind: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
    hail: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v2"/><path d="M8 14v2"/><path d="M16 20h.01"/><path d="M8 20h.01"/><path d="M12 16v2"/><path d="M12 22h.01"/>',
    anvil: '<path d="M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4"/><path d="M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z"/><path d="M9 12v5"/><path d="M15 12v5"/><path d="M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1"/>',
    heat: '<path d="M12 9a4 4 0 0 0-2 7.5"/><path d="M12 3v2"/><path d="m6.6 18.4-1.4 1.4"/><path d="M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/><path d="M4 13H2"/><path d="M6.34 7.34 4.93 5.93"/>',
    tornado: '<path d="M21 4H3"/><path d="M18 8H6"/><path d="M19 12H9"/><path d="M16 16h-6"/><path d="M11 20H9"/>',
    calm: '<path d="M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z"/><path d="M21 14 10 2 3 14h18Z"/><path d="M10 2v16"/>'
  };
  const ICON = {
    pause: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5.8v12.4l10.2-6.2z" fill="currentColor"/></svg>',
    prev: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    sound: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="ico-mute"><path d="M4.6 10v4h3l4.2 3.6V6.4L7.6 10z"/><path d="M15.6 10l4 4M19.6 10l-4 4"/></g><g class="ico-sound"><path d="M4.6 10v4h3l4.2 3.6V6.4L7.6 10z"/><path d="M15.2 9.8a3.2 3.2 0 0 1 0 4.4M17.8 7.6a6.4 6.4 0 0 1 0 8.8"/></g></svg>',
    sliders: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 8.5h8.6M17.4 8.5H20M4 15.5h2.6M11.4 15.5H20"/><circle cx="15" cy="8.5" r="2.4"/><circle cx="9" cy="15.5" r="2.4"/></svg>',
    share: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    upload: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    edit: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  const HEART = '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-7.6-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.6 2.5c0 5.6-7.6 10.2-7.6 10.2z"/></svg>';

  const CHARACTER = `
    <g class="bp-ch" fill="none" stroke="currentColor" stroke-width="2">
      <g transform="translate(-12 -30) scale(1.1)">
        <path class="f" d="M112 132v30h16v-30"/>
        <g class="ch-body">
          <path class="f" d="M34 250c0-44 14-74 44-86 12-5 26-7 42-7s30 2 42 7c30 12 44 42 44 86"/>
          <path d="M100 158c3 9 11 14 20 14s17-5 20-14"/>
          <path d="M58 186c7 3 12 9 14 18M52 202c7 3 12 9 14 18M64 174c6 3 10 8 12 15M182 186c-7 3-12 9-14 18M188 202c-7 3-12 9-14 18M176 174c-6 3-10 8-12 15" stroke-width="1.5"/>
          <path class="f" d="M66 176c-4 20 0 38 14 46 10 6 24 6 36 2"/>
          <path d="M78 228c10 4 24 4 38-2M112 222l4 6M106 224l4 6"/>
        </g>
        <g class="ch-head">
          <path class="k" d="M141 100c11 5 16 17 14 30-1 9-5 17-10 22 2-9 2-17-1-24-2-6-5-10-7-15z"/>
          <ellipse class="tie" cx="142" cy="103" rx="4" ry="5.5" transform="rotate(-25 142 103)"/>
          <path class="f" d="M96 104c0-20 10-33 24-33s24 13 24 33c0 23-11 40-24 40s-24-17-24-40z"/>
          <path class="f" d="M96 110c-6-2-9 3-7 8s6 7 9 5M144 110c6-2 9 3 7 8s-6 7-9 5"/>
          <path class="k" d="M92 118c-9-32 4-56 31-56 27 0 37 24 31 54-1-9-4-15-8-19-3 7-9 10-15 10 3-4 4-8 3-13-7 8-20 12-32 11-3 4-6 8-7 13z"/>
          <path d="M107 112q5 4 10 0M123 112q5 4 10 0" stroke-width="1.8"/>
          <path d="M120 116c-2 6-3 9 0 11" stroke-width="1.6"/>
          <path d="M114 132q6 4 12 0" stroke-width="1.8"/>
          <circle class="b" cx="105" cy="124" r="4.5" stroke="none"/><circle class="b" cx="135" cy="124" r="4.5" stroke="none"/>
        </g>
        <g class="ch-hand">
          <path class="f" d="M114 220c4-8 14-12 26-11 8 1 16 4 20 8 3 3 2 7-2 7l-10-1c4 2 5 5 2 7-10 3-24 2-32-1-4-2-5-6-4-9z"/>
          <path d="M138 212c6 1 12 3 16 6M136 218c6 1 11 2 14 4" stroke-width="1.4"/>
        </g>
      </g>
    </g>`;
  const CHARACTER_CAT = `
<g class="bp-ch bp-cat" fill="none" stroke="currentColor" stroke-width="2">
<g class="ch-body">
<path class="k" stroke="none" d="M22 210L34 182C48 166 68 156 90 150L96 126H144L150 150C172 156 192 166 206 182L218 210V242H22Z"/>
<path class="f" stroke="none" d="M94 126H146C148 150 142 196 137 226L136 242H104L103 226C98 196 92 150 94 126Z"/>
</g>
<g class="ch-head">
<path d="M91 145C98 163 142 163 149 145C142 156 98 156 91 145Z" fill="#E6DECF" stroke="none"/>
<g transform="translate(120 85.5) scale(1.45) translate(-120 -105)">
<g transform="translate(120 108) scale(.97) translate(-120 -105)">
<g transform="translate(120 0) scale(1.28 1) translate(-120 0)">
<path d="M90 100L87 71l24 13z" fill="currentColor"/>
<path d="M150 100l3-29-24 13z" fill="currentColor"/>
<path d="M93.500 90l-1.500-8 7.500 5zM146.500 90l1.500-8-7.500 5z" fill="#E3A9A2" stroke="none" opacity=".55"/>
<path d="M87 112c0-22 14-34 33-34s33 12 33 34c0 19-11.500 34.500-33 34.500S87 131 87 112z" fill="currentColor" stroke="none"/>
<path d="M119 93.500H121C121.500 108 122 116 127 121C132 125 141 125 147 121.500C150 119 152 116 153.200 113C153.400 130 143 148.500 120 148.500C97 148.500 86.600 130 86.800 113C88 116 90 119 93 121.500C99 125 108 125 113 121C118 116 118.500 108 119 93.500z" fill="var(--card)" stroke="none"/>
</g>
        <g class="cat-eyes"><ellipse cx="102" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>
<ellipse cx="138" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>
        <ellipse cx="102.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>
<ellipse cx="137.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>
        <path d="M94.600 108.400C94.600 100 109.400 100 109.400 108.400Q102 106.400 94.600 108.400zM130.600 108.400C130.600 100 145.400 100 145.400 108.400Q138 106.400 130.600 108.400z" fill="currentColor" stroke="none"/>
        <circle cx="100.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/>
<circle cx="136.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/></g>
        <path class="cat-shut" d="M96 110.500q6 5 12 0M132 110.500q6 5 12 0" stroke="#E6DECF" stroke-width="1.600"/>
        <path d="M115.500 125h9l-4.500 5z" fill="currentColor" stroke-width="1.400"/>
        <path d="M120 130v3M99.500 133.500q10.500 9 20.500-.500 10.500 9.500 20.500 .500" stroke-width="1.600"/>
      </g>
</g>
</g>
<g class="ch-hand">
</g>
</g>`;
  const TOGGLE_RING = `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><path d="M56.74 15.93A29.5 29.5 0 1 1 48.92 7.84" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M40.43 8.28L48.92 7.84L46.44 -0.29" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const HEAD_ICON = {
    girl: `<svg viewBox="66 38 112 112" aria-hidden="true">${CHARACTER}</svg>`,
    cat: `<svg viewBox="53.3 21.9 133.4 133.4" aria-hidden="true">${CHARACTER_CAT.replace(/<g class="ch-body">[\s\S]*?<\/g>/, '').replace('translate(120 85.5) scale(1.45)', 'translate(120 93.2) scale(1.3)')}</svg>`
  };
  const LUNG = 'M108 75 C103 61 96 58 87 65 C64 82 47 109 40 140 C35 160 30 186 34 196 C39 204 55 204 71 198 L94 190 C108 183 114 165 115 146 L115 103 C115 91 111 83 108 75 Z';
  const LUNG_BRANCHES = 'M108 103 C94 115 84 137 74 169 M97 118 C85 114 76 114 64 121 M85 138 C71 136 61 142 52 151 M78 157 C88 162 91 174 90 181 M100 114 C91 103 86 91 76 86 M87 102 C77 100 71 104 66 108 M91 128 C103 136 106 150 106 160 M81 146 C70 153 65 166 63 180 M75 113 L71 119 M62 144 L60 152 M88 169 L84 177';

  const Players = new Set();
  function levelHistory(span) {
    const ts = [], vs = [];
    return {
      push(t, v) {
        ts.push(t); vs.push(v);
        let n = 0;
        while (n < ts.length - 2 && ts[n + 1] < t - span) n++;
        if (n > 8) { ts.splice(0, n); vs.splice(0, n); }
      },
      at(x) {
        const n = ts.length;
        if (!n || x <= ts[0]) return n ? vs[0] : 0;
        for (let i = n - 1; i > 0; i--) {
          if (x >= ts[i - 1]) {
            const a = ts[i - 1], b = ts[i];
            return b === a ? vs[i] : vs[i - 1] + (vs[i] - vs[i - 1]) * (x - a) / (b - a);
          }
        }
        return vs[0];
      }
    };
  }
  function themeRGB(name, fallback) {
    const v = String(getComputedStyle(document.documentElement).getPropertyValue(name) || '').trim();
    const m = /^#([0-9a-f]{6})$/i.exec(v);
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  const mixRGB = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const cssRGB = c => 'rgb(' + c.map(Math.round).join(',') + ')';
  const DANDELION_RAYS = [[0.0,7,0.4,2.1,60.9,11.4,142.2,-11.4,203.1,1,179.9,0.63,9.3],[5.7,6,0.42,2.2,58.3,-2.5,136.1,2.5,194.4,0,172.8,0.57,8.6],[9.4,4,0.38,1.6,51.9,2.3,121.1,-2.3,173.1,0,153.5,0.64,7.8],[15.6,10,0.42,2.2,70.6,-6.9,164.8,6.9,235.5,1,208.2,0.56,10.9],[22.1,11,0.35,1.9,75.0,9.7,175.0,-9.7,250.0,0,225.4,0.64,9.8],[27.8,3,0.42,1.5,45.8,-2.8,106.9,2.8,152.7,1,130.8,0.68,8.8],[31.8,7,0.39,1.6,61.1,7.6,142.6,-7.6,203.7,0,183.0,0.56,8.3],[36.9,8,0.38,1.9,64.0,-1.2,149.4,1.2,213.4,1,186.5,0.66,10.7],[42.1,9,0.4,2.4,68.5,-5.6,159.9,5.6,228.5,1,205.7,0.57,9.1],[48.1,8,0.38,2.5,64.4,-4.2,150.4,4.2,214.8,0,194.5,0.64,8.1],[52.6,10,0.38,2.1,73.0,-7.5,170.4,7.5,243.4,1,217.2,0.68,10.5],[57.5,6,0.35,2.1,57.1,7.5,133.3,-7.5,190.5,0,171.9,0.57,7.4],[63.8,8,0.44,2.2,63.7,3.3,148.6,-3.3,212.3,0,186.3,0.62,10.4],[67.3,8,0.44,1.6,64.9,7.3,151.4,-7.3,216.2,1,191.7,0.65,9.8],[75.9,5,0.38,2.2,54.0,7.5,126.1,-7.5,180.1,1,156.0,0.59,9.6],[80.0,6,0.36,1.8,59.6,6.9,139.1,-6.9,198.8,1,175.7,0.63,9.2],[84.3,3,0.43,1.5,47.6,6.4,111.0,-6.4,158.6,0,136.6,0.68,8.8],[90.3,8,0.34,2.0,66.4,-0.1,155.0,0.1,221.4,1,196.7,0.67,9.9],[93.7,2,0.4,2.4,42.8,4.7,99.8,-4.7,142.6,0,120.1,0.7,9.0],[98.9,3,0.38,2.1,47.2,-2.1,110.2,2.1,157.4,1,137.2,0.56,8.1],[105.7,4,0.41,1.9,51.7,-2.4,120.6,2.4,172.3,0,152.6,0.61,7.9],[112.9,4,0.36,1.8,52.7,5.2,122.9,-5.2,175.6,0,155.5,0.65,8.0],[114.6,2,0.42,2.4,45.8,-8.9,107.0,8.9,152.8,1,136.2,0.64,6.7],[123.0,9,0.35,2.3,67.5,-14.8,157.4,14.8,224.8,1,198.4,0.57,10.6],[126.5,2,0.4,2.1,43.5,5.1,101.6,-5.1,145.1,0,123.3,0.66,8.7],[131.9,9,0.36,2.2,68.7,-13.3,160.4,13.3,229.1,1,206.9,0.63,8.9],[139.4,10,0.43,2.1,71.5,-16.9,166.9,16.9,238.5,0,213.2,0.59,10.1],[144.7,3,0.39,2.6,45.6,10.4,106.4,-10.4,152.0,1,129.9,0.62,8.8],[148.0,2,0.35,2.5,44.2,-9.7,103.2,9.7,147.5,0,130.9,0.64,6.6],[152.5,10,0.42,1.6,73.9,-9.0,172.5,9.0,246.5,0,223.9,0.61,9.0],[157.5,5,0.43,2.0,55.8,2.4,130.2,-2.4,186.1,0,167.7,0.6,7.3],[164.4,7,0.39,1.8,61.7,14.7,144.0,-14.7,205.7,0,185.0,0.61,8.3],[168.0,4,0.34,2.3,50.1,-10.9,117.0,10.9,167.1,1,146.0,0.58,8.4],[174.5,9,0.4,1.9,69.0,6.5,161.0,-6.5,230.0,0,204.8,0.69,10.1],[179.4,9,0.35,2.3,67.2,0.8,156.9,-0.8,224.1,1,203.3,0.69,8.3],[186.8,2,0.38,2.1,45.3,5.1,105.8,-5.1,151.1,0,128.9,0.69,8.9],[190.4,4,0.41,1.6,49.9,5.4,116.4,-5.4,166.3,0,147.7,0.57,7.4],[195.6,9,0.43,1.6,68.3,8.8,159.4,-8.8,227.8,1,204.1,0.58,9.5],[199.4,11,0.41,1.9,74.0,-8.2,172.8,8.2,246.8,0,222.9,0.66,9.6],[206.9,11,0.42,1.9,74.7,1.9,174.2,-1.9,248.9,1,222.5,0.68,10.6],[210.3,7,0.41,1.7,61.6,0.9,143.8,-0.9,205.4,0,183.3,0.59,8.8],[216.3,2,0.38,2.1,43.6,-9.3,101.7,9.3,145.3,0,123.5,0.58,8.7],[220.7,1,0.43,2.5,41.9,-1.8,97.8,1.8,139.6,1,121.9,0.6,7.1],[228.1,0,0.4,2.3,38.2,6.0,89.1,-6.0,127.3,0,110.4,0.69,6.8],[233.4,3,0.35,2.4,47.5,-7.2,110.8,7.2,158.2,1,141.9,0.57,6.5],[236.6,10,0.34,1.5,70.5,-4.9,164.4,4.9,234.9,1,208.2,0.67,10.7],[243.4,0,0.34,2.1,38.3,-2.5,89.4,2.5,127.7,1,113.2,0.68,5.8],[250.3,4,0.35,1.5,50.7,-9.3,118.3,9.3,169.0,0,150.0,0.66,7.6],[255.1,5,0.39,2.2,56.0,-5.6,130.7,5.6,186.7,0,162.7,0.65,9.6],[259.0,8,0.38,2.6,66.7,-2.8,155.5,2.8,222.2,1,198.7,0.65,9.4],[263.1,8,0.4,2.4,64.8,-9.6,151.1,9.6,215.9,0,195.4,0.58,8.2],[271.7,6,0.36,2.5,57.1,-14.8,133.2,14.8,190.3,1,169.9,0.63,8.2],[276.6,10,0.43,2.1,72.4,-3.9,168.9,3.9,241.2,1,218.6,0.6,9.1],[279.1,1,0.35,2.2,40.1,-4.3,93.5,4.3,133.5,0,117.1,0.59,6.6],[286.0,8,0.43,2.0,63.9,-10.5,149.1,10.5,213.1,1,188.0,0.65,10.0],[290.5,3,0.37,2.2,46.7,-8.4,108.9,8.4,155.6,1,135.2,0.59,8.2],[295.5,0,0.35,2.1,38.9,-3.7,90.9,3.7,129.8,1,114.9,0.7,6.0],[302.6,9,0.41,2.5,67.2,-2.9,156.7,2.9,223.9,1,201.6,0.66,8.9],[305.8,4,0.37,2.5,50.1,-11.5,116.8,11.5,166.8,0,143.5,0.59,9.3],[310.5,3,0.34,2.3,46.4,4.4,108.3,-4.4,154.7,0,135.4,0.63,7.7],[316.6,10,0.41,1.9,73.1,-14.9,170.5,14.9,243.6,1,214.4,0.63,11.7],[324.1,11,0.37,2.5,74.4,-4.3,173.6,4.3,248.1,0,225.6,0.62,9.0],[326.9,8,0.38,2.0,64.6,13.8,150.7,-13.8,215.3,0,191.5,0.57,9.5],[332.6,8,0.37,1.6,63.2,-7.6,147.4,7.6,210.6,1,185.4,0.68,10.1],[340.3,4,0.38,1.9,52.4,-2.8,122.2,2.8,174.5,0,154.5,0.57,8.0],[343.5,4,0.36,2.1,49.5,-12.9,115.6,12.9,165.1,1,141.7,0.55,9.4],[350.6,8,0.42,1.6,66.6,-17.6,155.4,17.6,222.0,1,200.9,0.56,8.4],[352.9,10,0.42,2.2,73.2,5.7,170.9,-5.7,244.1,0,215.7,0.59,11.4]];
  const SPIRAL = (() => {
    const pts = [], len = [0];
    for (let i = 0; i <= 216; i++) {
      const th = 18.51 * i / 216, r = 2.4 + 6.89 * th, a = th - 1.236;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
      if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { pts, len, d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') };
  })();
  const WAVE_D = 'M0 15Q70 0 140 15T280 15T420 15T560 15V30H0Z';
  const BREATH_VIEWS = {
    dandelion(host, id) {
      const hist = levelHistory(1.4), lv = new Array(12).fill(0);
      host.innerHTML = `<g transform="translate(120 120) scale(.4)"><defs><path id="bpdl${id}" d="M0 0C1 0 1.4-1 2.5-1A1 1 0 0 1 2.5 1C1.4 1 1 0 0 0Z"/></defs><g class="dn-spin">${DANDELION_RAYS.map(r =>
        `<g transform="rotate(${r[0]})"><path class="dn-stem" d="M0 0C${r[4]} ${r[5]} ${r[6]} ${r[7]} ${r[8]} 0"/><g class="dn-tip${r[9] ? ' b' : ''}"><use href="#bpdl${id}" transform="scale(${r[12]})"/></g></g>`).join('')}</g><circle class="dn-hub" r="15"/></g>`;
      const spin = $('.dn-spin', host), hub = $('.dn-hub', host), stems = $$('.dn-stem', host), tips = $$('.dn-tip', host);
      return {
        fps: 30,
        draw(level, now, elapsed) {
          hist.push(now, level);
          for (let b = 0; b < 12; b++) lv[b] = hist.at(now - b * .1);
          spin.setAttribute('transform', 'rotate(' + (elapsed * 2.4 % 360).toFixed(2) + ')');
          for (let i = 0; i < DANDELION_RAYS.length; i++) {
            const r = DANDELION_RAYS[i], p = lv[r[1]], k = r[2] + (1 - r[2]) * p;
            stems[i].setAttribute('transform', 'scale(' + k.toFixed(3) + ')');
            stems[i].setAttribute('stroke-width', (r[3] / k).toFixed(2));
            tips[i].setAttribute('transform', 'translate(' + (r[10] * k).toFixed(1) + ' 0) scale(' + (r[11] + (1 - r[11]) * p).toFixed(3) + ')');
          }
          hub.setAttribute('r', (15 * (.8 + .45 * level)).toFixed(2));
        }
      };
    },
    spiral(host, id) {
      host.innerHTML = `<g transform="translate(120 120) scale(.8)"><defs><linearGradient id="bpsg${id}" gradientUnits="userSpaceOnUse" x1="-130" y1="0" x2="130" y2="0"><stop class="sp-a" offset="0"/><stop class="sp-b" offset="1"/></linearGradient></defs><g class="sp-rot"><path class="sp-track" d="${SPIRAL.d}"/><path class="sp-draw" pathLength="100" stroke-dasharray="100" stroke="url(#bpsg${id})" d="${SPIRAL.d}"/><circle class="sp-dot" r="8"/></g><circle class="sp-core" r="6"/></g>`;
      const rot = $('.sp-rot', host), draw = $('.sp-draw', host), dot = $('.sp-dot', host), core = $('.sp-core', host);
      const total = SPIRAL.len[SPIRAL.len.length - 1];
      return {
        draw(level) {
          const at = level * total;
          let lo = 0, hi = SPIRAL.len.length - 1;
          while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (SPIRAL.len[mid] <= at) lo = mid; else hi = mid; }
          const seg = SPIRAL.len[hi] - SPIRAL.len[lo] || 1, k = clamp01((at - SPIRAL.len[lo]) / seg);
          const x = SPIRAL.pts[lo][0] + (SPIRAL.pts[hi][0] - SPIRAL.pts[lo][0]) * k, y = SPIRAL.pts[lo][1] + (SPIRAL.pts[hi][1] - SPIRAL.pts[lo][1]) * k;
          rot.setAttribute('transform', 'rotate(' + (-45 * (1 - level)).toFixed(2) + ')');
          draw.setAttribute('stroke-dashoffset', (100 * (1 - level)).toFixed(2));
          dot.setAttribute('cx', x.toFixed(2));
          dot.setAttribute('cy', y.toFixed(2));
          core.setAttribute('r', (6 * (.8 + .7 * level)).toFixed(2));
        }
      };
    },
    bubble(host) {
      host.innerHTML = '<div class="bb-wrap"><div class="bb-main"><div class="bb-body"></div><div class="bb-film"></div></div><div class="bb-h1"></div><div class="bb-h2"></div></div>';
      const wrap = $('.bb-wrap', host);
      return { draw(level) { wrap.style.transform = 'scale(' + (.5 + .5 * level).toFixed(4) + ')'; } };
    },
    rings(host) {
      const R = [144, 116, 88, 60, 32], SO = [.2, .28, .38, .5, .65], FO = [.03, .04, .06, .08, .11];
      const hist = levelHistory(.8);
      host.innerHTML = `<g transform="translate(120 120) scale(.8)">${R.map((r, i) => `<circle class="rg" r="${r}" stroke-opacity="${SO[i]}" fill-opacity="${FO[i]}"/>`).join('')}<circle class="rg-halo" r="16"/><circle class="rg-dot" r="8"/></g>`;
      const rings = $$('.rg', host), halo = $('.rg-halo', host), dot = $('.rg-dot', host);
      return {
        draw(level, now) {
          hist.push(now, level);
          for (let i = 0; i < R.length; i++) {
            const p = hist.at(now - .12 * i), s = .5 + .5 * p;
            rings[i].setAttribute('r', (R[i] * s).toFixed(2));
            rings[i].setAttribute('stroke-width', (2 * s).toFixed(2));
            rings[i].setAttribute('opacity', (.55 + .45 * p).toFixed(3));
          }
          const d = 8 * (.8 + .7 * level);
          dot.setAttribute('r', d.toFixed(2));
          halo.setAttribute('r', (d * 2.3).toFixed(2));
        }
      };
    },
    water(host, id) {
      host.innerHTML = `<g transform="translate(120 120) scale(.8)"><defs><clipPath id="bpwc${id}"><circle r="138.5"/></clipPath></defs><circle class="wt-glass" r="140"/><g clip-path="url(#bpwc${id})"><g class="wt-lay wt-b" opacity=".38"><path class="wt-w" transform="translate(0 -28)" d="${WAVE_D}"/><rect class="wt-r" x="0" y="0" width="560" height="280"/></g><g class="wt-lay wt-f" opacity=".88"><path class="wt-w" transform="translate(0 -28)" d="${WAVE_D}"/><rect class="wt-r" x="0" y="0" width="560" height="280"/></g></g><circle class="wt-rim" r="140"/></g>`;
      const back = $('.wt-b', host), front = $('.wt-f', host);
      return {
        draw(level, now) {
          const yb = -140 + 280 * (.74 - .58 * level), yf = -140 + 280 * (.78 - .56 * level);
          back.setAttribute('transform', 'translate(' + (-140 - 280 + (now / 7 % 1) * 280).toFixed(1) + ' ' + yb.toFixed(1) + ')');
          front.setAttribute('transform', 'translate(' + (-140 - (now / 5 % 1) * 280).toFixed(1) + ' ' + yf.toFixed(1) + ')');
        }
      };
    },
    rosette(host) {
      host.innerHTML = '<g transform="translate(120 120) scale(.8)"><g class="rs-g">' + [0, 1, 2, 3, 4, 5].map(() => '<circle class="rs-c" r="52"/>').join('') + '</g></g>';
      const g = $('.rs-g', host), cs = $$('.rs-c', host);
      return {
        draw(level) {
          g.setAttribute('transform', 'rotate(' + (-15 + 30 * level).toFixed(2) + ')');
          const s = .8 + .2 * level, d = 65 * level;
          for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            cs[i].setAttribute('cx', (d * Math.sin(a)).toFixed(2));
            cs[i].setAttribute('cy', (-d * Math.cos(a)).toFixed(2));
            cs[i].setAttribute('r', (65 * s).toFixed(2));
          }
        }
      };
    },
    particles(cv) {
      const ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return null;
      const TAU = Math.PI * 2, GOLD = Math.PI * (3 - Math.sqrt(5)), N = 240, R = 142.5, hist = levelHistory(1);
      const groups = Array.from({ length: 8 }, () => []);
      for (let i = 0; i < N; i++) {
        const u = Math.sqrt((i + .5) / N);
        groups[Math.min(7, Math.floor(u * 8))].push({ u, a: i * GOLD, lag: Math.round(u * 15) });
      }
      const lv = new Array(16).fill(0);
      let size = 0, colors = [], frames = 0;
      const paint = () => {
        const ultra = themeRGB('--ultra', [43, 68, 214]), ink = themeRGB('--ink', [27, 27, 27]), paper = themeRGB('--paper', [241, 238, 232]);
        colors = groups.map((_, i) => { const t = i / 7; return cssRGB(t < .55 ? mixRGB(mixRGB(ultra, ink, .4), ultra, t / .55) : mixRGB(ultra, paper, (t - .55) / .45 * .55)); });
      };
      const fit = () => {
        const w = cv.clientWidth || 300, px = Math.round(w * Math.min(window.devicePixelRatio || 1, 2));
        if (px !== size) { size = cv.width = cv.height = px; }
      };
      fit(); paint();
      const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
      if (ro) ro.observe(cv);
      return {
        fps: 30,
        draw(level, now, elapsed) {
          if (!size) return;
          if (++frames % 90 === 0) paint();
          hist.push(now, level);
          for (let b = 0; b < 16; b++) lv[b] = hist.at(now - b / 15 * .8);
          const sc = size / 300;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, size, size);
          ctx.setTransform(sc, 0, 0, sc, size / 2, size / 2);
          const spin = elapsed * .05;
          for (let g = 0; g < groups.length; g++) {
            ctx.beginPath();
            for (const d of groups[g]) {
              const p = lv[d.lag], r = R * d.u * (.46 + .54 * p), a = d.a + .3 * p + spin;
              const rad = R * (.01 + .016 * d.u) * (.85 + .3 * p), x = Math.cos(a) * r, y = Math.sin(a) * r;
              ctx.moveTo(x + rad, y);
              ctx.arc(x, y, rad, 0, TAU);
            }
            ctx.fillStyle = colors[g];
            ctx.fill();
          }
        },
        destroy() { if (ro) ro.disconnect(); }
      };
    }
  };

  let playerSeq = 0;
  function breathCycles(key) {
    const b = BREATH[key], total = b.seq.reduce((sum, x) => sum + x[1], 0);
    return b.cycles || Math.max(1, Math.round(b.min * 60 / total));
  }
  const breathSeconds = key => breathCycles(key) * BREATH[key].seq.reduce((sum, x) => sum + x[1], 0);
  function BreathPlayer(host, { pattern = 'long', hero = false, duration = 0, onDone = null } = {}) {
    const id = ++playerSeq;
    host.innerHTML = `
      <div class="bp">
        <div class="bp-stage">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <defs><clipPath id="bpc${id}"><circle cx="120" cy="120" r="111"/></clipPath></defs>
            <g data-v="circle">
              <circle class="bp-disc" cx="120" cy="120" r="70"/>
              <circle class="bp-guide" cx="120" cy="120" r="112"/>
              <g clip-path="url(#bpc${id})" data-char-host></g>
            </g>
            <g data-v="wave" hidden>
              <path class="bp-wave-base" d="M14 196H226"/>
              <path class="bp-wave-path" d=""/>
              <circle class="bp-wave-dot" r="9" cx="14" cy="196"/>
            </g>
            <g data-v="dandelion" hidden></g>
            <g data-v="spiral" hidden></g>
            <g data-v="rings" hidden></g>
            <g data-v="water" hidden></g>
            <g data-v="rosette" hidden></g>
            <g data-v="lungs" hidden>
              <g class="bp-lungs">
                ${[0, 1].map(side => `<g${side ? ' transform="translate(240 0) scale(-1 1)"' : ''}>
                  <g class="bp-lung">
                    <defs><clipPath id="bpf${id}-${side}"><rect class="bp-lung-fill-level" x="20" y="58" width="200" height="0"/></clipPath></defs>
                    <path class="bp-lung-bg" d="${LUNG}"/>
                    <path class="bp-lung-branches" d="${LUNG_BRANCHES}"/>
                    <g clip-path="url(#bpf${id}-${side})">
                      <path class="bp-lung-fill" d="${LUNG}"/>
                      <path class="bp-lung-in" d="${LUNG_BRANCHES}"/>
                    </g>
                    <path class="bp-lung-line" d="${LUNG}"/>
                  </g>
                </g>`).join('')}
              </g>
              <path class="bp-airway" d="M115 28 L125 28 L125 82 C125 89 131 94 138 99 L133 109 C126 105 123 102 120 98 C117 102 114 105 107 109 L102 99 C109 94 115 89 115 82 Z"/>
            </g>
          </svg>
          <div class="bp-bubble" data-v="bubble" hidden></div>
          <canvas class="bp-canvas" data-v="particles" hidden></canvas>
          <button class="ch-switch" type="button" data-char aria-label="Показать кота">${TOGGLE_RING}<span class="ch-ico"></span></button>
        </div>
        <div class="bp-text"><span class="bp-phase" aria-live="polite"></span><span class="bp-count" aria-hidden="true"></span><span class="bp-hint"></span></div>
        <div class="bp-controls">
          <span class="bp-cnt" data-cycles aria-hidden="true"></span>
          <button class="icon-btn tog" type="button" data-snd aria-pressed="false" aria-label="Включить звук">${ICON.sound}</button>
          <button class="icon-btn big" type="button" data-play aria-label="Пауза">${ICON.pause}</button>
          <button class="icon-btn" type="button" data-set aria-haspopup="dialog" aria-label="Настройки дыхания">${ICON.sliders}</button>
          <span class="bp-cnt r" data-time aria-hidden="true"></span>
        </div>
        <div class="bp-phases" aria-hidden="true"></div>
        ${onDone ? '<button class="link-btn" type="button" data-finish>Завершить</button>' : ''}
      </div>`;
    const el = $('.bp', host);
    const disc = $('.bp-disc', el), wavePath = $('.bp-wave-path', el), waveDot = $('.bp-wave-dot', el);
    const lungFills = $$('.bp-lung-fill-level', el), lungs = $$('.bp-lung', el);
    let view = null, viewKind = '', lastDraw = -1, idle = false;
    const chHost = $('[data-char-host]', el), chSwitch = $('[data-char]', el), chIco = $('.ch-ico', el);
    let chBody = null, chHand = null, chHead = null, chKind = '', eyeTimer = null;
    function applyChar() {
      const kind = Settings.char;
      if (chKind !== kind) {
        clearTimeout(eyeTimer);
        chKind = kind;
        chHost.innerHTML = kind === 'cat' ? CHARACTER_CAT : CHARACTER;
        chBody = $('.ch-body', chHost); chHand = $('.ch-hand', chHost); chHead = $('.ch-head', chHost);
        if (kind === 'cat') { const cat = $('.bp-cat', chHost); eyeTimer = setTimeout(() => cat.classList.add('sleepy'), 1300); }
        chIco.innerHTML = HEAD_ICON[kind === 'cat' ? 'girl' : 'cat'];
        chIco.dataset.k = kind === 'cat' ? 'girl' : 'cat';
        chSwitch.setAttribute('aria-label', kind === 'cat' ? 'Показать человека' : 'Показать кота');
        render(st.level, 0);
      }
      chSwitch.hidden = Settings.viz !== 'circle';
    }
    chSwitch.addEventListener('click', () => Settings.set('char', Settings.char === 'cat' ? 'girl' : 'cat'));
    const phaseEl = $('.bp-phase', el), countEl = $('.bp-count', el), hintEl = $('.bp-hint', el);
    const playBtn = $('[data-play]', el), sndBtn = $('[data-snd]', el), cyclesEl = $('[data-cycles]', el), timeEl = $('[data-time]', el), phasesEl = $('.bp-phases', el);
    const st = { key: pattern, seq: null, total: 0, t: 0, lead: 2.4, lastIdx: -1, level: 0, running: true, visible: true, elapsed: 0, spin: 0, cycles: 1, limit: 0, done: false, sound: Snd.on, armed: !hero, amb: null };
    let shownCycles = '', shownTime = '', shownFill = [];
    const W = { x0: 14, x1: 226, top: 50, bot: 196 };

    function setPattern(key) {
      st.key = key; st.seq = BREATH[key].seq; st.total = st.seq.reduce((s, x) => s + x[1], 0);
      st.t = 0; st.lead = 2.4; st.lastIdx = -1; st.elapsed = 0;
      st.cycles = duration ? Math.max(1, Math.round(duration / st.total)) : breathCycles(key);
      st.limit = st.cycles * st.total;
      phasesEl.innerHTML = st.seq.map(x => `<span style="flex:${x[1]}"><b></b></span>`).join('');
      shownFill = []; shownCycles = ''; shownTime = '';
      let d = '';
      for (let i = 0; i <= 96; i++) {
        const tau = st.total * i / 96, { level } = phaseAt(st.seq, st.total, tau);
        d += (i ? 'L' : 'M') + (W.x0 + (W.x1 - W.x0) * i / 96).toFixed(1) + ' ' + (W.bot - (W.bot - W.top) * level).toFixed(1);
      }
      wavePath.setAttribute('d', d);
      setLabel(phaseEl, BREATH[key].start); setLabel(hintEl, ''); countEl.textContent = '';
      paintMeta();
      render(st.level, 0);
      if (st.done) { st.done = false; if (!st.running) setRunning(true); }
    }
    function paintMeta() {
      const cycles = Math.min(st.cycles, Math.floor(st.elapsed / st.total) + 1) + '/' + st.cycles;
      if (cycles !== shownCycles) { shownCycles = cycles; cyclesEl.textContent = cycles; }
      const time = fmtTime(st.limit - st.elapsed);
      if (time !== shownTime) { shownTime = time; timeEl.textContent = time; }
      const within = st.done ? st.total : st.t % st.total;
      let start = 0;
      phasesEl.childNodes.forEach((seg, i) => {
        const d = st.seq[i][1], fill = clamp01((within - start) / d).toFixed(3);
        start += d;
        if (shownFill[i] !== fill) { shownFill[i] = fill; seg.firstChild.style.transform = `scaleX(${fill})`; }
      });
    }
    function mountView() {
      if (viewKind === Settings.viz) return;
      if (view && view.destroy) view.destroy();
      const old = viewKind && BREATH_VIEWS[viewKind] && $(`[data-v="${viewKind}"]`, el);
      if (old) old.replaceChildren();
      viewKind = Settings.viz; lastDraw = -1;
      const host = $(`[data-v="${viewKind}"]`, el);
      view = BREATH_VIEWS[viewKind] && host ? BREATH_VIEWS[viewKind](host, id) : null;
    }
    function sync() {
      applyChar();
      $$('[data-v]', el).forEach(g => g.toggleAttribute('hidden', g.getAttribute('data-v') !== Settings.viz));
      mountView();
      if (st.amb) { st.amb.stop(); st.amb = null; }
      if (st.sound && st.running && st.armed) {
        if (AudioKit.ensure()) st.amb = (AudioKit[Settings.snd] || AudioKit.birds)();
      }
      sndBtn.setAttribute('aria-pressed', String(st.sound));
      sndBtn.setAttribute('aria-label', st.sound ? 'Выключить звук' : 'Включить звук');
    }
    function setRunning(run) {
      st.running = run;
      playBtn.innerHTML = run ? ICON.pause : ICON.play;
      playBtn.setAttribute('aria-label', run ? 'Пауза' : 'Продолжить');
      if (run && st.done) { st.done = false; st.t = 0; st.elapsed = 0; st.lead = 2.4; shownFill = []; }
      if (!run) { setLabel(phaseEl, 'Пауза'); setLabel(hintEl, 'нажми, когда захочется продолжить'); countEl.textContent = ''; }
      else { st.lastIdx = -1; }
      sync();
    }
    function setSound(on) {
      st.sound = on; st.armed = true;
      Snd.set(on);
      if (on && !AudioKit.ensure()) { st.sound = false; toast('Звук недоступен в этом браузере.'); }
      sync();
    }
    playBtn.addEventListener('click', () => setRunning(!st.running));
    sndBtn.addEventListener('click', () => setSound(!st.sound));
    $('[data-set]', el).addEventListener('click', () => openBreathSettings({ key: st.key, set: hero ? k => { setPattern(k); } : null }));
    const fin = $('[data-finish]', el);
    if (fin) fin.addEventListener('click', () => onDone && onDone());

    function render(level, now) {
      if (view) {
        if (view.fps && lastDraw >= 0 && now - lastDraw < 1 / view.fps - .004) return;
        lastDraw = now;
        view.draw(level, now, st.spin);
        return;
      }
      if (Settings.viz === 'circle') {
        disc.setAttribute('r', (66 + level * 45).toFixed(1));
        if (chBody) {
          if (chKind === 'cat') {
            chBody.setAttribute('transform', `translate(120 242) scale(${(1 + .10 * level).toFixed(4)} ${(1 + .13 * level).toFixed(4)}) translate(-120 -242)`);
            chHead.setAttribute('transform', 'translate(0 2)');
          } else {
            chBody.setAttribute('transform', `translate(0 ${(-4 * level).toFixed(2)})`);
            chHand.setAttribute('transform', `translate(${(1.5 * level).toFixed(2)} ${(-9 * level).toFixed(2)})`);
            chHead.setAttribute('transform', `translate(0 ${(4 - 3 * level).toFixed(2)})`);
          }
        }
      } else if (Settings.viz === 'wave') {
        const cyc = st.total ? ((st.t % st.total) / st.total) : 0;
        waveDot.setAttribute('cx', (W.x0 + (W.x1 - W.x0) * cyc).toFixed(1));
        waveDot.setAttribute('cy', (W.bot - (W.bot - W.top) * level).toFixed(1));
      } else if (Settings.viz === 'lungs') {
        lungFills.forEach(fill => fill.setAttribute('height', (146 * level).toFixed(2)));
        const sx = 1 + level * .22, sy = 1 + level * .10;
        lungs.forEach(lung => lung.setAttribute('transform', `translate(112 105) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-112 -105)`));
      }
    }

    setPattern(pattern);
    sync();
    render(.3, 0);

    const player = { el, hero, sync, setRunning, setPattern, get running() { return st.running; }, stop: null };
    Players.add(player);
    const stop = loop((dt, now) => {
      const paused = !st.running || !st.visible;
      if (!paused) {
        if (st.lead > 0) {
          st.lead -= dt;
          st.level += (0 - st.level) * Math.min(1, dt * 1.6);
          if (st.lead <= 0) st.lastIdx = -1;
        } else {
          st.t += dt; st.elapsed += dt; st.spin += dt;
          const { idx, ph, level, remain } = phaseAt(st.seq, st.total, st.t);
          st.level = level;
          if (idx !== st.lastIdx) {
            st.lastIdx = idx;
            setLabel(phaseEl, PHASE_LABEL[ph]);
            setLabel(hintEl, BREATH[st.key].hint[ph] || '');
            vib(ph === 'out' ? 22 : 38);
            if (st.sound && !hero) AudioKit.tone({ in: 392, in2: 440, hold: 330, out: 293.66, rest: 330 }[ph] || 330);
          }
          const c = String(Math.max(1, Math.ceil(remain)));
          if (countEl.textContent !== c) countEl.textContent = c;
        }
        if (st.elapsed >= st.limit) {
          if (onDone) { onDone(); return; }
          if (!st.done) { st.done = true; setRunning(false); }
        }
      } else if (!st.running) {
        st.level += (.3 - st.level) * Math.min(1, dt * 1.2);
      }
      if (st.amb) st.amb.setBreath(st.level);
      const away = !st.visible, still = away || !st.running;
      if (idle !== still) { idle = still; el.classList.toggle('idle', idle); }
      if (!away) { paintMeta(); render(st.level, now); }
    });
    let io = null;
    if (hero && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(es => es.forEach(e => { st.visible = e.isIntersecting; }), { threshold: .15 });
      io.observe(el);
    }
    player.stop = () => { if (view && view.destroy) view.destroy(); clearTimeout(eyeTimer); stop(); if (io) io.disconnect(); if (st.amb) { st.amb.stop(); st.amb = null; } Players.delete(player); };
    player.globalSound = on => { st.sound = on; st.armed = true; sync(); };
    player.pauseSound = () => { if (st.sound) { st.sound = false; sync(); } };
    return player;
  }

  const SND_ICON = {
    birds: ['Птицы', '<path d="M2 15c2.8-6 7-6 10-2 3-4 7.2-4 10 2"/>'],
    relax: ['Релакс', '<path d="M2 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>'],
    rain: ['Дождь', '<path d="M8 4c-2 4-3.4 6-3.4 7.6a3.4 3.4 0 0 0 6.8 0C11.4 10 10 8 8 4zM16.5 10.5c-1.8 3.4-3 5.2-3 6.6a3 3 0 0 0 6 0c0-1.4-1.2-3.2-3-6.6z"/>'],
    forest: ['Лес', '<path d="M8 3l-5 9h3l-3 6h10l-3-6h3zM8 18v3M18 8l-3 6h2l-2 4h6l-2-4h2zM18 18v3"/>'],
    breath: ['Дыхание', '<path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3M3 19h6"/>']
  };
  function openBreathSettings(rhythm) {
    const VIZ = {
      circle: ['Круг', '<circle cx="12" cy="12" r="9" stroke-dasharray="1.6 2.6"/><circle cx="12" cy="12" r="5" fill="currentColor"/>'],
      dandelion: ['Одуванчик', '<path d="M11.7 9.4Q11.9 7.2 11.3 5.1"/><circle cx="11.1" cy="3.8" r="1.00" fill="currentColor" stroke="none"/><path d="M13.2 9.7Q13.6 8.4 14.4 7.4"/><circle cx="15.0" cy="6.4" r="0.85" fill="currentColor" stroke="none"/><path d="M14.3 10.7Q16.4 10.2 17.9 8.7"/><circle cx="19.1" cy="8.1" r="1.00" fill="currentColor" stroke="none"/><path d="M14.6 12.2Q15.8 11.9 17.0 12.4"/><circle cx="18.1" cy="12.5" r="0.85" fill="currentColor" stroke="none"/><path d="M14.0 13.6Q15.4 15.3 17.4 16.3"/><circle cx="18.4" cy="17.2" r="1.00" fill="currentColor" stroke="none"/><path d="M12.8 14.5Q13.6 15.6 13.7 16.9"/><circle cx="14.1" cy="18.0" r="0.85" fill="currentColor" stroke="none"/><path d="M11.4 14.5Q10.5 16.5 10.5 18.6"/><circle cx="10.2" cy="19.9" r="1.00" fill="currentColor" stroke="none"/><path d="M10.1 13.8Q9.5 14.9 8.3 15.4"/><circle cx="7.5" cy="16.2" r="0.85" fill="currentColor" stroke="none"/><path d="M9.4 12.5Q7.3 12.4 5.2 13.2"/><circle cx="3.9" cy="13.4" r="1.00" fill="currentColor" stroke="none"/><path d="M9.6 11.0Q8.3 10.8 7.2 10.0"/><circle cx="6.2" cy="9.5" r="0.85" fill="currentColor" stroke="none"/><path d="M10.5 9.8Q9.8 7.8 8.2 6.4"/><circle cx="7.5" cy="5.3" r="1.00" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/>'],
      spiral: ['Спираль', '<path d="M12.1 11.8 L12.2 11.7 L12.4 11.7 L12.5 11.7 L12.7 11.8 L12.9 11.9 L13.0 12.1 L13.1 12.4 L13.1 12.7 L13.0 13.0 L12.8 13.3 L12.5 13.6 L12.2 13.8 L11.8 13.9 L11.4 13.9 L10.9 13.9 L10.4 13.7 L10.0 13.4 L9.6 12.9 L9.4 12.4 L9.2 11.8 L9.2 11.2 L9.3 10.5 L9.6 9.9 L10.0 9.3 L10.6 8.9 L11.3 8.5 L12.1 8.3 L12.9 8.3 L13.7 8.5 L14.6 8.8 L15.3 9.4 L15.9 10.1 L16.3 11.0 L16.6 11.9 L16.6 12.9 L16.4 14.0 L16.0 15.0 L15.3 15.9 L14.5 16.6 L13.5 17.2 L12.3 17.5 L11.1 17.5 L9.9 17.3 L8.7 16.9 L7.6 16.1 L6.7 15.1 L6.1 14.0 L5.6 12.6 L5.5 11.2 L5.7 9.8 L6.3 8.4 L7.1 7.2 L8.2 6.1 L9.5 5.3 L11.0 4.8 L12.6 4.6 L14.2 4.8 L15.8 5.3 L17.2 6.2 L18.5 7.4 L19.4 8.9 L20.0 10.5 L20.3 12.3 L20.2 14.2 L19.6 15.9 L18.7 17.6 L17.4 19.0 L15.8 20.1 L14.0 20.9 L12.0 21.2"/>'],
      bubble: ['Пузырь', '<circle cx="12" cy="12" r="9"/><path d="M7.5 11a4.7 4.7 0 0 1 3.3-3.8"/>'],
      rings: ['Кольца', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'],
      water: ['Вода', '<circle cx="12" cy="12" r="9"/><path d="M5 13.2c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 5 0"/>'],
      rosette: ['Розетка', '<circle cx="16.5" cy="12" r="4.5"/><circle cx="14.250" cy="15.9" r="4.5"/><circle cx="9.750" cy="15.9" r="4.5"/><circle cx="7.5" cy="12" r="4.5"/><circle cx="9.750" cy="8.1" r="4.5"/><circle cx="14.250" cy="8.1" r="4.5"/>'],
      particles: ['Частицы', '<circle cx="13.8" cy="12.0" r="0.7" fill="currentColor" stroke="none"/><circle cx="9.8" cy="14.1" r="0.9" fill="currentColor" stroke="none"/><circle cx="12.3" cy="8.1" r="1.0" fill="currentColor" stroke="none"/><circle cx="14.8" cy="15.7" r="1.0" fill="currentColor" stroke="none"/><circle cx="6.8" cy="11.1" r="1.1" fill="currentColor" stroke="none"/><circle cx="16.9" cy="8.9" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.4" cy="18.1" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.9" cy="6.0" r="1.2" fill="currentColor" stroke="none"/><circle cx="18.8" cy="14.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.9" cy="14.9" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.4" cy="4.7" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.5" cy="20.0" r="1.4" fill="currentColor" stroke="none"/><circle cx="4.4" cy="7.6" r="1.4" fill="currentColor" stroke="none"/><circle cx="20.9" cy="10.0" r="1.5" fill="currentColor" stroke="none"/>'],
      wave: ['Волна', '<path d="M2 17c3 0 4-10 7-10s4 10 7 10 3-5 6-5"/>'],
      lungs: ['Лёгкие', '<path d="M11 6C8 5 4 9 4 15c0 4 2 5 4 5 2-1 3-2 3-5zM13 6c3-1 7 3 7 9 0 4-2 5-4 5-2-1-3-2-3-5z"/><path d="M12 2v7"/>']
    };
    openPop('Настройки дыхания', `
      ${rhythm.set ? `<div class="pop-block"><span class="pop-label">Что нужно сейчас</span><div class="rhythms">${BREATH_GOALS.map(([k, n]) =>
        `<button class="rhythm" type="button" data-r="${k}" aria-pressed="${k === rhythm.key}"><b>${esc(n)}</b><span>${BREATH[k].count.replaceAll('-', '–')}<em class="rh-time"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${fmtTime(breathSeconds(k))}</em></span></button>`).join('')}</div>
        <p class="pop-note">Дыши мягко, без усилия. От задержек и глубокого вдоха может закружиться голова. При болезнях сердца или лёгких, во время беременности лучше «Успокоиться».</p></div>` : ''}
      <div class="pop-block"><span class="pop-label">Как показывать</span><div class="vizes snds vz">${Object.entries(VIZ).map(([k, [n, ic]]) =>
        `<button class="viz" type="button" data-z="${k}" aria-pressed="${k === Settings.viz}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</button>`).join('')}</div></div>
      <div class="pop-block"><span class="pop-label">Звук</span><div class="vizes snds">${Object.entries(SND_ICON).map(([k, [n, ic]]) =>
        `<button class="viz" type="button" data-s="${k}" aria-pressed="${k === Settings.snd}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</button>`).join('')}</div>
        <p class="pop-note">Звук включается кнопкой с динамиком под визуализацией.</p></div>
      ${canVibrate ? `<div class="pop-block"><label class="switch"><input type="checkbox" data-vib ${Settings.vib ? 'checked' : ''}><span class="track" aria-hidden="true"></span>
        <span>Вибрация при смене фаз<small>Можно закрыть глаза</small></span></label></div>` : ''}`,
      p => {
        $$('[data-r]', p).forEach(b => b.addEventListener('click', () => {
          $$('[data-r]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          rhythm.set(b.dataset.r); rhythm.key = b.dataset.r;
        }));
        $$('[data-z]', p).forEach(b => b.addEventListener('click', () => {
          $$('[data-z]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          Settings.set('viz', b.dataset.z);
        }));
        $$('[data-s]', p).forEach(b => b.addEventListener('click', () => {
          $$('[data-s]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          Settings.set('snd', b.dataset.s);
        }));
        const v = $('[data-vib]', p);
        if (v) v.addEventListener('change', () => { Settings.set('vib', v.checked); if (v.checked) vib(40); });
      }, null, true);
  }

  (() => {
    const a = $('.author'); if (!a || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { a.classList.remove('waving'); void a.offsetWidth; a.classList.add('waving'); }
    }), { threshold: .6 }).observe(a);
  })();

  const heroPlayer = BreathPlayer($('#heroPlayer'), { pattern: 'long', hero: true });

  const pick = { feel: [], want: [], kinds: [], time: 99, quiet: false, fav: false, active: false, include: [], text: '' };
  const catalogEnv = { shelf: 'all', Fav: null, Hidden: null, tests: null, wall: false, scrollToResults: () => {}, vib: () => {} };

  function idList(key, io) {
    let list = io.load();
    if (!Array.isArray(list)) list = [];
    list = list.filter(id => Object.hasOwn(byId, id));
    const subs = [];
    const read = () => {
      const raw = localStorage.getItem(key), values = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(values) || values.some(id => typeof id !== 'string')) throw Error();
      return values.filter(id => Object.hasOwn(byId, id));
    };
    const notify = () => subs.forEach(f => f());
    addEventListener('storage', e => { if (e.key !== null && e.key !== key) return; try { list = read(); notify(); } catch (error) { toast('Не удалось прочитать список. Прежние данные оставлены.'); } });
    const set = (id, add) => {
        if (!Object.hasOwn(byId, id)) return false;
        const commit = () => {
          let current; try { current = read(); } catch (error) { toast('Не удалось прочитать список. Прежние данные оставлены.'); return false; }
          const next = add ? [id, ...current.filter(x => x !== id)] : current.filter(x => x !== id);
          if (!io.save(next)) return false;
          list = next; notify(); return true;
        };
        if (navigator.locks?.request) return navigator.locks.request(`vdoh-list:${key}`, commit).catch(() => { toast('Не удалось сохранить изменение. Попробуй ещё раз.'); return false; });
        return commit();
    };
    return {
      has: id => list.includes(id) || (key === 'vdoh-hidden' && !!byId[id]?.draft),
      get list() { return list.slice(); },
      set,
      toggle(id) { return set(id, !list.includes(id)); },
      on(f) { subs.push(f); }
    };
  }
  function afterListChange(result, done) {
    if (result?.then) result.then(ok => { if (ok) done(); });
    else if (result) done();
  }

  const glyphSVG = (inner, vb = '0 0 56 56', cls = 'glyph') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const practiceURL = p => `/praktiki/${p.slug}/`;
  function cardHTML(p, k = 0) {
    const { Fav } = catalogEnv;
    return `<li style="position:relative;--k:${k}">
      <a class="pcard" href="${practiceURL(p)}">
        ${glyphSVG(GLYPH[p.id] || GLYPH.exhale)}
        <span class="pcard-title">${esc(p.title)}</span>
        <span class="pcard-desc">${esc(p.short || p.desc)}</span>
        <span class="pcard-meta"><span>${p.durationLabel || (p.durationSeconds ? fmtTime(p.durationSeconds) : p.min + ' мин')}</span>${p.quiet ? '<span class="q">незаметно</span>' : ''}</span>
      </a>
      <button class="pcard-fav" type="button" data-fav="${p.id}" aria-pressed="${Fav.has(p.id)}" aria-label="${Fav.has(p.id) ? 'Убрать из избранного' : 'В избранное'}: ${esc(p.title)}">${HEART}</button>
    </li>`;
  }

  const shelvesEl = $('#shelves'), pickResult = $('#pickResult'), hiddenList = $('#hiddenList');
  let allVisibleCount = ALL_PREVIEW_COUNT;

  const wallHTML = list => DO.map(([k, name]) => [name, list.filter(p => p.kind === k)]).filter(([, l]) => l.length).map(([name, l]) => `<h2 class="mini-h">${esc(name)}</h2><ul class="grid-res">${l.map(cardHTML).join('')}</ul>`).join('');

  function shelfList() {
    const { Fav, Hidden } = catalogEnv;
    const vis = sortPractices(PRACTICES.filter(p => !Hidden.has(p.id)));
    const out = [{ key: 'all', title: 'Все', sub: '', list: vis }];
    const favs = sortPractices(Fav.list.map(id => byId[id]).filter(p => p && !Hidden.has(p.id)));
    if (favs.length) out.push({ key: 'fav', title: 'Избранное', sub: 'Сохранено на этом устройстве', list: favs });
    SHELF_ORDER.forEach(k => {
      if (k === 'tests') { if (catalogEnv.tests) out.push({ key: 'tests', title: 'Тесты', sub: '', list: catalogEnv.tests.list }); }
      else if (k === 'sleep') out.push({ key: 'sleep', title: 'Перед сном', sub: '', list: sortPractices(BEDTIME.map(id => byId[id]).filter(p => p && !Hidden.has(p.id))) });
      else {
        const list = vis.filter(p => p.shelves.includes(k));
        if (list.length) out.push({ key: k, title: DO.find(d => d[0] === k)[1], sub: SHELF_INFO[k] || '', list });
      }
    });
    return out;
  }
  function renderShelves(keepScroll) {
    const { Hidden } = catalogEnv;
    const shelves = shelfList();
    if (!shelves.some(s => s.key === catalogEnv.shelf)) catalogEnv.shelf = 'all';
    const cur = shelves.find(s => s.key === catalogEnv.shelf);
    const wall = catalogEnv.wall && cur?.key === 'all';
    const limited = !wall && cur?.key === 'all' && cur.list.length > allVisibleCount;
    const visible = limited ? cur.list.slice(0, allVisibleCount) : cur?.list;
        const prevY = window.scrollY;
    shelvesEl.innerHTML = `
      <div class="tabs" role="tablist" aria-label="Полки с практиками">${shelves.map(s => `<button class="tab" type="button" role="tab" id="tab-${s.key}"
        aria-selected="${s.key === catalogEnv.shelf}" aria-controls="shelfPanel" data-shelf="${s.key}">${glyphSVG(SHELF_GLYPH[s.key] || SHELF_GLYPH.start)}<span>${esc(s.title)}</span><i>${s.list.length}</i></button>`).join('')}</div>
      ${cur ? `<div class="folder" id="shelfPanel" role="tabpanel" aria-labelledby="tab-${cur.key}">
        ${cur.key === 'tests' ? catalogEnv.tests.html() : `${cur.sub ? `<p class="folder-sub">${esc(cur.sub)}</p>` : ''}${wall ? wallHTML(cur.list) : `<ul class="grid-res">${visible.map(cardHTML).join('')}</ul>${limited ? '<div class="shelf-more"><button class="btn btn-ghost" type="button" data-all-more>Загрузить ещё</button></div>' : ''}`}`}
      </div>` : ''}`;

    if (cur?.key === 'tests') catalogEnv.tests.after();
    $$('.grid-res .pcard, .grid-res .pcard-fav', shelvesEl).forEach((el, i) => el.closest('li').style.setProperty('--k', i >> 1));
    if (keepScroll) {
      if (window.scrollY !== prevY) window.scrollTo({ top: prevY, behavior: 'instant' });
    }
    const hid = Hidden.list.map(id => byId[id]).filter(Boolean);
    hiddenList.hidden = !hid.length;
    if (hid.length) {
      $('summary', hiddenList).textContent = `Скрытые практики: ${hid.length}`;
      $('ul', hiddenList).innerHTML = hid.map(p => `<li><span>${esc(p.title)}</span><button class="link-btn" type="button" data-unhide="${p.id}">Вернуть</button></li>`).join('');
    }
  }
  function bindShelves() {
    shelvesEl.addEventListener('click', e => {
      const more = e.target.closest('[data-all-more]');
      if (more) {
        const list = shelfList().find(s => s.key === 'all').list;
        const grid = $('#shelfPanel .grid-res');
        const count = grid.children.length;
        allVisibleCount = count + ALL_PREVIEW_COUNT;
        grid.insertAdjacentHTML('beforeend', list.slice(count, allVisibleCount).map((p, i) => cardHTML(p, count + i)).join(''));
        const first = grid.children[count]?.querySelector('.pcard');
        if (first) first.focus({ preventScroll: true });
        if (grid.children.length >= list.length) more.closest('.shelf-more').remove();
        return;
      }
      const t = e.target.closest('[data-shelf]'); if (!t) return;
      catalogEnv.shelf = t.dataset.shelf; renderShelves(false);
      const panel = $('#shelfPanel'); if (panel) panel.animate([{ opacity: .3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    });
    shelvesEl.addEventListener('keydown', e => {
      if (!e.target.matches('[role="tab"]') || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const tabs = $$('[role="tab"]', shelvesEl), i = tabs.indexOf(e.target);
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      catalogEnv.shelf = n.dataset.shelf; renderShelves(false); $(`#tab-${catalogEnv.shelf}`).focus();
    });
  }
  function matchPractices(q = pick) {
    const { Fav, Hidden } = catalogEnv;
    return sortPractices(PRACTICES.filter(p => {
      if (Hidden.has(p.id)) return false;
      if (q.include?.includes(p.id)) return true;
      if (q.text && !matchesSearch(p, q.text)) return false;

      if ((q.feel.length || q.want.length) && !q.feel.some(f => p.feel[f]) && !q.want.some(w => p.want.includes(w))) return false;
      if (q.kinds.length && !q.kinds.some(k => p.shelves.includes(k))) return false;
      if (p.min > q.time) return false;
      if (q.quiet && !p.quiet) return false;
      if (q.fav && !Fav.has(p.id)) return false;
      return true;
    }));
  }
  function renderPick() {
    if (!pick.active) { pickResult.innerHTML = ''; shelvesEl.hidden = false; return; }
    const list = matchPractices();
    const n = list.length;
    shelvesEl.hidden = true;
    pickResult.innerHTML = `<div class="res-head"><p>${n ? `Подходит ${n} ${plural(n, ['практика', 'практики', 'практик'])}${pick.text ? ` по запросу «${esc(pick.text)}»` : ''}` : pick.text ? 'Ничего не нашлось' : 'Под такой выбор пока ничего нет'}</p>
      <div style="display:flex;gap:14px"><button class="link-btn" type="button" data-pick-edit>Изменить</button><button class="link-btn" type="button" data-pick-reset>Показать все полки</button></div></div>
      ${n ? `<ul class="grid-res">${list.map(cardHTML).join('')}</ul>` : (pick.text ? '<div class="res-empty">Попробуй другое слово или убери часть условий.</div>' : '<div class="res-empty">Попробуй убрать пару условий — например, время или «незаметно».</div>')}`;
    $('[data-pick-reset]', pickResult).addEventListener('click', () => { Object.assign(pick, { feel: [], want: [], kinds: [], time: 99, quiet: false, fav: false, active: false, include: [], text: '' }); renderPick(); });
    $('[data-pick-edit]', pickResult).addEventListener('click', openPicker);
  }
  function applyPick(q) { Object.assign(pick, { feel: [], want: [], kinds: [], time: 99, quiet: false, fav: false, include: [], text: '' }, q, { active: true }); renderPick(); catalogEnv.scrollToResults(); }
  function openPicker() {
    const { Fav } = catalogEnv;
    const draft = { feel: pick.feel.slice(), want: pick.want.slice(), kinds: pick.kinds.slice(), time: pick.time, quiet: pick.quiet, fav: pick.fav, text: pick.text || '' };
    const has = (arr, key) => PRACTICES.some(p => arr(p, key));
    const feel = FEEL.filter(([k]) => has((p, x) => p.feel[x], k));
    const want = WANT.filter(([k]) => has((p, x) => p.want.includes(x), k));
    const kinds = DO.filter(([k]) => has((p, x) => p.shelves.includes(x), k));
    const chips = (list, grp) => list.map(([k, n]) => `<button class="chip" type="button" data-g="${grp}" data-k="${k}" aria-pressed="${draft[grp].includes(k)}">${esc(n)}</button>`).join('');
    const groups = (list, grp) => PICKER_GROUPS[grp].map(([title, keys]) => {
      const options = keys.map(k => list.find(x => x[0] === k)).filter(Boolean);
      return options.length ? `<div class="picker-group"><h3>${esc(title)}</h3><div class="seg">${chips(options, grp)}</div></div>` : '';
    }).join('');
    const section = (title, list, grp, note = '') => `<section class="picker-section${grp === 'feel' ? ' expanded' : ''}" data-picker-section="${grp}">
      <h3 class="picker-heading"><button class="picker-toggle" type="button" id="picker-${grp}-toggle" aria-expanded="${grp === 'feel'}" aria-controls="picker-${grp}-panel">
        <span>${esc(title)}<span class="picker-selected" data-picker-selected="${grp}" hidden></span></span><span class="picker-chevron" aria-hidden="true">${ICON.next}</span>
      </button></h3>
      <div class="picker-panel" id="picker-${grp}-panel" role="region" aria-labelledby="picker-${grp}-toggle"${grp === 'feel' ? '' : ' inert aria-hidden="true"'}><div class="picker-panel-inner">
        ${note ? `<p class="picker-note">${esc(note)}</p>` : ''}${groups(list, grp)}
      </div></div></section>`;
    let sectionFrame = null;
    let pickerKeydown = null, stopSectionScroll = null;
    const returnFocus = document.activeElement;
    openPop('Подобрать практику', `
      <div class="picker-scroll">
      <div class="pop-block picker-search"><label class="pop-label" for="pickText">Найти практику</label><input class="field field-line" id="pickText" type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Например: тревога, сон"></div>
      <p class="picker-hint">Можно выбрать несколько вариантов.</p>
      ${section('Что ты чувствуешь сейчас?', feel, 'feel')}
      ${section('Чего сейчас хочется?', want, 'want')}
      ${section('Чем хочешь заняться?', kinds, 'kinds', 'Если нет предпочтений, можно ничего не выбирать')}
      <div class="pop-block picker-time"><span class="pop-label">Сколько есть времени</span><div class="seg">
        ${[[2, 'Пара минут'], [5, 'Минут пять'], [99, 'Не спешу']].map(([v, n]) => `<button type="button" data-t="${v}" aria-pressed="${draft.time === v}">${n}</button>`).join('')}</div></div>
      <div class="pop-block">
        <label class="switch"><input type="checkbox" data-quiet ${draft.quiet ? 'checked' : ''}><span class="track" aria-hidden="true"></span><span>Я среди людей, нужно незаметно</span></label>
        ${Fav.list.length ? `<label class="switch"><input type="checkbox" data-onlyfav ${draft.fav ? 'checked' : ''}><span class="track" aria-hidden="true"></span><span>Только избранное</span></label>` : ''}
      </div></div>
      <div class="pop-foot"><button class="btn btn-primary btn-wide" type="button" data-show></button></div>`,
      p => {
        p.classList.add('picker');
        const scroller = $('.picker-scroll', p);
        const head = $('.pop-head', p), close = $('[data-pop-close]', head);
        p.prepend(close);
        scroller.prepend(head);
        scroller.scrollTop = 0;
        stopSectionScroll = () => { cancelAnimationFrame(sectionFrame); sectionFrame = null; };
        scroller.addEventListener('wheel', stopSectionScroll, { passive: true });
        scroller.addEventListener('touchstart', stopSectionScroll, { passive: true });
        pickerKeydown = e => {
          if (e.key !== 'Tab') return;
          stopSectionScroll();
          const controls = [close, ...$$('button:not(:disabled), input:not(:disabled)', p).filter(el => el !== close && !el.closest('[inert]'))];
          const first = controls[0], last = controls[controls.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus({ preventScroll: true }); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus({ preventScroll: true }); }
        };
        p.addEventListener('keydown', pickerKeydown);
        const updateSelected = () => {
          for (const [grp, list] of [['feel', feel], ['want', want], ['kinds', kinds]]) {
            const summary = $(`[data-picker-selected="${grp}"]`, p);
            summary.textContent = list.filter(([k]) => draft[grp].includes(k)).map(([, n]) => n).join(' · ');
            summary.hidden = !summary.textContent;
          }
        };
        $$('.picker-toggle', p).forEach(b => b.addEventListener('click', () => {
          cancelAnimationFrame(sectionFrame);
          const opening = b.getAttribute('aria-expanded') !== 'true';
          const anchor = b.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
          $$('.picker-section', p).forEach(s => {
            const toggle = $('.picker-toggle', s), panel = $('.picker-panel', s);
            const expanded = opening && toggle === b;
            toggle.setAttribute('aria-expanded', String(expanded));
            panel.toggleAttribute('inert', !expanded);
            panel.setAttribute('aria-hidden', String(!expanded));
            s.classList.toggle('expanded', expanded);
          });
          const start = performance.now();
          const holdPosition = now => {
            if (!p.classList.contains('picker') || !p.classList.contains('open')) return;
            const delta = b.getBoundingClientRect().top - scroller.getBoundingClientRect().top - anchor;
            if (Math.abs(delta) > .5) scroller.scrollTop += delta;
            if (now - start < 360) sectionFrame = requestAnimationFrame(holdPosition);
            else sectionFrame = null;
          };
          sectionFrame = requestAnimationFrame(holdPosition);
        }));
        const show = $('[data-show]', p);
        const upd = () => { const n = matchPractices(draft).length; show.textContent = n ? `Показать ${n}` : 'Ничего не нашлось'; show.disabled = !n; };
        $$('[data-g]', p).forEach(b => b.addEventListener('click', () => {
          const arr = draft[b.dataset.g], k = b.dataset.k, i = arr.indexOf(k);
          if (i < 0) arr.push(k); else arr.splice(i, 1);
          b.setAttribute('aria-pressed', String(i < 0)); updateSelected(); upd();
        }));
        const textField = $('#pickText', p);
        textField.value = draft.text;
        textField.addEventListener('input', () => { draft.text = textField.value.trim(); upd(); });
        textField.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!show.disabled) show.click(); } });
        $$('[data-t]', p).forEach(b => b.addEventListener('click', () => { draft.time = +b.dataset.t; $$('[data-t]', p).forEach(x => x.setAttribute('aria-pressed', String(x === b))); upd(); }));
        $('[data-quiet]', p).addEventListener('change', e => { draft.quiet = e.target.checked; upd(); });
        const of = $('[data-onlyfav]', p); if (of) of.addEventListener('change', e => { draft.fav = e.target.checked; upd(); });
        show.addEventListener('click', () => closePop(false, () => applyPick(draft)));
        updateSelected(); upd();
      }, () => {
        cancelAnimationFrame(sectionFrame);
        if (pickerKeydown) pop.removeEventListener('keydown', pickerKeydown);
        if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      }, true);
  }
  function initCatalog() {
    const { Fav, Hidden } = catalogEnv;
    bindShelves();
    document.addEventListener('click', e => {
      const f = e.target.closest('[data-fav]');
      if (f && byId[f.dataset.fav]) {
        afterListChange(Fav.toggle(f.dataset.fav), () => { if (Fav.has(f.dataset.fav)) catalogEnv.vib(12); });
        return;
      }
      const u = e.target.closest('[data-unhide]');
      if (u) afterListChange(Hidden.set(u.dataset.unhide, false), () => toast('Снова будем предлагать эту практику.'));
    });
    Fav.on(() => { renderShelves(true); if (pick.active) renderPick(); });
    Hidden.on(() => { renderShelves(true); if (pick.active) renderPick(); });
    $('#pickerBtn').addEventListener('click', openPicker);
    renderShelves();
    if (matchMedia('(pointer: fine)').matches) {
      let drag = null;
      document.addEventListener('pointerdown', e => {
        const el = e.target.closest('.tabs, .row');
        if (!el || e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
        drag = { el, x: e.clientX, left: el.scrollLeft, moved: false };
      });
      addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 5 && !drag.moved) { drag.moved = true; drag.el.classList.add('dragging'); }
        if (drag.moved) drag.el.scrollLeft = drag.left - dx;
      });
      addEventListener('pointerup', () => {
        if (!drag) return;
        const d = drag; drag = null; d.el.classList.remove('dragging');
        if (d.moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, { capture: true }), 50); }
      });
      document.addEventListener('wheel', e => {
        const el = e.target.closest('.tabs, .row');
        if (!el || Math.abs(e.deltaX) > Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return;
        const max = el.scrollWidth - el.clientWidth;
        if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;
        e.preventDefault(); el.scrollLeft += e.deltaY;
      }, { passive: false });
    }
  }

  const appList = key => idList(key, { load: () => jget(key, []), save: v => jset(key, v) });
  const Fav = appList('vdoh-fav');
  const Hidden = appList('vdoh-hidden');

  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const diaryDate = k => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10), 12);
  const diaryValidDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k || '') && dayKey(diaryDate(k)) === k;
  const diaryLabel = (k, full = false) => diaryDate(k).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', ...(full ? { year: 'numeric', weekday: 'long' } : {}) });
  const diaryWeekday = k => diaryDate(k).toLocaleDateString('ru-RU', { weekday: 'long' });
  const diaryNumber = (v, min, max) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && Number.isFinite(+v) && +v >= min && +v <= max;
  const diaryURL = k => '/moe/diary/' + k + '/';
  const DIARY_SEED_KEY = 'vdoh-diary-seed';

  const AVA = '<span class="msg-ava" aria-hidden="true"><svg><use href="#ava"/></svg></span>';
  const botMsg = (html, cont, cls = '') => `<div class="msg${cont ? ' cont' : ''}">${AVA}<div class="bubble ${cls}">${html}</div></div>`;
  function recItemsHTML(items) {
    return `<ul class="rec-list">${items.map(r => {
      const inner = `
      <svg class="rec-glyph glyph" viewBox="0 0 56 56" aria-hidden="true">${r.glyph}</svg>
      <span><span class="rec-name">${esc(r.title)}</span><span class="rec-why">Помогает, ${esc(r.why)}</span></span>
      <span class="rec-time">${esc(r.time)}</span>`;
      return `<li>${r.href ? `<a class="rec" href="${esc(r.href)}" data-rec="${esc(r.id)}">${inner}</a>` : `<button class="rec" type="button" data-rec="${esc(r.id)}">${inner}</button>`}</li>`;
    }).join('')}</ul>`;
  }

  const testEnv = {
    show() {},
    changed() {},
    help() {},
    hidden: () => false,
    practice: () => null,
    bindRecs() {},
    isOpen: () => true
  };

  let testTab = 'all';
  catalogEnv.Fav = Fav;
  catalogEnv.Hidden = Hidden;
  catalogEnv.vib = vib;
  catalogEnv.tests = { list: [...CHECKUPS, ...TEST_ORDER], html: () => testShelfHTML(), after: () => renderTests() };
  $('#shelves').addEventListener('click', e => {
    const filter = e.target.closest('[data-ttab]');
    if (filter) { testTab = filter.dataset.ttab; renderTests(); }
  });

  function goTests() {
    pick.active = false; renderPick();
    catalogEnv.shelf = 'tests'; renderShelves();
    scrollToId('practices', '#tab-tests');
  }
  catalogEnv.scrollToResults = () => scrollToId('practices');
  initCatalog();

  const moodEl = $('#mood'), moodCanvas = $('#moodCanvas'), moodPt = $('#moodPt'), moodWords = $('#moodWords'), moodOut = $('#moodOut');
  const M = { pt: null, committed: false, words: new Set(), long: false, shown: false, dragging: false };
  const quadOf = (x, y) => (y < .5 ? 't' : 'b') + (x < .5 ? 'l' : 'r');

  (function particles() {
    const ctx = moodCanvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, visible = true;
    const N = 110;
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.28, s: Math.random() }));
    const resize = () => {
      const r = moodEl.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
      moodCanvas.width = Math.round(W * dpr); moodCanvas.height = Math.round(H * dpr);
    };
    new ResizeObserver(resize).observe(moodEl);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { threshold: 0 }).observe(moodEl);
    const colors = () => {
      if (!moodTheme.colors) { const cs = getComputedStyle(root); moodTheme.colors = { ink: cs.getPropertyValue('--ink').trim(), ultra: cs.getPropertyValue('--ultra').trim() }; }
      return moodTheme.colors;
    };
    loop((dt, now) => {
      if (!visible || !W) return;
      const c = colors();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        const e = 1 - p.y, pl = p.x;
        const speed = .012 + .11 * e * e;
        const jitter = .6 + (1 - pl) * e * 16;
        p.a += (Math.random() - .5) * jitter * dt + (pl > .5 ? Math.sin(now * .4 + p.s * 9) * .6 * dt : 0);
        let vx = Math.cos(p.a) * speed, vy = Math.sin(p.a) * speed;
        vy += (1 - pl) * (1 - e) * .018;
        if (M.pt && M.committed) {
          const dx = M.pt.x - p.x, dy = M.pt.y - p.y, d = Math.hypot(dx, dy);
          if (d < .22 && d > .02) { vx += dx / d * .012; vy += dy / d * .012; }
        }
        p.x += vx * dt; p.y += vy * dt;
        if (p.x < 0) p.x += 1; if (p.x > 1) p.x -= 1; if (p.y < 0) p.y += 1; if (p.y > 1) p.y -= 1;
        const near = M.pt && Math.hypot(M.pt.x - p.x, M.pt.y - p.y) < .2;
        const tw = pl > .5 && e > .5 ? .6 + .6 * Math.abs(Math.sin(now * 3 + p.s * 20)) : 1;
        ctx.globalAlpha = near ? .9 : .32 + .2 * p.s;
        ctx.fillStyle = near ? c.ultra : c.ink;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, (1.3 + p.s * 1.6 + pl * .6) * tw, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  })();

  function placePoint(x, y) {
    M.pt = { x: clamp01(x), y: clamp01(y) };
    moodEl.classList.add('picked');
    moodPt.style.transform = '';
    moodPt.style.left = (M.pt.x * 100) + '%';
    moodPt.style.top = (M.pt.y * 100) + '%';
    const q = quadOf(M.pt.x, M.pt.y);
    $$('.mood-q', moodEl).forEach(el => el.classList.toggle('on', el.classList.contains(q)));
  }
  function spawnWords() {
    const q = quadOf(M.pt.x, M.pt.y);
    M.words = new Set([...M.words].filter(w => MOOD[q].words.some(x => x[0] === w)));
    const list = MOOD[q].words;
    moodWords.innerHTML = list.map((w, k) => `<button class="word" type="button" data-w="${esc(w[0])}" aria-pressed="${M.words.has(w[0])}" style="--r:${(Math.random() * 14 - 7).toFixed(1)}deg;--k:${k}">${esc(w[0])}</button>`).join('');

    const W = moodEl.clientWidth, H = moodEl.clientHeight, px = M.pt.x * W, py = M.pt.y * H;
    const taken = [{ x: px - 22, y: py - 22, w: 44, h: 44 }];
    $$('.mood-q', moodEl).forEach(l => taken.push({ x: l.offsetLeft - 4, y: l.offsetTop - 4, w: l.offsetWidth + 8, h: l.offsetHeight + 8 }));
    const hit = r => taken.some(t => r.x < t.x + t.w + 6 && r.x + r.w + 6 > t.x && r.y < t.y + t.h + 5 && r.y + r.h + 5 > t.y);
    $$('.word', moodWords).forEach(b => {
      const w = b.offsetWidth + 4, h = b.offsetHeight + 4;
      let spot = null;
      const a0 = Math.random() * 6.283;
      for (let r = 34; r < Math.max(W, H) && !spot; r += 10) {
        for (let i = 0; i < 28; i++) {
          const a = a0 + i / 28 * 6.283;
          const cx = px + Math.cos(a) * r * 1.25, cy = py + Math.sin(a) * r * .8;
          const rect = { x: cx - w / 2, y: cy - h / 2, w, h };
          if (rect.x < 8 || rect.y < 8 || rect.x + w > W - 8 || rect.y + h > H - 8) continue;
          if (!hit(rect)) { spot = rect; break; }
        }
      }
      if (!spot) { b.remove(); return; }
      taken.push(spot);
      b.style.left = (spot.x + spot.w / 2) + 'px';
      b.style.top = (spot.y + spot.h / 2) + 'px';
    });
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.word', moodWords).forEach(b => b.classList.add('in'))));
  }
  moodWords.addEventListener('pointerdown', e => { if (e.target.closest('.word')) e.stopPropagation(); });
  moodWords.addEventListener('click', e => {
    const b = e.target.closest('.word'); if (!b) return;
    const w = b.dataset.w, on = !M.words.has(w);
    if (on) M.words.add(w); else M.words.delete(w);
    b.setAttribute('aria-pressed', String(on));
    if (on) vib(10);
    hideWordTip(true);
    renderMoodOut();
  });

  const posFromEvent = e => { const r = moodEl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  moodEl.addEventListener('pointerdown', e => {
    if (e.target.closest('.word')) return;
    M.dragging = true;
    try { moodEl.setPointerCapture(e.pointerId); } catch (x) {}
    moodWords.innerHTML = '';
    placePoint(...posFromEvent(e));
  });
  moodEl.addEventListener('pointermove', e => { if (M.dragging) placePoint(...posFromEvent(e)); });
  const commit = () => {
    if (!M.pt) return;
    M.committed = true;
    vib(18);
    spawnWords();
    renderMoodOut();
    setTimeout(showWordTip, 700);
  };
  moodEl.addEventListener('pointerup', () => { if (!M.dragging) return; M.dragging = false; commit(); });

  const wordTip = $('#wordTip');
  const showWordTip = () => {
    if (store.get('vdoh-tip-words') === '1' || !wordTip) return;
    wordTip.hidden = false; wordTip.classList.remove('in'); void wordTip.offsetWidth; wordTip.classList.add('in');
  };
  const hideWordTip = remember => { if (!wordTip || wordTip.hidden) return; wordTip.hidden = true; if (remember) store.set('vdoh-tip-words', '1'); };
  if (wordTip) $('[data-tip-ok]', wordTip).addEventListener('click', () => hideWordTip(true));
  moodEl.addEventListener('pointercancel', () => { M.dragging = false; });
  moodEl.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-.06, 0], ArrowRight: [.06, 0], ArrowUp: [0, -.06], ArrowDown: [0, .06] }[e.key];
    if (d) { e.preventDefault(); const p = M.pt || { x: .5, y: .5 }; moodWords.innerHTML = ''; placePoint(p.x + d[0], p.y + d[1]); }
    if ((e.key === 'Enter' || e.key === ' ') && M.pt) { e.preventDefault(); commit(); }
  });

  function moodWeights() {
    const { x, y } = M.pt;
    const w = { tl: (1 - x) * (1 - y), tr: x * (1 - y), bl: (1 - x) * y, br: x * y };
    const k = Math.min(1, Math.hypot(x - .5, y - .5) * 2.4);
    const feel = {};
    Object.entries(w).forEach(([q, a]) => Object.entries(MOOD[q].feel).forEach(([f, v]) => { feel[f] = (feel[f] || 0) + a * v * (.4 + k); }));
    const q = quadOf(x, y);
    const picked = [];
    M.words.forEach(word => { const hit = MOOD[q].words.find(z => z[0] === word); if (hit && hit[1]) { feel[hit[1]] = (feel[hit[1]] || 0) + 2; picked.push(hit[1]); } });
    return { feel, q, k, picked };
  }
  function moodSay({ q, k, picked }) {
    if (picked.includes('lonely')) return MOOD_SAY.lonely;
    if (picked.includes('fog')) return MOOD_SAY.fog;
    if (picked.some(f => f === 'thoughts' || f === 'overload')) return MOOD_SAY.head;
    if (k < .3) return MOOD_SAY.mid;
    return MOOD_SAY[{ tl: 'tense', bl: 'low', tr: 'up', br: 'calm' }[q]];
  }
  function renderMoodOut() {
    if (!M.pt) return;
    const W = moodWeights();
    const say = moodSay(W);
    const sos = M.pt.x < .2 && M.pt.y < .2;
    const longTest = W.q === 'tl' ? 'anxiety' : W.q === 'bl' ? 'depression' : 'stress';
    const topFeel = Object.entries(W.feel).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
    moodOut.hidden = false;
    moodOut.classList.toggle('still', M.shown);
    moodOut.innerHTML = `<div class="chat">
      ${botMsg(esc(say.title), false, 'big')}
      ${botMsg(esc(say.phrase), true)}
      ${sos ? botMsg('Если сейчас накрывает очень сильно — начни с этого: <a class="link-btn" href="/esli-nakrylo/">Если накрыло</a>', true) : ''}
    </div>
    <div class="mood-more">
      <button class="btn btn-ghost" type="button" data-all>Показать подходящие практики</button>
      <button class="chip" type="button" data-long aria-pressed="${M.long}">Так уже больше двух недель</button>
      <button class="chip" type="button" data-to-diary>Записать в дневник</button>
    </div>
    ${M.long ? `<div class="chat" style="margin-top:12px">${botMsg(`Когда состояние держится неделями, полезно посмотреть на него внимательнее. Можно пройти тест «${esc(TESTS[longTest].title)}» — он займёт пару минут. И стоит рассказать об этом психологу или психотерапевту: с этим не нужно оставаться один на один.`)}
      <div style="margin-left:42px"><a class="btn btn-ink" href="/testy/${TESTS[longTest].slug}/">Пройти тест</a></div></div>` : ''}`;
    M.shown = true;
    $('[data-all]', moodOut).addEventListener('click', () => applyPick({ feel: topFeel }));
    $('[data-long]', moodOut).addEventListener('click', () => { M.long = !M.long; renderMoodOut(); });
    $('[data-to-diary]', moodOut).addEventListener('click', () => { try { sessionStorage.setItem(DIARY_SEED_KEY, JSON.stringify({ m: Math.max(-3, Math.min(3, Math.round((M.pt.x - .5) * 7))), ownFeeling: [...M.words].join(', ') })); } catch (e) {} location.assign(diaryURL(dayKey()) + 'edit/'); });
  }

  const Results = {
    all() {
      const r = jget('vdoh-results', {}), out = {};
      for (const k in r) if (Array.isArray(r[k])) out[k] = r[k].filter(isObj).map(x => ({ t: +x.t || 0, v: +x.v })).filter(x => Number.isFinite(x.v));
      return out;
    },
    last(key) { const l = this.all()[key]; return Array.isArray(l) && l.length ? l[l.length - 1] : null; },
    list(key) { return (this.all()[key] || []).sort((a, b) => a.t - b.t); },
    add(key, v, replace = false) {
      const a = this.all(), list = Array.isArray(a[key]) ? a[key].slice() : [];
      if (list.length >= 12) {
        if (!replace) return 0;
        const oldest = list.reduce((a,x,i)=>x.t<list[a].t?i:a,0); list.splice(oldest,1);
      }
      const t = Math.max(Date.now(), ...list.map(x => x.t + 1));
      list.push({t,v});a[key]=list;return jset('vdoh-results',a) ? t : 0;
    },
    remove(key, t) {
      const a = this.all(), list = a[key] || [], i = list.findIndex(x => x.t === t);
      if (i < 0) return null;
      const [item] = list.splice(i, 1);
      if (list.length) a[key] = list; else delete a[key];
      return jset('vdoh-results', a) ? item : null;
    },
    restore(key, item) {
      const a = this.all(), list = a[key] || [];
      if (list.length >= 12 || list.some(x => x.t === item.t)) return false;
      a[key] = [...list, item].sort((x, y) => x.t - y.t);
      return jset('vdoh-results', a);
    }
  };
  const RESULT_LIMIT_TEXT = 'Достигнут лимит результатов этого теста. Заменить старейший результат новым?';
  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function resultChartHTML(key, nowT, width) {
    const T = TESTS[key], list = Results.list(key).slice(-12);
    if (list.length < 2) return '';
    const W = Math.max(260, Math.round(width || 350)), top = 24, bot = 150, slot = (W - 8) / list.length, bw = Math.min(18, slot * .6);
    const bars = list.map((x, i) => {
      const cx = 4 + slot * (i + .5), h = Math.max(2, (bot - top) * clamp01(x.v / T.max)), d = new Date(x.t), now = x.t === nowT ? ' now' : '';
      return `<rect class="thist-bar${now}" x="${(cx - bw / 2).toFixed(1)}" y="${(bot - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4"/><text class="thist-val${now}" x="${cx.toFixed(1)}" y="${(bot - h - 6).toFixed(1)}" text-anchor="middle">${x.v}</text><text x="${cx.toFixed(1)}" y="${bot + 18}" text-anchor="middle">${d.getDate()}</text><text x="${cx.toFixed(1)}" y="${bot + 33}" text-anchor="middle">${MONTHS_SHORT[d.getMonth()]}</text>`;
    }).join('');
    return `<h3 class="rec-h">Прошлые результаты</h3><p class="thist-note">${T.good ? 'Чем выше столбец, тем лучше самочувствие.' : 'Чем выше столбец, тем тяжелее.'}</p><svg class="thist-chart" viewBox="0 0 ${W} 190" aria-hidden="true"><line class="thist-grid" x1="4" x2="${W - 4}" y1="${bot}" y2="${bot}"/>${bars}</svg><ul class="sr-only">${list.map(x => `<li>${esc(fmtDate(x.t))}: ${x.v} из ${T.max}</li>`).join('')}</ul>`;
  }
  function bindResultHistory(s, key, saved) {
    const box = $('[data-thist]', s), del = $('[data-res-del]', s);
    const sync = () => {
      const on = !!saved.t && Results.list(key).some(x => x.t === saved.t);
      box.innerHTML = resultChartHTML(key, on ? saved.t : 0, box.getBoundingClientRect().width);
      del.hidden = !on;
      $$('[data-res-unsaved]', s).forEach(x => x.hidden = on);
      $$('[data-res-kept]', s).forEach(x => x.hidden = !on);
    };
    sync();
    del.addEventListener('click', async () => {
      if (!await askConfirm('Удалить этот результат?', 'Удалить')) return;
      const item = Results.remove(key, saved.t); if (!item) return;
      sync(); testEnv.changed();
      $('[data-again]', s)?.focus({ preventScroll: true });
      toast('Результат удалён.', { label: 'Отменить', run: () => {
        if (!Results.restore(key, item)) { toast('Не удалось вернуть результат.'); return; }
        if (s.isConnected) sync();
        testEnv.changed();
      } });
    });
  }

  function testShelfHTML() {
    return `<div class="seg ttabs" role="group" aria-label="Что проверить">
      <button type="button" data-ttab="all" aria-pressed="${testTab === 'all'}">Все</button>
      <button type="button" data-ttab="now" aria-pressed="${testTab === 'now'}">Прямо сейчас</button>
      <button type="button" data-ttab="weeks" aria-pressed="${testTab === 'weeks'}">Последние дни</button>
    </div><p class="sec-lead" id="testsLead"></p><ul class="tests" id="testList"></ul>
    <p class="tests-note">Тесты не ставят диагноз и не заменяют специалиста. Ответы считаются прямо в браузере и никуда не отправляются.</p>`;
  }
  function renderTests() {
    const testList = $('#testList');
    if (!testList) return;
    $$('[data-ttab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ttab === testTab)));
    const lead = $('#testsLead');
    lead.textContent = testTab === 'now' ? TEST_LEADS.now : testTab === 'weeks' ? TEST_LEADS.weeks : TEST_LEADS.now + ' ' + TEST_LEADS.weeks;
    const checkups = testTab === 'weeks' ? '' : CHECKUPS.map(id => {
      const p = byId[id], last = id === 'needs' ? Results.last('needs') : null;
      return `<li><a class="tcard" href="${practiceURL(p)}">
        <svg class="glyph" viewBox="0 0 56 56" aria-hidden="true">${GLYPH[id]}</svg>
        <h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
        <span class="tcard-meta">${minutesText(p.min)}</span>
        ${last ? `<span class="tag last">было ${last.v} из 12, ${fmtDate(last.t)}</span>` : ''}</a></li>`;
    }).join('');
    const tests = testTab === 'now' ? '' : TEST_ORDER.map(k => {
      const T = TESTS[k], last = Results.last(k);
      return `<li><a class="tcard" href="/testy/${T.slug}/">
        <svg class="glyph" viewBox="0 0 76 76" aria-hidden="true">${TEST_GLYPH[k]}</svg>
        <h3>${esc(T.title)}</h3><p>${esc(T.blurb)}</p>
        <span class="tcard-meta">${esc(T.meta)}</span>
        ${last ? `<span class="tag last">было ${last.v}, ${fmtDate(last.t)}</span>` : ''}</a></li>`;
    }).join('');
    testList.innerHTML = checkups + tests;
  }

  testEnv.changed = renderTests;

  async function shareLink(url, text) {
    const data = { title: 'Вдох', text, url };
    if (navigator.share) { try { await navigator.share(data); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована. Её можно вставить в любой мессенджер.'); }
    catch (e) { toast('Скопируй ссылку из адресной строки: ' + url); }
  }

  $('#shareBtn').addEventListener('click', () => shareLink(location.origin + '/', 'Здесь можно остановиться и подышать. Подумалось о тебе.'));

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

  setTimeout(() => {
    const due = jget('vdoh-future', []).filter(x => x.at <= Date.now() && !x.seen);
    if (due.length) {
      jset('vdoh-future', jget('vdoh-future', []).map(x => x.at <= Date.now() ? { ...x, seen: true } : x));
      toast('Пришло письмо из прошлого — от тебя же.', { label: 'Прочитать', run: () => location.assign('/moe/saved/future_/') });
    }
  }, 4200);

  function openFromHash() {
    if (location.hash === '#help') openHelpMore();
    if (location.hash === '#tests') goTests();
  }
  openFromHash();
  addEventListener('hashchange', openFromHash);
})();
