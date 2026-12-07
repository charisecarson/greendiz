const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadAuthor } = require('../content.js');
const home = fs.readFileSync(path.join(__dirname, '../../site/index.html'), 'utf8');

test('home author block has the same contact line as /o-proekte/', () => {
  const A = loadAuthor();
  const m = home.match(/<section class="author-contact"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(m, 'нет блока контакта на главной');
  assert.ok(m[1].includes(A.contact.heading) && m[1].includes(A.contact.text));
  assert.ok(m[1].includes(`href="mailto:${A.email}"`));
  assert.ok(home.indexOf('id="author-title"') < home.indexOf('class="author-contact"'));
});
