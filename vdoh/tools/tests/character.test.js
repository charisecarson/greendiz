const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/app-dom.cjs');
const practice = require('./helpers/practice-dom.cjs');

const hero = h => h.document.querySelector('#heroPlayer');

test('default is the cat in the hero circle; switch is a round icon button with a hidden accessible name', () => {
  const h = harness();
  assert(hero(h).querySelector('[data-char-host] .bp-cat'));
  const b = hero(h).querySelector('[data-char]');
  assert.equal(b.textContent.trim(), ''); assert.equal(b.getAttribute('aria-label'), 'Показать человека');
  assert(b.querySelector('.ring')); assert(b.querySelector('.ch-ico svg'));
  assert.equal(b.hasAttribute('title'), false);
});

test('switching shows the human, remembers the choice and swaps the icon and name', () => {
  const h = harness();
  h.click('#heroPlayer [data-char]');
  assert(hero(h).querySelector('[data-char-host] .bp-ch:not(.bp-cat)'));
  assert.equal(h.store.get('vdoh-char'), 'girl');
  assert.equal(hero(h).querySelector('[data-char]').getAttribute('aria-label'), 'Показать кота');
  h.click('#heroPlayer [data-char]');
  assert(hero(h).querySelector('[data-char-host] .bp-cat')); assert.equal(h.store.get('vdoh-char'), 'cat');
  const again = harness({ storage: { 'vdoh-char': 'girl' } });
  assert(hero(again).querySelector('[data-char-host] .bp-ch:not(.bp-cat)'));
  const bad = harness({ storage: { 'vdoh-char': 'dog' } });
  assert(hero(bad).querySelector('[data-char-host] .bp-cat'));
});

test('cat starts with open eyes and closes them after a moment; breathing moves body and head like the human', () => {
  const h = harness({ storage: { 'vdoh-char': 'cat' } });
  const cat = hero(h).querySelector('.bp-cat');
  assert.equal(cat.classList.contains('sleepy'), false);
  assert(cat.querySelector('.cat-eyes')); assert(cat.querySelector('.cat-shut'));
  h.timed(); assert.equal(cat.classList.contains('sleepy'), true);
  for (let i = 0; i < 200; i++) h.frame();
  assert(cat.querySelector('.ch-body').getAttribute('transform')); assert(cat.querySelector('.ch-head').getAttribute('transform'));
  assert.equal(h.errors.length, 0, h.errors.join());
});

test('switch is hidden for views other than the circle', () => {
  const h = harness({ storage: { 'vdoh-viz': 'wave' } });
  assert.equal(hero(h).querySelector('[data-char]').hidden, true);
});

test('the practice page player and the home hero share the saved character; switching on one is seen on the other', () => {
  const h = practice({ storage: { 'vdoh-char': 'cat' } });
  h.startPractice('exhale');
  const stage = () => h.document.querySelector('.practice-stage [data-char-host]');
  assert(stage().querySelector('.bp-cat'));
  h.click('.practice-stage [data-char]');
  assert(stage().querySelector('.bp-ch:not(.bp-cat)')); assert.equal(h.store.get('vdoh-char'), 'girl');
  const back = harness({ storage: Object.fromEntries(h.store) });
  assert(hero(back).querySelector('[data-char-host] .bp-ch:not(.bp-cat)'));
  back.click('#heroPlayer [data-char]');
  assert.equal(back.store.get('vdoh-char'), 'cat');
  assert(practice({ storage: Object.fromEntries(back.store) }).load('/praktiki/dlinnyj-vydoh/').document.querySelector('[data-launch]'));
});
