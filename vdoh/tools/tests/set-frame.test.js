const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const SCRIPT = path.join(ROOT, 'tools/set-frame.js');
const BOARD = path.join(ROOT, 'tools/design/stretch/board2.html');

const sandbox = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'set-frame-'));
  const board = path.join(dir, 'board2.html');
  fs.copyFileSync(BOARD, board);
  return { dir, board, svgDir: path.join(dir, 'svg') };
};
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60000 72000">\n<g transform="translate(0 0)">${body}</g></svg>`;
const run = (box, pairs) => {
  const files = pairs.map(([k, text]) => { const f = path.join(box.dir, `${k}.src.svg`); fs.writeFileSync(f, text); return `${k}=${f}`; });
  return spawnSync('node', [SCRIPT, '--board', box.board, '--svg-dir', box.svgDir, ...files], { encoding: 'utf8' });
};
const readIMG = board => {
  const html = fs.readFileSync(board, 'utf8');
  const a = html.indexOf('const IMG = {'), b = html.indexOf('\nconst STATUS', a);
  const sb = {};
  vm.runInNewContext(html.slice(a, b).replace(/^const IMG =/, 'IMG ='), sb);
  return sb.IMG;
};
const decode = uri => Buffer.from(uri.split(',')[1], 'base64').toString();

test('set-frame replaces a plain key, a key inside the spread line and adds a new key', () => {
  const box = sandbox();
  const before = readIMG(box.board);
  const r = run(box, [['up1', svg('<path d="M0 0L1 1Z"/>')], ['1a-0', svg('<path d="M0 0L2 2Z"/>')], ['brandnew', svg('<path d="M0 0L3 3Z"/>')]]);
  assert.equal(r.status, 0, r.stderr);
  const after = readIMG(box.board);
  assert.equal(decode(after.up1), svg('<path d="M0 0L1 1Z"/>'));
  assert.equal(decode(after['1a-0']), svg('<path d="M0 0L2 2Z"/>'));
  assert.equal(decode(after.brandnew), svg('<path d="M0 0L3 3Z"/>'));
  assert.equal(Object.keys(after).length, Object.keys(before).length + 1);
  for (const k of Object.keys(before)) if (!['up1', '1a-0'].includes(k)) assert.equal(after[k], before[k], k);
  assert.ok(fs.existsSync(path.join(box.svgDir, 'up1.svg')));
  assert.match(r.stdout, /up1: заменён/);
  assert.match(r.stdout, /brandnew: добавлен/);
});

test('set-frame rejects a wrong viewBox and dangerous content and leaves the board untouched', () => {
  const box = sandbox();
  const original = fs.readFileSync(box.board, 'utf8');
  for (const bad of ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g transform="translate(0 0)"><path fill="#112233" d="M0 0Z"/></g></svg>', svg('<script>alert(1)</script>'), svg('<image href="x.png"/>'), svg('<path onclick="x()" d="M0 0Z"/>')]) {
    const r = run(box, [['up1', bad]]);
    assert.notEqual(r.status, 0);
  }
  assert.equal(fs.readFileSync(box.board, 'utf8'), original);
});

test('set-frame lists frames by exercise name', () => {
  const r = spawnSync('node', [SCRIPT, '--list', 'Дыхание'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /n51 «Дыхание»: 1=brs, 2=brsm2/);
});
