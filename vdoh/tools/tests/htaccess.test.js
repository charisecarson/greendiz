const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ht = fs.readFileSync(path.join(__dirname, '../../site/.htaccess'), 'utf8');

test('www redirects to the bare domain in one step, before the https redirect', () => {
  const cond = ht.match(/RewriteCond %\{HTTP_HOST\} (\S+) \[NC\]\n\s*RewriteRule \^ (\S+) \[R=301,L\]/);
  assert.ok(cond, 'нет правила www');
  const host = new RegExp(cond[1], 'i');
  assert.ok(host.test('www.vdoh-s-kotom.ru') && host.test('WWW.vdoh-s-kotom.ru:443'));
  assert.ok(!host.test('vdoh-s-kotom.ru') && !host.test('www.vdoh-s-kotom.ru.evil.com'));
  assert.equal(cond[2], 'https://vdoh-s-kotom.ru%{REQUEST_URI}');
  assert.ok(ht.indexOf('HTTP_HOST} ^www') < ht.indexOf('X-Forwarded-Proto'));
});
