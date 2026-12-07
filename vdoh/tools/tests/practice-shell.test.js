const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');
const { bundle, bundleInputs, manifest } = require('../build.js');
const SRC = path.resolve(__dirname, '../../src');
const m = manifest();
const parts = m.scripts['js/app.js'].parts;
const SHELL = ['app/shell/state.js', 'app/shell/view.js', 'app/shell/steps.js'];
const OLD = ['practiceBack', 'practiceNavigation', 'practiceStepBack', 'privacyOwner', 'restoringSheet', 'sheetDepth', 'sheetOriginY', 'entryId', 'mineOpen', 'diaryEditor', 'diarySeed', 'moodColors', 'minePath', 'flowStart', 'startSeed'];
const FREE = ['app/practice/rating.js', 'app/tests/run.js', ...['bodymap', 'butterfly', 'circle', 'cocoon', 'compass', 'draw', 'dump', 'flow', 'focus', 'gps', 'ground', 'jar', 'leaves', 'letter', 'needs', 'pmr', 'ret', 'shuffle', 'steps', 'tasksort', 'values', 'voice', 'wave', 'wheel'].map(r => `app/runners/${r}.js`)];
const COUPLED = /^app\/(home|sheet)\/|^app\/mine\/(?!(kit|valid|dates)\.js$)|^app\/tests\/shelf\.js$|^app\/core\/(history|router|menu|lists|theme|install|popup-history)\.js$|^app\/practice\/open\.js$|^app\/runners\/index\.js$/;
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);
const imports = file => [...fs.readFileSync(path.join(SRC, file), 'utf8').matchAll(/^import \{[^}]*\} from '([^']+)';$/gm)].map(x => path.posix.join(path.posix.dirname(file), x[1]));

test('shell variables are state objects, not shared lets', () => {
  assert.deepEqual(m.shared, []);
  for (const file of walk(SRC)) {
    const code = fs.readFileSync(file, 'utf8');
    for (const name of OLD) assert.doesNotMatch(code, new RegExp(`(?<![.\\w$])${name}\\b`), `${path.relative(SRC, file)}: ${name}`);
  }
  const state = fs.readFileSync(path.join(SRC, 'app/shell/state.js'), 'utf8');
  assert.doesNotMatch(state, /^import /m);
  const sandbox = {};
  vm.runInNewContext(state.replace(/^export /gm, '') + ';this.out = { shell, trail, views: sheetViews instanceof Map };', sandbox);
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.out)), { shell: { nav: null, back: null, stepBack: null, privacy: null, exit: null, scroller: null }, trail: { entry: 0, depth: 0, restoring: false, originY: 0 }, views: true });
  const ui = fs.readFileSync(path.join(SRC, 'app/core/ui.js'), 'utf8');
  assert.doesNotMatch(ui, /sheetOpen|export const ui\b/);
  for (const file of walk(SRC)) assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /\bui\.sheetOpen\b/, path.relative(SRC, file));
});

test('the practice shell is bundled without the rest of the application', async () => {
  const inputs = await bundleInputs('app/shell/steps.js');
  assert.deepEqual(inputs, ['app/breath/views.js', 'app/core/device.js', 'app/core/dom.js', 'app/core/format.js', 'app/core/icons.js', 'app/core/ui.js', 'app/shell/state.js', 'app/shell/steps.js', 'app/shell/view.js', 'audio.js', 'data/breath.js']);
  for (const f of inputs) assert.doesNotMatch(f, COUPLED, f);
  for (const f of SHELL) for (const from of imports(f)) assert.doesNotMatch(from, COUPLED, `${f} → ${from}`);
  for (const f of SHELL) assert.ok(!parts.includes(f), `${f} не входит в js/app.js`);
  const code = await bundle({ entryPoints: ['app/shell/steps.js'] });
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  new vm.Script(code);
  assert.ok(code.length < 40000, `размер ${code.length}`);
  assert.doesNotMatch(code, /function openSheet|function closeSheet|function openPractice|function openMine|function showHome|heroPlayer|vdoh-diary|const RUNNERS/);
});

