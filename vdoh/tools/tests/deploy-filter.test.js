const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const repo = path.resolve(__dirname, '..');
const site = path.resolve(repo, '../site');

test('the FTP list covers every published entry of site/ and nothing that is gone', () => {
  const rules = fs.readFileSync(path.join(repo, 'deploy.filter'), 'utf8').split('\n').map(x => x.trim()).filter(Boolean);
  const listed = rules.filter(r => r.startsWith('+ /')).map(r => r.slice(3).replace(/\/\*\*\*$/, ''));
  for (const name of fs.readdirSync(site)) if (name !== 'sw.js') assert.ok(listed.includes(name), `нет в deploy.filter: ${name}`);
  for (const name of listed) assert.ok(fs.existsSync(path.join(site, name)), `лишнее в deploy.filter: ${name}`);
  assert.ok(rules.includes('- /sw.js'));
  assert.equal(rules.at(-1), '- *');
});
