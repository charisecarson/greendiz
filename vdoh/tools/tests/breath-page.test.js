const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pageHarness = require('./helpers/page-dom.cjs');
const { bundleInputs, manifest } = require('../build.js');
const root = path.resolve(__dirname, '../../site');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const version = read('sw.js').match(/vdoh-v(\d+)/)[1];

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { PRACTICES, BREATH, PHASE_LABEL };`, site);
const { PRACTICES, BREATH, PHASE_LABEL } = site.api;
const breath = Array.from(PRACTICES).filter(p => p.type === 'breath');
const route = p => `/praktiki/${p.slug}/`;
const exhale = breath.find(p => p.id === 'exhale');
const cyclesOf = k => BREATH[k].cycles || Math.max(1, Math.round(BREATH[k].min * 60 / BREATH[k].seq.reduce((n, x) => n + x[1], 0)));
const clock = sec => { const s = Math.ceil(sec); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const limitOf = k => cyclesOf(k) * BREATH[k].seq.reduce((n, x) => n + x[1], 0);
const phaseAt = (seq, tau) => { let acc = 0; for (let i = 0; i < seq.length; i++) { const [ph, d] = seq[i]; if (tau < acc + d || i === seq.length - 1) return { ph, remain: Math.max(0, d - (tau - acc)) }; acc += d; } };
const elapsedAfter = frames => Math.max(0, frames * 0.05 - 2.4);
const visible = el => { for (let n = el; n && n.getAttribute; n = n.parentNode) if (n.hasAttribute('hidden')) return false; return true; };
const start = (p, options) => { const h = pageHarness(route(p), options); h.click('[data-launch]'); return h; };
const finish = h => { assert(h.until('.practice-body [data-again]'), 'finale'); return h; };

test('the four breath pages are plain pages with their own script and no application template', () => {
  assert.deepEqual(breath.map(p => p.slug), ['dlinnyj-vydoh', 'kvadratnoe-dyhanie', 'dvojnoj-vdoh', 'dyhanie-4-7-8']);
  for (const p of breath) {
    const html = read(`praktiki/${p.slug}/index.html`);
    assert.doesNotMatch(html, /<template\b|app-template|data-scripts|id="sheet"|id="main"/, p.slug);
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map(m => m[1]), [`/js/header.js?v=${version}`, `/js/breath-page.js?v=${version}`], p.slug);
    for (const id of ['toast', 'pop', 'popScrim', 'globalSound', 'themeToggle', 'burger', 'menu']) assert.equal(html.split(`id="${id}"`).length, 2, `${p.slug} ${id}`);
    assert.match(html, /<main class="wrap static-page">\s*<div class="cover cover-hero">/, p.slug);
    assert.match(html, /<footer class="page-foot"><nav class="wrap"[^>]*><div class="foot-main"><a href="\/praktiki\/">Практики<\/a><a href="\/testy\/">Тесты<\/a><a href="\/stati\/">Статьи<\/a><\/div><div class="foot-sub"><a href="\/moe\/">[\s\S]*Моё<\/a><a href="\/o-proekte\/">О проекте<\/a>/, p.slug);
    assert.doesNotMatch(html, /Подробнее|Когда пора обратиться/, p.slug);
    const h = pageHarness(route(p));
    const card = h.$('[data-practice]');
    assert.equal(card.dataset.practice, p.id);
    assert.equal(card.dataset.title, p.title);
    assert.deepEqual(JSON.parse(card.dataset.run), JSON.parse(JSON.stringify({ pattern: p.pattern, noMore: p.noMore, outro: p.outro, doneTitle: p.doneTitle })));
    assert.equal(h.$('h1.sh-h').textContent, p.title);
    assert.deepEqual(h.errors, [], p.slug);
  }
  const other = read('praktiki/tyazhest-i-teplo/index.html');
  assert.ok(other.includes(`src="/js/flow-page.js?v=${version}"`));
  assert.doesNotMatch(other, /breath-page\.js|app-template|entry\.js|practice-page\.js/);
});

test('the page script is bundled from the decoupled player modules only', async () => {
  const m = manifest();
  assert.deepEqual(m.bundles, { 'js/breath-page.js': 'pages/breath-page.js', 'js/praktiki-page.js': 'pages/praktiki-page.js', 'js/testy-page.js': 'pages/testy-page.js', 'js/test-page.js': 'pages/test-page.js', 'js/light-page.js': 'pages/light-page.js', 'js/store-page.js': 'pages/store-page.js', 'js/sos-page.js': 'pages/sos-page.js', 'js/mine-page.js': 'pages/mine-page.js', 'js/flow-page.js': 'pages/flow-page.js' });
  assert.ok(!m.shared.includes('playerSeq'));
  const inputs = await bundleInputs(m.bundles['js/breath-page.js']);
  assert.deepEqual(inputs, ['app/breath/player.js', 'app/breath/settings.js', 'app/breath/views.js', 'app/core/device.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/loop.js', 'app/core/popup.js', 'app/core/ui.js', 'app/practice/done-screen.js', 'app/runners/breath.js', 'audio.js', 'data/breath.js', 'pages/back.js', 'pages/breath-page.js', 'pages/practice-lists.js']);
  const code = read('js/breath-page.js');
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 120000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function openPractice|PRACTICES\b|Квадратное дыхание|vdoh-diary/);
  for (const f of ['index.html', 'moe/index.html', 'praktiki/5-4-3-2-1/index.html', 'testy/trevoga/index.html']) assert.ok(!read(f).includes('breath-page.js'), f);
});

test('the start screen keeps favourites, hiding and sharing without the application', async () => {
  const h = pageHarness(route(exhale), { storage: { 'vdoh-fav': '["other"]' } });
  const fav = h.$('[data-static-fav]'), hide = h.$('[data-static-hide]'), status = h.$('[data-static-status]');
  assert.equal(fav.disabled, false);
  assert.equal(hide.disabled, false);
  assert.equal(h.$('[data-static-share]').disabled, false);
  h.click(fav);
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), ['other', 'exhale']);
  assert.equal(fav.getAttribute('aria-pressed'), 'true');
  assert.equal(fav.getAttribute('aria-label'), 'Убрать из избранного');
  h.click(hide);
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), ['exhale']);
  assert.equal(hide.textContent, 'Предлагать снова');
  assert.equal(status.hidden, false);
  assert.equal(status.textContent, 'Больше ты не увидишь эту практику в подборках. Вернуть её можно в разделе Моё → Управление данными, в списке «Скрытые практики».');
  assert.equal(h.$('[data-static-status] a').getAttribute('href'), '/moe/data/');
  h.click(hide);
  assert.deepEqual(JSON.parse(h.store.get('vdoh-hidden')), []);
  assert.equal(status.textContent, 'Снова будем предлагать эту практику.');
  h.store.set('vdoh-fav', '["other"]'); h.storageEvent();
  assert.equal(fav.getAttribute('aria-pressed'), 'false');
  h.click('[data-static-share]'); await h.settle();
  assert.deepEqual(h.copied, ['https://vdoh-s-kotom.ru/praktiki/dlinnyj-vydoh/']);
  assert.equal(status.textContent, 'Ссылка скопирована. Её можно вставить в любой мессенджер.');
  const native = pageHarness(route(exhale), { share: true });
  native.click('[data-static-share]'); await native.settle();
  assert.deepEqual(JSON.parse(JSON.stringify(native.shared)), [{ title: 'Вдох', text: 'Длинный выдох — практика на «Вдохе».', url: 'https://vdoh-s-kotom.ru/praktiki/dlinnyj-vydoh/' }]);
  assert.deepEqual([...h.errors, ...native.errors], []);
});

test('blocked storage disables list buttons but the practice still starts', () => {
  const h = pageHarness(route(exhale), { blocked: true });
  assert.equal(h.$('[data-static-fav]').disabled, true);
  assert.equal(h.$('[data-static-hide]').disabled, true);
  assert.equal(h.$('[data-static-share]').disabled, false);
  h.click('[data-launch]');
  assert.ok(h.$('.practice-body .bp'));
  assert.deepEqual(h.errors, []);
});

test('a favourite change waits for the shared lock and keeps what was added meanwhile', async () => {
  let run, name;
  const h = pageHarness(route(exhale), { locks: { request(n, fn) { name = n; run = fn; return Promise.resolve(); } } });
  h.click('[data-static-fav]');
  assert.ok(run);
  assert.equal(h.store.get('vdoh-fav'), undefined);
  h.store.set('vdoh-fav', '["other"]'); await run();
  assert.equal(name, 'vdoh-list:vdoh-fav');
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), ['other', 'exhale']);
});

test('Start runs the player inside the page; Back and the back button return to the start screen', () => {
  for (const p of breath) {
    const h = pageHarness(route(p));
    const link = h.$('[data-launch]'), hero = h.$('.cover-hero'), card = h.$('[data-practice]');
    assert.equal(h.$('.practice-stage').hidden, true);
    const e = h.click(link);
    assert.equal(e.defaultPrevented, true, p.id);
    assert.equal(h.context.location.pathname, route(p));
    assert.equal(h.history.length, 2);
    assert.ok(!visible(hero) && !visible(card), p.id);
    assert.ok(visible(h.$('.practice-body .bp')), p.id);
    assert.equal(h.$('.practice-stage .practice-name').hidden, false);
    assert.equal(h.$('.practice-stage .practice-name').textContent, p.title);
    assert.equal(h.$$('.practice-body [data-finish]').length, 1);
    assert.equal(h.$('.practice-back-row [data-practice-back]').textContent, 'Назад');
    assert.equal(h.$('.practice-back-row a'), null);
    for (let i = 0; i < 60; i++) h.frame();
    assert.equal(h.$('.practice-body .bp-phase').textContent, 'Вдох носом', p.id);
    h.history.back();
    assert.ok(visible(hero) && visible(card), p.id);
    assert.equal(h.$('.practice-stage').hidden, true);
    assert.equal(h.$('.practice-body').innerHTML, '');
    assert.equal(h.document.activeElement, link);
    h.frame(); h.frame();
    assert.equal(h.raf.size, 0, 'плеер остановлен');
    h.click(link);
    assert.equal(h.history.length, 2);
    h.click('[data-practice-back]');
    assert.ok(visible(hero));
    assert.equal(h.history.state, null);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('a modified click on Start is left to the browser', () => {
  const h = pageHarness(route(exhale));
  for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
    assert.equal(h.click('[data-launch]', init).defaultPrevented, false);
    assert.equal(h.$('.practice-body .bp'), null);
  }
  assert.equal(h.$('[data-launch]').getAttribute('href'), '/praktiki/dlinnyj-vydoh/');
});

test('the running player shows the rhythm, cycles, phase, count and time of its pattern', () => {
  for (const p of breath) {
    const page = start(p);
    for (let i = 0; i < 70; i++) page.frame();
    const seq = BREATH[p.pattern].seq, at = phaseAt(seq, elapsedAfter(70)), t = sel => page.$(`.practice-body ${sel}`).textContent;
    assert.equal(page.$$('.practice-body .bp-phases span').length, seq.length, p.id);
    assert.equal(t('[data-cycles]'), `1/${cyclesOf(p.pattern)}`, p.id);
    assert.equal(t('[data-time]'), clock(limitOf(p.pattern) - elapsedAfter(70)), p.id);
    assert.equal(t('.bp-phase'), PHASE_LABEL[at.ph], p.id);
    assert.equal(t('.bp-count'), String(Math.ceil(at.remain)), p.id);
    assert.equal(t('.bp-hint'), BREATH[p.pattern].hint[at.ph], p.id);
    assert.deepEqual(page.errors, [], p.id);
  }
});

test('the finale shows the title, outro, felt question, extension and favourite', () => {
  for (const p of breath) {
    const page = finish(start(p));
    const b = sel => page.$(`.practice-body ${sel}`);
    for (const sel of ['.cover-done', '.cover-card .sh-h', '.cover-card .sh-lead', '.cover-card .sh-actions', '[data-again]', '[data-fav]']) assert.ok(b(sel), `${p.id} ${sel}`);
    assert.equal(b('.sh-h').textContent, 'Готово');
    assert.equal(b('.sh-lead').textContent, p.outro);
    assert.equal(Boolean(b('[data-felt-box]')), ['exhale', 'box', 'sigh'].includes(p.id), p.id);
    assert.equal(Boolean(b('[data-extend]')), !p.noMore, p.id);
    assert.equal(page.$('.practice-stage .practice-name').hidden, true);
    assert.equal(page.document.activeElement, b('.sh-h'));
    assert.deepEqual(page.errors, [], p.id);
  }
});

test('the felt answer shows its note', () => {
  const h = finish(start(exhale));
  h.click('.practice-body [data-felt="same"]');
  assert.equal(h.$('[data-felt-note]').textContent, 'Не каждая практика действует сразу. Можно повторить или выбрать другую — телу иногда нужно больше времени.');
  assert.deepEqual(h.$$('[data-felt]').map(x => x.getAttribute('aria-pressed')), ['false', 'true', 'false']);
  h.click('.practice-body [data-felt="up"]');
  assert.equal(h.$('[data-felt-note]').textContent, 'Запомни, что именно помогло: к этому можно вернуться в другой раз.');
  assert.deepEqual(h.$$('[data-felt]').map(x => x.classList.contains('sel')), [true, false, false]);
  assert.equal(h.store.size, 0, 'оценка нигде не сохраняется');
});

test('two more minutes, repeat and the favourite button work on the finale', () => {
  const sigh = breath.find(p => p.id === 'sigh');
  const h = finish(start(sigh));
  const entries = h.history.length;
  assert.equal(h.$('[data-extend]').textContent, 'Ещё две минуты');
  h.click('.practice-body [data-fav]');
  assert.deepEqual(JSON.parse(h.store.get('vdoh-fav')), ['sigh']);
  assert.equal(h.$('.practice-body [data-fav]').textContent, 'Уже в избранном');
  assert.equal(h.$('.practice-body [data-fav]').disabled, true);
  assert.equal(h.$('[data-static-fav]').getAttribute('aria-pressed'), 'true');
  h.click('[data-extend]');
  assert.ok(h.$('.practice-body .bp'));
  assert.equal(h.$('[data-extend]'), null);
  let frames = 0;
  while (!h.$('[data-extend]') && frames < 4000) { h.frame(); frames++; }
  assert.ok(frames > 2200 && frames < 2600, 'about 120 s, got ' + frames * 0.05);
  assert.equal(h.$('.practice-body [data-fav]').disabled, true);
  h.click('[data-again]');
  assert.ok(h.$('.practice-body .bp'));
  for (let i = 0; i < 60; i++) h.frame();
  assert.equal(h.$('.practice-body [data-time]').textContent, clock(limitOf(sigh.pattern) - elapsedAfter(60)));
  assert.equal(h.history.length, entries, 'повтор и продление не добавляют шагов истории');
  h.history.back();
  assert.ok(visible(h.$('.cover-hero')));
  assert.equal(h.$('[data-static-fav]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(h.errors, []);
  const relax = finish(start(breath.find(p => p.id === 'relax')));
  assert.equal(relax.$('[data-extend]'), null);
});

test('sound follows the header button and the player button and is saved', () => {
  const h = start(exhale, { audio: true });
  const header = h.$('#globalSound'), own = () => h.$('.practice-body [data-snd]');
  assert.equal(header.getAttribute('aria-pressed'), 'true');
  assert.equal(own().getAttribute('aria-pressed'), 'true');
  assert.equal(h.contexts.length, 1, 'звук готовится по нажатию «Начать»');
  h.click(header);
  assert.equal(h.store.get('vdoh-psound'), '0');
  assert.equal(header.getAttribute('aria-pressed'), 'false');
  assert.equal(header.getAttribute('aria-label'), 'Включить звук');
  assert.equal(own().getAttribute('aria-pressed'), 'false');
  h.click(own());
  assert.equal(h.store.get('vdoh-psound'), '1');
  assert.equal(header.getAttribute('aria-pressed'), 'true');
  assert.equal(own().getAttribute('aria-pressed'), 'true');
  h.click(header); h.click(header);
  assert.equal(h.store.get('vdoh-psound'), '1');
  assert.equal(own().getAttribute('aria-label'), 'Выключить звук');
  assert.deepEqual(h.errors, []);
  const muted = start(exhale, { audio: true, storage: { 'vdoh-psound': '0' } });
  assert.equal(muted.$('.practice-body [data-snd]').getAttribute('aria-pressed'), 'false');
  assert.equal(muted.contexts.length, 0);
  const silent = start(exhale);
  silent.click('#globalSound'); silent.click('#globalSound');
  assert.equal(silent.store.get('vdoh-psound'), '0', 'без звука в браузере сохраняется фактическое состояние');
  assert.equal(silent.$('#toast').textContent, 'Звук недоступен в этом браузере.');
  assert.equal(silent.$('#globalSound').getAttribute('aria-pressed'), 'false');
});

test('the screen stays awake only while the player runs', async () => {
  const h = pageHarness(route(exhale));
  assert.deepEqual(h.wake, []);
  h.click('[data-launch]'); await h.settle();
  assert.deepEqual(h.wake, ['on']);
  h.click('.practice-body [data-finish]'); await h.settle();
  assert.deepEqual(h.wake, ['on', 'off']);
  assert.ok(h.$('.practice-body .cover-done'));
});

test('breath settings open over the page without the rhythm picker and close with Back', () => {
  const h = start(exhale, { vibrate: true });
  h.click('.practice-body [data-set]');
  const pop = h.$('#pop');
  assert.equal(pop.hidden, false);
  assert.equal(h.$('#popTitle').textContent, 'Настройки дыхания');
  assert.equal(h.$$('#pop [data-r]').length, 0);
  assert.ok(!h.$$('.pop-note').some(n => /Дыши мягко/.test(n.textContent)));
  assert.equal(h.$$('#pop [data-z]').length, 10);
  assert.equal(h.$$('#pop [data-s]').length, 5);
  assert.ok(h.$('#pop [data-vib]'));
  assert.equal(h.history.length, 3);
  h.click('#pop [data-z="wave"]');
  assert.equal(h.store.get('vdoh-viz'), 'wave');
  assert.equal(h.$('.practice-body [data-v="wave"]').hasAttribute('hidden'), false);
  assert.equal(h.$('.practice-body [data-char]').hidden, true);
  h.history.back();
  assert.ok(!pop.classList.contains('open'));
  assert.ok(h.$('.practice-body .bp'), 'практика продолжается');
  assert.ok(!h.document.documentElement.classList.contains('lock'));
  h.click('.practice-body [data-set]');
  h.click('#pop [data-pop-close]');
  assert.equal(h.history.state?.vdohPage, 'practice');
  h.history.back();
  assert.ok(visible(h.$('.cover-hero')));
  assert.deepEqual(h.errors, []);
});

test('the character switch stays on the breath pages', () => {
  const h = start(exhale);
  const sw = h.$('.practice-body [data-char]');
  assert.equal(sw.getAttribute('aria-label'), 'Показать человека');
  assert.ok(h.$('.practice-body .bp-cat'));
  h.click(sw);
  assert.equal(h.store.get('vdoh-char'), 'girl');
  assert.equal(sw.getAttribute('aria-label'), 'Показать кота');
});

test('the header keeps working on the page: theme and menu', () => {
  const h = start(exhale);
  h.click('#themeToggle');
  assert.equal(h.store.get('vdoh-theme'), 'dark');
  h.click('#burger');
  assert.ok(h.$('#menu').classList.contains('open'));
  h.click('#burger');
  assert.ok(!h.$('#menu').classList.contains('open'));
  assert.ok(h.$('.practice-body .bp'));
  assert.deepEqual(h.errors, []);
});

test('the service worker precaches the page script and the stylesheet lays out the stage', () => {
  assert.ok(read('sw.js').includes('"/js/breath-page.js":['));
  const css = read('css/style.css');
  assert.match(css, /\.practice-stage \{ display: flex; flex-direction: column; min-height: calc\(100dvh - 60px - env\(safe-area-inset-top, 0px\)\); padding-bottom: calc\(28px \+ env\(safe-area-inset-bottom, 0px\)\); \}/);
  assert.match(css, /\.practice-body \{ flex: 1 0 auto; display: flex; flex-direction: column; \}/);
  assert.doesNotMatch(css, /prefers-reduced-motion[^{]*\{[^}]*\.practice-stage/);
});
