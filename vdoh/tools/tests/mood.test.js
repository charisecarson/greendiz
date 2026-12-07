const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/app-dom.cjs');
const counts = require('./helpers/counts.cjs');

test('mood recommendations wait for the button and retain the previous all-matching action', () => {
  const h = harness({ storage: { 'vdoh-hidden': '["exhale"]' } });
  h.context.appTest.setMood({ x: .1, y: .15 }, ['тревожно']);
  h.context.appTest.renderMoodOut();
  assert.equal(h.document.querySelectorAll('#moodOut [data-rec]').length, 0);
  assert.equal(h.document.querySelector('#pickResult').innerHTML, '');
  assert.equal(h.document.querySelector('#moodOut [data-all]').textContent, 'Показать подходящие практики');
  h.click('#moodOut [data-long]');
  assert.equal(h.document.querySelectorAll('#moodOut [data-rec]').length, 0);
  h.click('#moodOut [data-all]');
  assert.ok(h.document.querySelector('#pickResult a.pcard'));
  assert.equal(h.document.querySelector('#shelves').hidden, true);
  assert.equal(h.document.querySelector('#pickResult a.pcard[href="/praktiki/dlinnyj-vydoh/"]'), null);
  h.context.appTest.goTests();
  assert.equal(h.document.querySelector('#shelves').hidden, false);
  assert.equal(h.document.querySelector(`#testList a.tcard[href="/testy/${counts.anxiety.slug}/"]`).getAttribute('href'), `/testy/${counts.anxiety.slug}/`);
});

test('field labels name both ends of every axis', () => {
  const h = harness();
  const rows = [...h.document.querySelectorAll('#now .mood-axes')].map(r => [...r.children].map(c => c.textContent));
  assert.deepEqual(rows, [['↑ много энергии'], ['← неприятно', '↓ мало энергии', 'приятно →']]);
  assert.ok([...h.document.querySelectorAll('#now .mood-axes')].every(r => r.getAttribute('aria-hidden') === 'true'));
  assert.equal(h.document.querySelector('#now .field-wrap').firstElementChild.classList.contains('mood-axes-top'), true);
});