test('the application has no window: the home script carries no shell, runners or practice screens', () => {
  for (const gone of ['app/sheet/sheet.js', 'app/practice/open.js', 'app/runners/index.js']) assert.equal(fs.existsSync(path.join(SRC, gone)), false, gone);
  const app = fs.readFileSync(path.join(SRC, '../site/js/app.js'), 'utf8');
  assert.doesNotMatch(app, /function openSheet|function closeSheet|function openPractice|function openTest|const RUNNERS|function practiceCheckpoint|const sheetViews|\$\('#sheetClose'\)/);
  for (const f of parts) assert.doesNotMatch(f, /^app\/(shell|sheet|runners)\/|^app\/practice\/(open|env|config|controls|done-screen|rating|screens)\.js$|^app\/tests\/run\.js$|^app\/mine\/(kit|valid|base|diary|render|state|import)\.js$/, f);
  const view = fs.readFileSync(path.join(SRC, 'app/shell/view.js'), 'utf8');
  assert.match(view, /exit\.addEventListener\('click', \(\) => shell\.exit\(\)\);/);
  assert.doesNotMatch(view, /exitPractice|closeSheet|location\.reload/);
  for (const page of ['run-page']) assert.match(fs.readFileSync(path.join(SRC, `pages/${page}.js`), 'utf8'), /shell\.exit = /, page);
});

test('runners that need only the shell are bundled without the application', async () => {
  for (const entry of FREE) {
    const inputs = await bundleInputs(entry);
    for (const f of inputs) assert.doesNotMatch(f, COUPLED, `${entry} → ${f}`);
    assert.ok(inputs.includes('app/shell/view.js'), entry);
    new vm.Script(await bundle({ entryPoints: [entry] }));
  }
});

test('neighbouring practices are reached through practiceEnv: the host page fills it with links', async () => {
  assert.deepEqual(await bundleInputs('app/practice/env.js'), ['app/practice/env.js']);
  for (const entry of ['app/runners/shared-tasks.js', 'app/runners/shared-flow.js', 'app/runners/shared-render.js', 'app/practice/recs.js', 'app/core/limits.js']) for (const f of await bundleInputs(entry)) assert.doesNotMatch(f, COUPLED, `${entry} → ${f}`);
  assert.equal(fs.existsSync(path.join(SRC, 'app/practice/open.js')), false);
  for (const page of ['flow-page', 'store-page']) assert.match(fs.readFileSync(path.join(SRC, `pages/${page}.js`), 'utf8'), /Object\.assign\(practiceEnv, \{/, page);
  const stub = fs.readFileSync(path.join(SRC, 'app/practice/env.js'), 'utf8');
  assert.doesNotMatch(stub, /^import /m);
  for (const r of ['compass', 'dump', 'shared-tasks', 'shared-flow', 'shared-render', 'flow', 'letter', 'wave', 'wheel', 'gps', 'draw', 'tasksort', 'values']) assert.doesNotMatch(fs.readFileSync(path.join(SRC, `app/runners/${r}.js`), 'utf8'), /openPractice|recListHTML|Hidden\b|sheetToMine|closeSheet|exitPractice|goHelp|mine\/records\.js/, r);
  assert.match(fs.readFileSync(path.join(SRC, 'app/core/dom.js'), 'utf8'), /^export const tapFocus = /m);
});

test('storage no longer pulls «Моё»: mineSave lives in core/storage.js', async () => {
  assert.deepEqual(await bundleInputs('app/core/storage.js'), ['app/core/dom.js', 'app/core/storage.js', 'app/core/ui.js']);
  for (const f of await bundleInputs('app/practice/config.js')) assert.doesNotMatch(f, COUPLED, f);
  assert.match(fs.readFileSync(path.join(SRC, 'app/core/storage.js'), 'utf8'), /^export function mineSave\(k, v\) \{$/m);
  for (const file of walk(SRC)) assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /import \{[^}]*\bmineSave\b[^}]*\} from '[^']*mine\/base\.js'/, path.relative(SRC, file));
});

