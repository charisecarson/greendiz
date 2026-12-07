const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const repo = path.join(__dirname, '../..');
const root = path.join(repo, 'site');
const { assemble, checkModules, bundle, manifest } = require('../build.js');
const m = manifest();
const files = spec => spec.parts.flatMap(p => typeof p === 'string' ? [p] : p.members);

test('every script in js/ is exactly what the build assembles from src/', () => {
  for (const target of Object.keys(m.scripts)) assert.equal(fs.readFileSync(path.join(root, target), 'utf8'), assemble(target), `${target}: править в src/ и пересобрать (node tools/build.js)`);
});

test('every page bundle in js/ is exactly what esbuild builds from its entry point', async () => {
  assert.ok(Object.keys(m.bundles).length > 0);
  for (const [target, entry] of Object.entries(m.bundles)) {
    assert.ok(entry.startsWith('pages/'), entry);
    assert.equal(fs.readFileSync(path.join(root, target), 'utf8'), await bundle({ entryPoints: [entry] }), `${target}: править в src/ и пересобрать (node tools/build.js)`);
  }
});

test('modules import what they use, export what others import, and write only to listed shared variables', () => {
  assert.deepEqual(checkModules(), []);
});

test('assembled scripts keep template literal lines untouched and stay strict', () => {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.ok(app.startsWith("(() => {\n  'use strict';\n  const $ = "));
  assert.ok(app.endsWith("  addEventListener('hashchange', openFromHash);\n})();\n"));
  assert.doesNotMatch(app, /^\s*(import|export)\s/m);
  const character = fs.readFileSync(path.join(repo, 'src/app/core/icons.js'), 'utf8').match(/CHARACTER_CAT = `([^`]+)`/)[1];
  assert.ok(character.includes('\n') && app.includes(character));
});

test('esbuild bundles the data modules into one plain script with the same data', async () => {
  const names = files(m.scripts['js/data.js']).concat(files(m.scripts['js/exercises.js']));
  const code = await bundle({ stdin: { contents: names.map(f => `export * from './${f}';`).join('\n'), resolveDir: path.join(repo, 'src') }, globalName: 'DATA' });
  assert.doesNotMatch(code, /^\s*(import|export)\s/m);
  assert.ok(code.includes('Длинный выдох'));
  const modern = {}, legacy = {};
  vm.createContext(modern); vm.runInContext(code, modern);
  vm.createContext(legacy);
  const keys = Object.keys(modern.DATA);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/exercises.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/data.js'), 'utf8') + `;this.DATA={${keys.join(',')}};`, legacy);
  assert.ok(keys.includes('PRACTICES') && keys.includes('TESTS') && keys.includes('EXERCISES'));
  const dump = v => JSON.stringify(v, (k, x) => typeof x === 'function' ? 'function' : x instanceof Map ? [...x] : x instanceof Set ? [...x] : x);
  for (const k of keys) assert.ok(dump(modern.DATA[k]) === dump(legacy.DATA[k]), k);
  const answers = modern.DATA.TESTS.anxiety.items.map(() => 2);
  assert.ok(dump(modern.DATA.TESTS.anxiety.result(answers)) === dump(legacy.DATA.TESTS.anxiety.result(answers)));
});
