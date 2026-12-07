const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const harness = require('./helpers/practice-dom.cjs');

const DAY = 86400e3;
const results = h => JSON.parse(h.store.get('vdoh-results') || '{}');
const $ = (h, sel) => h.document.querySelector(sel);
function openAnxiety(h) {
  h.context.appTest.openTest('anxiety');
  h.timed();
}
function answerAll(h, value = 1) {
  for (let i = 0; i < 40 && $(h, '#sheetBody [data-ans] [data-v]'); i++) { h.click(`#sheetBody [data-ans] [data-v="${value}"]`); h.timed(); }
  h.timed();
}

test('no native confirm dialogs remain in site scripts', () => {
  for (const file of fs.readdirSync('site/js')) if (file.endsWith('.js')) assert.doesNotMatch(fs.readFileSync('site/js/' + file, 'utf8'), /(^|[^\w.])confirm\(/, file);
});

test('chat announces each question, hides typing and keeps focus inside the answers after answering and editing', () => {
  const h = harness();
  openAnxiety(h);
  const say = $(h, '#sheetBody [data-say]'), ans = $(h, '#sheetBody [data-ans]');
  assert.equal(say.getAttribute('aria-live'), 'polite');
  assert.match(say.textContent, /^Вопрос 1 из 7\. /);
  assert.equal(ans.getAttribute('role'), 'group');
  assert.ok(ans.getAttribute('aria-label').length > 5);
  assert.ok(say.textContent.endsWith(ans.getAttribute('aria-label')));
  h.click('#sheetBody [data-ans] [data-v="2"]');
  assert.equal(h.document.activeElement, ans);
  assert.equal($(h, '#sheetBody [data-typing]').getAttribute('aria-hidden'), 'true');
  h.timed();
  assert.match(say.textContent, /^Вопрос 2 из 7\. /);
  assert.equal($(h, '#sheetBody [data-count]').textContent, 'Вопрос 2 из 7');
  assert.equal($(h, '#sheetBody [data-count]').getAttribute('aria-hidden'), 'true');
  h.click('#sheetBody .msg.me .bubble');
  assert.equal(h.document.activeElement === $(h, '#sheetBody [data-ans]'), true);
  assert.match($(h, '#sheetBody [data-say]').textContent, /^Вопрос 1 из 7\. /);
  assert.equal($(h, '#sheetBody [data-count]').textContent, '');
  assert.equal(h.document.querySelectorAll('#sheetBody .msg.me').length, 0);
});

test('native back steps through questions, the first question leaves the test, forward restores the answers', () => {
  const h = harness();
  openAnxiety(h);
  const me = () => h.document.querySelectorAll('#sheetBody .msg.me').length;
  const count = () => $(h, '#sheetBody [data-count]').textContent;
  h.click('#sheetBody [data-ans] [data-v="1"]'); h.timed();
  h.click('#sheetBody [data-ans] [data-v="2"]'); h.timed();
  h.click('#sheetBody [data-ans] [data-v="3"]'); h.timed();
  assert.equal(me(), 3);
  assert.equal(count(), 'Вопрос 4 из 7');
  h.history.back();
  assert.equal(me(), 2);
  assert.equal(count(), 'Вопрос 3 из 7');
  assert.equal(h.document.querySelectorAll('#sheetBody [data-ans] [data-v]').length, 4);
  h.history.back();
  assert.equal(me(), 1);
  assert.equal(count(), 'Вопрос 2 из 7');
  h.history.forward();
  assert.equal(me(), 2);
  assert.equal(count(), 'Вопрос 3 из 7');
  h.click('#sheetBody .msg.me[data-k="0"] .bubble');
  assert.equal(me(), 0);
  assert.equal(count(), '');
  h.click('#sheetBody [data-ans] [data-v="0"]'); h.timed();
  h.click('#sheetBody [data-ans] [data-v="0"]'); h.timed();
  assert.equal(me(), 2);
  h.history.back(); h.history.back();
  assert.equal(me(), 0);
  assert.equal(h.document.getElementById('sheet').hidden, false);
  h.history.back(); h.timed();
  assert.equal(h.document.getElementById('sheet').hidden, true);
  assert.deepEqual(h.errors, []);
});

test('back from the result returns to the last question, forward shows the result again', () => {
  const h = harness();
  openAnxiety(h); answerAll(h, 1);
  assert.ok($(h, '#sheetBody .res-ring'));
  h.history.back();
  assert.equal($(h, '#sheetBody .res-ring'), null);
  assert.equal($(h, '#sheetBody [data-count]').textContent, 'Вопрос 7 из 7');
  assert.equal(h.document.querySelectorAll('#sheetBody .msg.me').length, 6);
  h.history.forward();
  assert.ok($(h, '#sheetBody .res-ring'));
  assert.deepEqual(h.errors, []);
});

test('result shows up to 12 dated bars with the current one highlighted and stores no single answers', () => {
  const now = Date.now(), old = Array.from({ length: 13 }, (_, i) => ({ t: now - (20 - i) * DAY, v: i }));
  const h = harness({ storage: { 'vdoh-results': JSON.stringify({ anxiety: old.slice(0, 3), stress: [{ t: 1, v: 9 }] }) } });
  openAnxiety(h); answerAll(h, 1);
  assert.equal(h.document.querySelectorAll('#sheetBody .thist-bar').length, 4);
  assert.equal(h.document.querySelectorAll('#sheetBody .thist-bar.now').length, 1);
  assert.equal(h.document.querySelectorAll('#sheetBody .thist .sr-only li').length, 4);
  assert.match($(h, '#sheetBody .thist .sr-only li').textContent, /: 0 из 21$/);
  assert.match($(h, '#sheetBody .thist-note').textContent, /тяжелее/);
  const saved = results(h).anxiety;
  assert.equal(saved.length, 4);
  assert.deepEqual(Object.keys(saved[3]).sort(), ['t', 'v']);
  assert.deepEqual(results(h).stress, [{ t: 1, v: 9 }]);
  assert.deepEqual([...h.store.keys()].filter(k => k.startsWith('vdoh-')).sort(), ['vdoh-results']);
  assert.equal($(h, '#sheetBody [data-res-del]').hidden, false);
  assert.equal($(h, '#sheetBody [data-res-unsaved]').hidden, true);
  assert.equal($(h, '#sheetBody [data-res-kept]').hidden, false);
  assert.doesNotMatch($(h, '#sheetBody .res-source').textContent, /Ответы сохранены/);
});

test('single result shows no chart; wellbeing explains its direction', () => {
  const h = harness();
  openAnxiety(h); answerAll(h);
  assert.equal($(h, '#sheetBody .thist-chart'), null);
  const w = harness({ storage: { 'vdoh-results': JSON.stringify({ wellbeing: [{ t: 1, v: 40 }] }) } });
  w.context.appTest.openTest('wellbeing'); w.timed(); answerAll(w);
  assert.match($(w, '#sheetBody .thist-note').textContent, /лучше самочувствие/);
});

test('deleting the current result asks first, removes only it and can be undone', async () => {
  const h = harness({ storage: { 'vdoh-results': JSON.stringify({ anxiety: [{ t: 1, v: 3 }, { t: 2, v: 5 }] }) } });
  openAnxiety(h); answerAll(h);
  const t = results(h).anxiety[2].t;
  h.click('#sheetBody [data-res-del]');
  assert.equal($(h, '.confirm p').textContent, 'Удалить этот результат?');
  assert.equal(h.document.activeElement, $(h, '.confirm [data-confirm-no]'));
  assert.equal($(h, 'main').inert, true);
  await h.answer(false);
  assert.equal(results(h).anxiety.length, 3);
  assert.notEqual($(h, 'main').inert, true);
  h.click('#sheetBody [data-res-del]'); await h.answer(true);
  assert.deepEqual(results(h).anxiety, [{ t: 1, v: 3 }, { t: 2, v: 5 }]);
  assert.equal($(h, '#sheetBody [data-res-del]').hidden, true);
  assert.equal($(h, '#sheetBody [data-res-unsaved]').hidden, false);
  assert.equal($(h, '#sheetBody [data-res-kept]').hidden, true);
  assert.equal(h.document.querySelectorAll('#sheetBody .thist-bar').length, 2);
  assert.equal(h.document.querySelectorAll('#sheetBody .thist-bar.now').length, 0);
  assert.equal(h.document.activeElement, $(h, '#sheetBody [data-again]'));
  h.click('#toast button');
  assert.equal(results(h).anxiety.length, 3);
  assert.equal(results(h).anxiety[2].t, t);
  assert.equal($(h, '#sheetBody [data-res-del]').hidden, false);
});

test('result limit asks before replacing; cancel keeps all twelve, Escape counts as cancel', async () => {
  const twelve = Array.from({ length: 12 }, (_, i) => ({ t: i + 1, v: i }));
  const h = harness({ storage: { 'vdoh-results': JSON.stringify({ anxiety: twelve }) } });
  openAnxiety(h); answerAll(h);
  assert.equal($(h, '.confirm p').textContent, 'Достигнут лимит результатов этого теста. Заменить старейший результат новым?');
  assert.equal($(h, '.confirm [data-confirm-ok]').textContent, 'Заменить старейший');
  const esc = new h.context.window.Event('keydown', { bubbles: true }); esc.key = 'Escape'; h.document.dispatchEvent(esc);
  await h.settle();
  assert.equal($(h, '.confirm'), null);
  assert.deepEqual(results(h).anxiety, twelve);
  assert.equal($(h, '#sheetBody [data-res-unsaved]').hidden, false);
  assert.equal($(h, '#sheetBody [data-res-del]').hidden, true);
  assert.equal(h.document.querySelectorAll('#sheetBody .thist-bar').length, 12);
  const g = harness({ storage: { 'vdoh-results': JSON.stringify({ anxiety: twelve }) } });
  openAnxiety(g); answerAll(g); await g.answer(true);
  const list = results(g).anxiety;
  assert.equal(list.length, 12);
  assert.equal(list.some(x => x.t === 1), false);
  assert.equal(g.document.querySelectorAll('#sheetBody .thist-bar.now').length, 1);
});