async function standalone() {
  const code = await bundle({ stdin: { contents: `${SHELL.map(f => `export * from './${f}';`).join('\n')}\nexport { Snd, Wake } from './app/core/device.js';`, resolveDir: SRC }, globalName: 'SHELL' });
  const { window } = parseHTML('<html><body><button id="globalSound"></button><div id="toast"></div><div id="sheet"><div><button id="sheetBack" hidden></button><p id="sheetTitle"></p><button id="sheetSound"></button><button id="sheetFav" hidden></button></div><div id="sheetProg"><i></i></div><div id="sheetBody"></div></div></body></html>');
  const document = window.document, micro = [], store = new Map();
  window.Element.prototype.focus = function () { document.activeElement = this; };
  const loc = { origin: 'https://vdoh.test', pathname: '/testy/trevoga/', hash: '', search: '', href: 'https://vdoh.test/testy/trevoga/' };
  const stack = [{ state: null }]; let index = 0;
  const history = {
    get state() { return stack[index].state; },
    pushState(state) { stack.splice(++index); stack.push({ state }); },
    replaceState(state) { stack[index] = { state }; },
    go(n) { const next = index + n; if (next < 0 || next >= stack.length) return; index = next; const e = new window.Event('popstate'); e.state = stack[index].state; window.dispatchEvent(e); },
    back() { this.go(-1); }, forward() { this.go(1); }
  };
  const context = { document, window: { AudioContext: undefined }, location: loc, history, navigator: {}, Event: window.Event, Map, Set, Math, JSON, Promise,
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); } },
    addEventListener: window.addEventListener.bind(window), queueMicrotask: f => micro.push(f), setTimeout: () => 0, clearTimeout() {} };
  vm.createContext(context);
  vm.runInContext(code, context);
  const flush = () => { while (micro.length) micro.shift()(); };
  return { api: context.SHELL, document, history, stack, store, flush, window, get index() { return index; }, $: sel => document.querySelector(sel) };
}

test('the bundled shell runs a practice on a plain page: screens, history steps, drafts, Back and Exit', async () => {
  const h = await standalone();
  const { shell, trail, sheetViews, screen, practiceCheckpoint, restorePracticeDraft, previousPracticeStep, sheetBack } = h.api;
  const body = h.$('#sheetBody'), name = h.$('.practice-name');
  assert.equal(body.previousElementSibling, name);
  assert.equal(name.hidden, true);
  assert.equal(shell.exit, null);

  const calls = [];
  let exits = 0;
  const intro = () => {
    calls.push('intro');
    practiceCheckpoint('intro', intro);
    sheetBack.hidden = true;
    screen(body, '<h2>Вступление</h2><p class="privacy">Ответы остаются на устройстве.</p><button type="button" data-go>Начать</button>');
  };
  const step = (key, html) => function render() {
    calls.push(key);
    practiceCheckpoint(key, render);
    sheetBack.hidden = false;
    screen(body, html);
  };
  const one = step('one', '<h2>Первый шаг</h2><p class="privacy">Ответы остаются на устройстве.</p><textarea id="field"></textarea>');
  const two = step('two', '<h2 data-focus>Второй шаг</h2>');
  const nav = {
    entry: null, starting: false, cleanup: () => () => calls.push('cleanup'),
    restore(view) { shell.nav = nav; nav.entry = h.history.state?.vdohEntry; shell.back = intro; view.render(); restorePracticeDraft(view); }
  };
  h.window.addEventListener('popstate', () => {
    h.api.savePracticeDraft();
    const view = sheetViews.get(h.history.state?.vdohEntry);
    if (!view) return;
    trail.restoring = true;
    try { view.restore(); } finally { trail.restoring = false; }
  });
  h.history.replaceState({ vdoh: 'sheet', vdohEntry: ++trail.entry, vdohDepth: 1 });
  nav.entry = h.history.state.vdohEntry;
  shell.nav = nav; shell.back = intro; shell.exit = () => { exits++; };

  intro(); h.flush();
  assert.equal(h.stack.length, 1);
  assert.equal(sheetViews.get(1).key, 'intro');
  assert.equal(shell.privacy, 'Вступление');
  assert.ok(h.$('.privacy'));
  let row = h.$('.practice-back-row');
  assert.equal(row.className, 'practice-back-row first');
  assert.equal(row.querySelector('[data-practice-back]'), null);
  assert.equal(row.querySelector('[data-practice-exit]').textContent, 'Выход');
  assert.equal(h.document.activeElement, h.$('#sheetBody h2'));
  row.querySelector('[data-practice-exit]').click();
  assert.equal(exits, 1);

  one(); h.flush();
  assert.equal(h.stack.length, 2);
  assert.deepEqual({ ...h.history.state }, { vdoh: 'sheet', vdohEntry: 2, vdohDepth: 2 });
  assert.equal(trail.depth, 2);
  assert.deepEqual([sheetViews.get(2).key, sheetViews.get(2).previous, 'mine' in sheetViews.get(2)], ['one', 1, false]);
  assert.equal(h.$('.privacy'), null);
  row = h.$('.practice-back-row');
  assert.equal(row.className, 'practice-back-row');
  assert.match(row.querySelector('[data-practice-back]').innerHTML, /<svg[^]*Назад$/);
  assert.equal(row.querySelector('[data-practice-exit]').textContent, 'Выход');
  one(); h.flush();
  assert.equal(h.stack.length, 2);

  h.api.syncPracticeName({ title: 'Признаки тревоги' }, 'run');
  assert.equal(name.hidden, false);
  assert.equal(name.firstChild.textContent, 'Признаки тревоги');
  h.api.setPracticeTime('1:30');
  assert.deepEqual([name.lastChild.textContent, name.lastChild.hidden, name.classList.contains('timed'), name.lastChild.getAttribute('role')], ['1:30', false, true, 'timer']);
  h.api.setPracticeCount('2 / 7');
  assert.deepEqual([name.lastChild.textContent, name.classList.contains('counted'), name.lastChild.hasAttribute('role')], ['2 / 7', true, false]);
  h.api.setProgress(.5);
  assert.equal(h.$('#sheetProg i').style.width, '50.0%');
  h.api.setProgress(7);
  assert.equal(h.$('#sheetProg i').style.width, '100.0%');

  h.$('#field').value = 'Черновик';
  two(); h.flush();
  assert.equal(h.stack.length, 3);
  assert.deepEqual(Array.from(sheetViews.get(2).draft, d => d.value), ['Черновик']);
  assert.equal(h.document.activeElement.textContent, 'Второй шаг');
  assert.equal(typeof sheetViews.get(3).cleanup, 'function');

  calls.length = 0;
  h.$('[data-practice-back]').click(); h.flush();
  assert.equal(h.index, 1);
  assert.deepEqual(calls, ['one']);
  assert.equal(h.stack.length, 3);
  assert.equal(h.$('#field').value, 'Черновик');
  assert.equal(trail.restoring, false);
  h.history.forward(); h.flush();
  assert.equal(h.$('#sheetBody h2').textContent, 'Второй шаг');
  h.history.go(-2); h.flush();
  assert.equal(h.index, 0);
  assert.equal(h.$('#sheetBody h2').textContent, 'Вступление');
  assert.equal(h.$('.practice-back-row').className, 'practice-back-row first');

  calls.length = 0;
  previousPracticeStep();
  assert.deepEqual(calls, ['intro']);
  shell.stepBack = () => calls.push('own');
  previousPracticeStep();
  assert.deepEqual(calls, ['intro', 'own']);
  screen(body, '<h2>Шаг</h2><button type="button" data-prev>Назад</button>');
  assert.equal(shell.stepBack, null);
  h.$('[data-prev]').addEventListener('click', () => calls.push('prev'));
  h.$('#sheetBack').click();
  assert.deepEqual(calls, ['intro', 'own', 'prev']);

  h.api.forgetPracticeDrafts();
  assert.equal(sheetViews.get(2).draft, null);
});

