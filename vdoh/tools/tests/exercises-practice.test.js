const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const harness = require('./helpers/practice-dom.cjs');
const root = path.resolve(__dirname, '../../site');

const site = vm.createContext({});
vm.runInContext(`${require('./helpers/data-source.cjs')()}\nthis.api = { EXERCISES, EXERCISE_SETS, exMinutes, exPlan };`, site);
const { EXERCISES, EXERCISE_SETS } = site.api;

const open = (id, storage = {}) => { const h = harness({ storage }); h.context.appTest.openPractice(id); return h; };
const seconds = (h, n) => { for (let i = 0; i < Math.round(n * 20); i++) h.frame(); };
const title = h => h.document.querySelector('[data-movement-title]').textContent;
const hint = h => h.document.querySelector('[data-sub]').textContent;
const skip = (h, n) => { for (let i = 0; i < n; i++) h.click('[data-next]'); };
const chimes = h => { const list = []; h.context.AudioKit.chime = (f) => list.push(f); return list; };

test('stretch and charge are published on the body shelf; old practices are gone', () => {
  const h = harness(), list = h.context.appTest.practices;
  for (const id of ['stretch', 'charge']) { const p = list.find(x => x.id === id); assert.ok(p, id); assert.ok(p.shelves.includes('body'), id); assert.ok(fs.existsSync(path.join(root, 'praktiki', p.slug, 'index.html')), id); }
  for (const id of ['warmup', 'move10']) assert.equal(list.some(x => x.id === id), false, id);
  for (const slug of ['razminka', 'desyat-minut-dvizheniya', 'myagkaya-rastyazhka']) assert.equal(fs.existsSync(path.join(root, 'praktiki', slug)), false, slug);
});

test('charge intro offers long and short modes, long is the default', () => {
  const h = open('charge');
  const buttons = [...h.document.querySelectorAll('[data-mode]')];
  assert.deepEqual(buttons.map(b => b.textContent), ['Длинная', 'Короткая']);
  assert.equal(buttons[0].getAttribute('aria-pressed'), 'true');
  const note = () => h.document.querySelector('[data-mode-note]').textContent;
  assert.equal(note(), `${site.api.exMinutes('full')} мин. · ${EXERCISE_SETS.full.length} упражнение`);
  h.click('[data-mode="short"]');
  assert.equal(note(), `${site.api.exMinutes('short')} мин. · ${EXERCISE_SETS.short.length} упражнений`);
  assert.equal(h.document.querySelector('[data-mode="short"]').getAttribute('aria-pressed'), 'true');
  assert.equal(h.document.querySelector('[data-mode="full"]').getAttribute('aria-pressed'), 'false');
});

test('the chosen mode decides the exercise list and the counter', () => {
  for (const [mode, set] of [['full', EXERCISE_SETS.full], ['short', EXERCISE_SETS.short]]) {
    const h = open('charge');
    h.click(`[data-mode="${mode}"]`); h.click('[data-go]');
    assert.equal(title(h), EXERCISES[set[0]].n);
    assert.equal(h.document.querySelector('.practice-time').textContent, `1 / ${set.length}`);
    skip(h, 1);
    assert.equal(title(h), EXERCISES[set[1]].n);
    assert.equal(h.document.querySelector('.practice-time').textContent, `2 / ${set.length}`);
    assert.deepEqual(h.errors, []);
  }
});

test('stretch runs all exercises in board order', () => {
  const h = open('stretch'); h.click('[data-go]');
  assert.equal(h.document.querySelector('[data-mode]'), null);
  for (const id of EXERCISE_SETS.stretch) { assert.equal(title(h), EXERCISES[id].n, id); skip(h, 1); }
  assert.match(h.document.querySelector('#sheetBody').textContent, /Отлично!/);
  assert.deepEqual(h.errors, []);
});

test('exercise screen shows the short text and frames from the board', () => {
  const h = open('stretch'); h.click('[data-go]');
  const first = EXERCISES[EXERCISE_SETS.stretch[0]];
  assert.equal(hint(h), first.sd);
  const imgs = [...h.document.querySelectorAll('.warm-figure img')];
  assert.deepEqual(imgs.map(i => i.getAttribute('src').replace(/^\/img\/exercises\/|\.svg.*$/g, '')), Array.from(first.breath ? first.frames.slice(0, 1) : first.frames, f => f.k));
  assert.equal(imgs.filter(i => i.classList.contains('on')).length, 1);
});

