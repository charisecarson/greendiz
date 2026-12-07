const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.join(__dirname, '../..');
const ROOT = path.join(REPO, 'site');
const BOARD = path.join(REPO, 'tools/design/stretch');
const load = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

const site = vm.createContext({});
vm.runInContext(`${load('js/exercises.js')}\n${load('js/exercise-engine.js')}\nthis.api = { EXERCISES, EXERCISE_SETS, exPlan, exFrameAt, exHint, exNormAnim, exDesc, exBreathAt, exBreathDot, EX_BREATH_DOT_MIN, EX_BREATH_DOT_MAX };`, site);
const api = site.api;
const plain = v => JSON.parse(JSON.stringify(v));

const html = fs.readFileSync(path.join(BOARD, 'board2.html'), 'utf8');
const lines = html.split('\n');
const db = JSON.parse(fs.readFileSync(path.join(BOARD, 'BOARD-DB-2026-11-11.json'), 'utf8'));

const grabFn = name => {
  const a = lines.findIndex(l => l.startsWith(`function ${name}(`));
  assert.ok(a >= 0, name);
  let b = a;
  while (lines[b] !== '}') b++;
  return lines.slice(a, b + 1).join('\n');
};
const grabLine = prefix => {
  const l = lines.find(x => x.startsWith(prefix));
  assert.ok(l, prefix);
  return l;
};
const ref = vm.createContext({ Math, Number, String, Object, Array });
const EXROWS = JSON.parse(grabLine('const EX = ').replace(/^const EX = /, '').replace(/;$/, ''));
const DATA_DEF = JSON.parse(grabLine('const DATA_DEF = ').replace(/^const DATA_DEF = /, '').replace(/;$/, ''));
ref.EX = EXROWS;
ref.dataState = {};
for (const id of Object.keys(DATA_DEF)) ref.dataState[id] = { ...DATA_DEF[id], ...(db.warmcfg[id] || {}) };
vm.runInContext([
  grabLine('const FLIP_MS'),
  grabLine('const SWAP_BEFORE'),
  grabLine('const swaps = '),
  grabLine('const revMode = '),
  ...['frameMs', 'rowFrames', 'hintInfo', 'normAnim', 'fmtSec', 'animPeriods', 'animPlan', 'legacyPlan', 'planOf', 'frameAt'].map(grabFn),
  'this.out = { planOf, frameAt, hintInfo, rowFrames, normAnim };'
].join('\n'), ref);
const board = ref.out;

const ids = [...new Set(Object.values(api.EXERCISE_SETS).flat())];

test('sets match the board order', () => {
  assert.deepEqual(plain(api.EXERCISE_SETS), db.order);
  assert.equal(ids.length, 61);
});

test('frames match the board for every exercise', () => {
  for (const id of ids) {
    const row = EXROWS.find(r => r.id === id);
    assert.deepEqual(plain(api.EXERCISES[id].frames.map(f => f.k)), plain(board.rowFrames(row).map(f => f.img)), id);
  }
});

test('frame plans match the board for every exercise', () => {
  for (const id of ids) {
    const row = EXROWS.find(r => r.id === id), ex = api.EXERCISES[id];
    const want = board.planOf(row), got = api.exPlan(ex);
    assert.deepEqual(plain(got.segs), plain(want.segs.map(s => ({ k: s.k, ms: s.ms }))), id);
    assert.equal(got.total, want.total, id);
  }
});

test('frame at any moment matches the board', () => {
  for (const id of ids) {
    const row = EXROWS.find(r => r.id === id), ex = api.EXERCISES[id];
    const want = board.planOf(row), got = api.exPlan(ex);
    for (let ms = 0; ms <= ex.s * 1000 + 200; ms += 50) {
      const a = want.segs[board.frameAt(want, ms)].k, b = api.exFrameAt(got, ms);
      assert.equal(b, a, `${id} @${ms}`);
    }
  }
});

test('side-change hint matches the board', () => {
  for (const id of ids) {
    const row = EXROWS.find(r => r.id === id), want = board.hintInfo(row), got = api.exHint(api.EXERCISES[id]);
    assert.equal(got.on, want.on, id);
    if (want.on) { assert.equal(got.from, want.from, id); assert.equal(got.to, want.to, id); assert.equal(got.what, want.what, id); }
  }
});

test('every exercise has valid texts, time and existing frame files', () => {
  for (const id of ids) {
    const ex = api.EXERCISES[id];
    assert.ok(ex.n && ex.s > 0, id);
    assert.ok(ex.sd.length > 0 && ex.sd.length <= 75, id);
    assert.ok(ex.ld.length > 0 && ex.ld.length <= 700, id);
    assert.notEqual(api.exNormAnim(ex.anim), null, id);
    for (const f of ex.frames) assert.ok(fs.existsSync(path.join(ROOT, 'img/exercises', `${f.k}.svg`)), `${id} ${f.k}`);
  }
});

test('description is split into heading, bullets and text', () => {
  const parts = api.exDesc('**Как выполнять**\n• Раз.\n• Два.\n\nПочувствуй: жизнь.');
  assert.deepEqual(JSON.parse(JSON.stringify(parts)), [{ head: 'Как выполнять' }, { list: ['Раз.', 'Два.'] }, { text: 'Почувствуй: жизнь.' }]);
});

test('breathing exercises have a whole number of cycles and the dot follows inhale and exhale', () => {
  const list = Object.values(api.EXERCISES).filter(e => e.breath);
  assert.deepEqual(list.map(e => e.id).sort(), ['c18', 'n51']);
  for (const e of list) {
    const [inh, out] = e.breath;
    assert.equal(e.p, 'дыхание');
    assert.equal(e.s % (inh + out), 0, e.id);
    assert.equal(api.exBreathDot(e, 0), api.EX_BREATH_DOT_MIN);
    assert.equal(api.exBreathDot(e, inh), api.EX_BREATH_DOT_MAX);
    assert.equal(api.exBreathDot(e, inh + out), api.EX_BREATH_DOT_MIN);
    assert.equal(api.exBreathDot(e, e.s), api.EX_BREATH_DOT_MIN);
    assert.ok(api.exBreathAt(e, inh / 2) > 0.4 && api.exBreathAt(e, inh / 2) < 0.6);
    assert.ok(api.exBreathAt(e, inh + out / 2) > 0.4 && api.exBreathAt(e, inh + out / 2) < 0.6);
  }
  assert.deepEqual(plain(api.EXERCISES.c18.breath), [2, 4]);
  assert.deepEqual(plain(api.EXERCISES.n51.breath), [4, 6]);
});
