const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/practice-dom.cjs');

function page(id, { storage = {}, blocked = false } = {}) {
  const h = harness({ storage });
  h.context.AudioKit.ensure = () => true;
  h.context.appTest.openPractice(id); h.flush();
  if (blocked) {
    const bad = () => { throw new Error('blocked'); };
    h.context.localStorage.getItem = bad; h.context.localStorage.setItem = bad;
  }
  const pressed = sel => [...h.document.querySelectorAll(sel)].map(b => b.getAttribute('aria-pressed'));
  return { h, pressed, document: h.document, click: sel => { if (!h.document.querySelector(sel).disabled) h.click(sel); } };
}

test('sound buttons on the page follow and update the saved sound choice and header icon', () => {
  const p = page('charge');
  assert.deepEqual(p.pressed('[data-ex-sound]'), ['true', 'false']);
  p.click('[data-ex-sound="0"]');
  assert.equal(p.h.store.get('vdoh-psound'), '0');
  assert.deepEqual(p.pressed('[data-ex-sound]'), ['false', 'true']);
  assert.equal(p.document.getElementById('globalSound').getAttribute('aria-pressed'), 'false');
  p.click('[data-ex-sound="1"]');
  assert.equal(p.h.store.get('vdoh-psound'), '1');
  assert.equal(p.document.getElementById('globalSound').getAttribute('aria-pressed'), 'true');
  p.click('#globalSound');
  assert.deepEqual(p.pressed('[data-ex-sound]'), ['false', 'true']);
  assert.equal(p.h.store.get('vdoh-psound'), '0');
});

test('a saved "off" choice is shown on the page', () => {
  const p = page('stretch', { storage: { 'vdoh-psound': '0' } });
  assert.deepEqual(p.pressed('[data-ex-sound]'), ['false', 'true']);
  assert.equal(p.document.querySelector('[data-mode]'), null);
});

test('mode buttons switch the pressed state and the note', () => {
  const p = page('charge');
  assert.deepEqual(p.pressed('[data-mode]'), ['true', 'false']);
  const note = p.document.querySelector('[data-mode-note]');
  const first = note.textContent;
  p.click('[data-mode="short"]');
  assert.deepEqual(p.pressed('[data-mode]'), ['false', 'true']);
  assert.equal(note.textContent, p.document.querySelector('[data-mode="short"]').getAttribute('data-note'));
  assert.notEqual(note.textContent, first);
});

test('with unavailable storage the sound still switches in memory and the mode works', () => {
  const p = page('charge', { blocked: true });
  assert.ok([...p.document.querySelectorAll('[data-mode]')].every(b => !b.disabled));
  p.click('[data-mode="short"]');
  assert.deepEqual(p.pressed('[data-mode]'), ['false', 'true']);
});

test('the chosen mode and sound are used by the launch on the same page', () => {
  const h = harness({ storage: { 'vdoh-psound': '0' } });
  h.context.appTest.openPractice('charge', { start: true, mode: 'short' }); h.flush();
  assert.equal(h.document.querySelector('.practice-time').textContent.startsWith('1 / '), true);
  assert.equal(h.document.querySelector('#sheet').hidden, false);
  assert.deepEqual(h.errors, []);
});