test('pause shows no caption under the timer and the popup pauses with formatted text', () => {
  const h = open('stretch'); h.click('[data-go]'); seconds(h, 1);
  const left = () => h.document.querySelector('[data-movement-left]').textContent;
  h.click('[data-warm-info]');
  const frozen = left(); seconds(h, 3);
  assert.equal(left(), frozen);
  assert.equal(h.document.querySelector('.warm-screen').classList.contains('movement-paused'), true);
  assert.equal(h.document.querySelector('.warm-timer small'), null);
  assert.doesNotMatch(h.document.querySelector('.warm-timer').textContent, /пауза/i);
  const pop = h.document.querySelector('.warm-pop-text');
  assert.ok(pop.querySelector('.warm-pop-head'));
  assert.ok(pop.querySelectorAll('li').length >= 1);
  h.click('[data-warm-close]'); seconds(h, 3);
  assert.notEqual(left(), frozen);
  assert.deepEqual(h.errors, []);
});

test('a two-sided exercise shows the badge around the half and plays a short sound at the side change', () => {
  const id = EXERCISE_SETS.stretch.find(x => EXERCISES[x].mid === 'смена стороны' && EXERCISES[x].s >= 30);
  const ex = EXERCISES[id], at = EXERCISE_SETS.stretch.indexOf(id), half = ex.s / 2;
  const h = open('stretch', { 'vdoh-psound': '1' }); h.context.AudioKit.ensure = () => true;
  h.click('[data-go]'); skip(h, at);
  assert.equal(title(h), ex.n);
  const list = chimes(h);
  const badge = () => h.document.querySelector('.warm-badge').classList.contains('on');
  assert.equal(badge(), false);
  seconds(h, half - 2.5); assert.equal(badge(), false); assert.equal(list.length, 0);
  seconds(h, 1); assert.equal(badge(), true); assert.equal(list.length, 0);
  seconds(h, 1.5); assert.equal(list.length, 1); assert.equal(list[0], 523.25);
  assert.equal(hint(h), ex.sd);
  seconds(h, 3); assert.equal(badge(), false);
  seconds(h, 2); assert.equal(list.length, 1);
  assert.deepEqual(h.errors, []);
});

test('an exercise without sides has no badge and no side-change sound', () => {
  const id = EXERCISE_SETS.stretch.find(x => EXERCISES[x].mid === 'нет');
  const at = EXERCISE_SETS.stretch.indexOf(id);
  const h = open('stretch', { 'vdoh-psound': '1' }); h.context.AudioKit.ensure = () => true;
  h.click('[data-go]'); skip(h, at);
  const list = chimes(h);
  assert.equal(h.document.querySelector('.warm-badge'), null);
  seconds(h, EXERCISES[id].s / 2 + 1);
  assert.equal(list.length, 0);
});

test('every frame file used by the practices exists and the finish cat is kept', () => {
  for (const id of Object.keys(EXERCISES)) for (const f of EXERCISES[id].frames) assert.ok(fs.existsSync(path.join(root, 'img/exercises', `${f.k}.svg`)), f.k);
  assert.ok(fs.existsSync(path.join(root, 'img/warmup/cat-done.svg')));
});

test('a breathing exercise shows one frame and a widget whose dot grows on inhale and shrinks on exhale', () => {
  for (const [set, id] of [['full', 'c18'], ['stretch', 'n51']]) {
    const ex = EXERCISES[id], at = EXERCISE_SETS[set].indexOf(id);
    const h = open(set === 'full' ? 'charge' : 'stretch'); h.click('[data-go]'); skip(h, at);
    assert.equal(title(h), ex.n);
    assert.equal(h.document.querySelectorAll('.warm-figure img').length, 1, id);
    assert.equal(h.document.querySelectorAll('.warm-breath circle').length, 3, id);
    const r = () => Number(h.document.querySelector('[data-breath-dot]').getAttribute('r'));
    const [inh, out] = ex.breath, min = r();
    seconds(h, inh); const top = r(); assert.ok(top > min * 2, id);
    seconds(h, out / 2); const mid = r(); assert.ok(mid < top && mid > min, id);
    h.click('[data-pause]'); seconds(h, 2); assert.equal(r(), mid, id);
    h.click('[data-pause]'); seconds(h, out / 2); assert.ok(r() <= min + 40, id);
    assert.deepEqual(h.errors, []);
  }
});

test('other exercises have no breathing widget', () => {
  const h = open('stretch'); h.click('[data-go]'); skip(h, 1);
  assert.equal(h.document.querySelector('.warm-breath'), null);
  assert.equal(EXERCISES.s11.breath, undefined);
});

