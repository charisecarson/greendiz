const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../../site/js/app.js'), 'utf8');
const shell = fs.readFileSync(path.join(__dirname, '../../site/js/light-page.js'), 'utf8');
test('Back has its own final row and preserves the previous-step handler', () => {
  const native = { hidden: false }, controls = { name: 'controls' }, children = [controls];
  const screen = { querySelectorAll: () => [native], appendChild(row) { children.push(row); } };
  let backCalls = 0;
  let exits = 0;
  const context = { ICON: { prev: '<svg></svg>' }, shell: { back() {}, exit() { exits++; } }, sheetBack: { hidden: false }, previousPracticeStep() { backCalls++; },
    document: { createElement: () => ({ children: [], appendChild(child) { this.children.push(child); }, setAttribute() {}, addEventListener(type, fn) { this.click = fn; } }) } };
  vm.createContext(context);
  const start = shell.indexOf('  function arrangePracticeBack(s)');
  vm.runInContext(shell.slice(start, shell.indexOf('  function screen(', start)), context);
  context.arrangePracticeBack(screen);
  assert.equal(children[0], controls);
  assert.equal(children[1].className, 'practice-back-row');
  assert.equal(children[1].children.length, 2);
  assert.equal(children[1].children[0].innerHTML, '<svg></svg>Назад');
  assert.equal(native.hidden, true);
  children[1].children[0].click();
  assert.equal(backCalls, 1);
  children[1].children[1].click();
  assert.equal(exits, 1);
});
test('practice Back uses current step handler and falls back to description', () => {
  const calls = [];
  let previous = { click() { calls.push('step'); } };
  const context = { $: () => previous, history: { state: null }, sheetViews: new Map(), sheetBody: {}, shell: { nav: null, stepBack: null, back: () => calls.push('intro') } };
  vm.createContext(context);
  const start = shell.indexOf('  function previousPracticeStep()');
  vm.runInContext(shell.slice(start, shell.indexOf('  if (sheetBack)', start)), context);
  context.previousPracticeStep();
  previous = null; context.previousPracticeStep();
  context.shell.stepBack = () => calls.push('custom'); context.previousPracticeStep();
  assert.deepEqual(calls, ['step', 'intro', 'custom']);
});
test('global sound updates active players and saves actual availability', () => {
  for (const available of [true, false]) {
    const saved = {}, updates = [];
    const hero = { hero: true, globalSound: on => updates.push(['hero', on]) }, runner = { globalSound: on => updates.push(['runner', on]) };
    const context = { store: { get: () => null, set(k, v) { saved[k] = v; } }, AudioKit: { ensure: () => available },
      toast() {}, Players: new Set([hero, runner]), syncGlobalSound() {} };
    vm.createContext(context);
    const start = source.indexOf('  const Snd = {');
    vm.runInContext(source.slice(start, source.indexOf("  const globalSound =", start)) + ';this.sound=Snd;', context);
    context.sound.set(true);
    assert.equal(saved['vdoh-psound'], available ? '1' : '0');
    assert.deepEqual(updates, [['hero', available], ['runner', available]]);
    context.sound.set(false);
    assert.equal(saved['vdoh-psound'], '0');
  }
});