test('the bundled shell owns the sound button and resets practice state', async () => {
  const h = await standalone();
  const { shell, Snd, Wake, sheetBack } = h.api, sound = h.$('#sheetSound');
  assert.equal(Snd.on, true);
  h.api.syncSheetSound();
  assert.deepEqual([sound.getAttribute('aria-pressed'), sound.getAttribute('aria-label')], ['true', 'Выключить звук']);
  const heard = [];
  Snd.listener = on => heard.push(on);
  sound.click();
  assert.equal(Snd.on, false);
  assert.equal(h.store.get('vdoh-psound'), '0');
  assert.deepEqual(heard, [false]);
  assert.deepEqual([sound.getAttribute('aria-pressed'), sound.getAttribute('aria-label')], ['false', 'Включить звук']);
  assert.equal(h.$('#globalSound').getAttribute('aria-pressed'), 'false');

  shell.nav = {}; shell.back = () => {}; shell.stepBack = () => {}; shell.privacy = 'x';
  sheetBack.hidden = false; Wake.want = true;
  h.api.syncPracticeName({ title: 'T' }, 'run');
  h.api.resetShell();
  assert.deepEqual([shell.nav, shell.back, shell.stepBack, shell.privacy], [null, null, null, null]);
  assert.deepEqual([sheetBack.hidden, h.$('.practice-name').hidden, Snd.listener, Wake.want], [true, true, null, false]);
  h.api.practiceCheckpoint('late', () => {});
  assert.equal(h.stack.length, 1);
  h.api.screen(h.$('#sheetBody'), '<h2>Без практики</h2>'); h.flush();
  assert.equal(h.$('.practice-back-row'), null);
});