test('exercise practices offer a sound choice that follows the header button', () => {
  for (const id of ['stretch', 'charge']) {
    const h = open(id);
    const on = () => h.document.querySelector('[data-ex-sound="1"]').getAttribute('aria-pressed');
    const off = () => h.document.querySelector('[data-ex-sound="0"]').getAttribute('aria-pressed');
    assert.deepEqual([...h.document.querySelectorAll('[data-ex-sound]')].map(b => b.textContent), ['Со звуком', 'Без звука']);
    assert.equal(on(), 'true'); assert.equal(off(), 'false');
    h.context.AudioKit.ensure = () => true;
    h.click('[data-ex-sound="0"]'); assert.equal(on(), 'false'); assert.equal(off(), 'true');
    h.click('[data-ex-sound="1"]'); assert.equal(on(), 'true'); assert.equal(off(), 'false');
    h.click('#sheetSound'); assert.equal(on(), 'false'); assert.equal(off(), 'true');
    assert.deepEqual(h.errors, []);
  }
  const h = open('stretch', { 'vdoh-psound': '0' });
  assert.equal(h.document.querySelector('[data-ex-sound="0"]').getAttribute('aria-pressed'), 'true');
});

test('the exercise popup has no visible title and bolds the lead words', () => {
  const h = open('stretch'); h.click('[data-go]'); seconds(h, 1);
  h.click('[data-warm-info]');
  const pop = h.document.querySelector('.warm-pop-text');
  const lead = [...pop.querySelectorAll('p b')].map(b => b.textContent);
  assert.ok(lead.includes('Почувствуй:') && lead.includes('Зачем:'));
  assert.ok(pop.textContent.includes('Почувствуй:'));
});

test('the final screen of both practices has a home button', () => {
  for (const id of ['stretch', 'charge']) {
    const h = open(id); h.click('[data-go]');
    const set = id === 'stretch' ? EXERCISE_SETS.stretch : EXERCISE_SETS.full;
    skip(h, set.length);
    const home = h.document.querySelector('#sheetBody [data-home]');
    assert.ok(home, id); assert.equal(home.textContent, 'На главную');
    assert.deepEqual(h.errors, []);
  }
});

test('a launch from the page starts the practice directly in the chosen mode', () => {
  for (const [mode, key] of [['short', 'short'], [undefined, 'full']]) {
    const h = harness();
    h.context.appTest.openPractice('charge', { start: true, mode }); h.flush();
    assert.equal(h.document.querySelector('[data-go]'), null);
    assert.ok(h.document.querySelector('[data-movement-title]'));
    assert.equal(h.document.querySelector('.practice-time').textContent, `1 / ${EXERCISE_SETS[key].length}`, mode);
    assert.deepEqual(h.errors, []);
  }
});

test('the charge page keeps its start screen until launch; the stretch page has no mode choice', () => {
  const h = harness();
  h.context.appTest.openPractice('charge'); h.flush();
  assert.equal(h.document.querySelector('#sheet').hidden, true);
  assert.ok(h.document.querySelector('[data-launch]'));
  assert.equal(h.document.querySelectorAll('[data-mode]').length, 2);
  const s = harness();
  s.context.appTest.openPractice('stretch', { start: true }); s.flush();
  assert.equal(s.document.querySelector('[data-go]'), null);
  assert.ok(s.document.querySelector('[data-movement-title]'));
  assert.equal(s.document.querySelector('#sheetBody [data-mode]'), null);
});

test('static pages of stretch and charge mirror the start screen', () => {
  for (const [slug, label, modes] of [['zaryadka', 'Начать зарядку', 2], ['rastyazhka', 'Начать растяжку', 0]]) {
    const html = fs.readFileSync(path.join(root, 'praktiki', slug, 'index.html'), 'utf8');
    assert.match(html, /<details class="why how-details"><summary>Как делать<\/summary>/);
    assert.doesNotMatch(html, /how-details" open/);
    assert.ok(html.includes(`data-launch>${label}</a>`), slug);
    assert.equal((html.match(/data-mode="/g) || []).length, modes, slug);
    assert.equal((html.match(/data-ex-sound="/g) || []).length, 2, slug);
    assert.ok(html.indexOf('data-static-settings') < html.indexOf('data-launch'), slug);
    assert.ok(html.includes('Сигнал при смене стороны и в начале упражнения.'), slug);
    assert.ok(html.includes('data-ex-sound="1" aria-pressed="true" disabled'), slug);
  }
});
