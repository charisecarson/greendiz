const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/practice-dom.cjs');

const MILD = ['butterfly', 'pmr'];
const QUICK = ['exhale', 'box', 'sigh', 'ground', 'ret'];
const SLEEP = ['relax', 'heavy', 'cocoon'];
const q = (h, sel) => h.document.querySelector('.practice-body ' + sel);

function open(h, id) { h.context.appTest.openPractice(id, { start: true, rating: true }); h.flush(); }

function finish(h, id) {
  for (let step = 0; step < (id === 'pmr' ? 12 : 120) && !q(h, '[data-again]'); step++) {
    const body = h.document.querySelector('.practice-body');
    for (const field of body.querySelectorAll('input.field, textarea.field')) if (!field.closest('[hidden]') && !field.value) h.input(field, 'Test');
    const button = [...body.querySelectorAll('[data-finish], [data-next], [data-done], [data-ok], [data-mark], [data-go], .opt, [data-skip-step], [data-s]')].find(b => !b.disabled && !b.closest('[hidden]'));
    assert(button, id + ': no action at step ' + step);
    button.click(); h.flush(); h.timed(); h.frame();
  }
  for (let i = 0; i < 20000 && !q(h, '[data-again]'); i++) h.frame();
  assert(q(h, '[data-again]'), id + ': did not finish');
}

for (const id of MILD) {
  test(`${id}: rating screen first; Begin is always active and starts without a rating`, () => {
    const h = harness(); open(h, id);
    assert(q(h, '.sl-in')); assert.equal(q(h, '[data-begin]').disabled, false);
    assert.match(q(h, 'h2').textContent, /Насколько сильны сейчас тревога или напряжение\?/);
    assert.equal(q(h, '[data-skip]'), null); assert(q(h, '.sl.unset'));
    h.click('.practice-body [data-begin]');
    assert.equal(q(h, '.sl-in'), null);
    finish(h, id);
    assert.equal(q(h, '[data-after]'), null);
    assert.equal(h.errors.length, 0, h.errors.join());
  });

  test(`${id}: with a before rating the final screen asks again and shows the difference`, () => {
    const h = harness(); open(h, id);
    h.input('.practice-body .sl-in', '7'); assert.equal(q(h, '.sl.unset'), null);
    h.click('.practice-body [data-begin]');
    finish(h, id);
    assert(q(h, '[data-after] .sl-in'));
    assert.match(q(h, '[data-after] h3').textContent, /Насколько сильны теперь тревога или напряжение\?/);
    assert.equal(q(h, '[data-result]').hidden, true);
    h.input('.practice-body [data-after] .sl-in', '4'); h.timed();
    assert.equal(q(h, '[data-diff]').textContent, 'Было 7, стало 4. Разница есть, и она получилась благодаря тебе.');
    assert.equal(q(h, '.rc-delta').textContent, '−3'); assert.equal(q(h, '.rc-title').textContent, 'Стало легче');
    assert.equal(q(h, '[data-result]').getAttribute('aria-live'), 'polite'); assert.equal(q(h, '.rc-sc').getAttribute('aria-hidden'), 'true');
    h.input('.practice-body [data-after] .sl-in', '7'); h.timed();
    assert.equal(q(h, '[data-diff]').textContent, 'Было 7, стало 7. Напряжение не выросло: иногда удержаться на месте — уже достаточно.');
    assert.equal(q(h, '[data-result]').hidden, false); assert.equal(q(h, '[data-result]').dataset.k, 'same'); assert.equal(q(h, '.rc-delta').textContent, '0'); assert.equal(q(h, '.rc-title').textContent, 'Без перемен');
    h.input('.practice-body [data-after] .sl-in', '9'); h.timed();
    assert.equal(q(h, '.rc-delta').textContent, '+2'); assert.equal(q(h, '.rc-title').textContent, 'Стало заметнее');
    assert.match(q(h, '[data-diff]').textContent, /^Было 7, стало 9\. Так бывает/);
    h.click('.practice-body [data-skip-after]');
    assert.equal(q(h, '[data-after]'), null);
    assert.equal(h.errors.length, 0, h.errors.join());
  });
}

test('Again starts with an empty rating and nothing is stored', () => {
  const h = harness(); open(h, 'butterfly');
  h.input('.practice-body .sl-in', '6'); h.click('.practice-body [data-begin]'); finish(h, 'butterfly');
  h.input('.practice-body [data-after] .sl-in', '2'); h.timed();
  h.click('.practice-body [data-again]');
  assert.equal(q(h, '.sl-num').textContent, '—'); assert.equal(q(h, '[data-begin]').disabled, false);
  for (const [k, v] of h.store) assert.equal(/Было|"before"|"after"/.test(String(v)), false, k);
});

test('practices outside the list start immediately without a rating screen', () => {
  const h = harness(); h.context.appTest.openPractice('voice', { start: true, rating: true }); h.flush();
  assert.equal(q(h, '[data-begin]'), null); assert(q(h, '#criticField'));
});

for (const id of QUICK) {
  test(`${id}: starts at once; the end asks how it is now with three answers`, () => {
    const h = harness(); open(h, id);
    assert.equal(q(h, '.sl-in'), null); assert.equal(q(h, '[data-begin]'), null);
    finish(h, id);
    assert.equal(q(h, '[data-after]'), null);
    const opts = [...h.document.querySelectorAll('.practice-body [data-felt]')];
    assert.deepEqual(opts.map(b => b.textContent), ['Легче', 'Так же', 'Тяжелее']);
    assert.equal(q(h, '[data-felt-note]').textContent, '');
    opts[2].click(); h.flush();
    assert.match(q(h, '[data-felt-note]').textContent, /Это не провал/);
    assert.equal(opts[2].getAttribute('aria-pressed'), 'true'); assert.equal(opts[0].getAttribute('aria-pressed'), 'false');
    opts[0].click(); h.flush();
    assert.match(q(h, '[data-felt-note]').textContent, /Запомни, что именно помогло/);
    for (const [k, v] of h.store) assert.equal(/Легче|Тяжелее|felt/.test(String(v)), false, k);
    assert.equal(h.errors.length, 0, h.errors.join());
  });
}

for (const id of SLEEP) {
  test(`${id}: no rating at the start and none at the end`, () => {
    const h = harness(); open(h, id);
    assert.equal(q(h, '.sl-in'), null); assert.equal(q(h, '[data-begin]'), null);
    finish(h, id);
    assert.equal(q(h, '[data-after]'), null); assert.equal(q(h, '[data-felt-box]'), null);
    assert.equal(h.errors.length, 0, h.errors.join());
  });
}
