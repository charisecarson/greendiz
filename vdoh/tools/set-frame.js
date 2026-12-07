const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'design/stretch');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = name => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };

const BOARD = opt('--board') || path.join(DIR, 'board2.html');
const SVG_DIR = opt('--svg-dir') || path.join(DIR, 'svg');
const LIST = opt('--list');

const BAD = /<\s*(script|image|text|filter|mask|clipPath|foreignObject|use|iframe|object|embed|animate|set)\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?!#)/i;

const listFrames = query => {
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'site/js/exercises.js'), 'utf8') + ';this.E = EXERCISES;', ctx);
  const q = query.toLowerCase();
  const found = Object.values(ctx.E).filter(e => e.id === query || e.n.toLowerCase().includes(q));
  if (!found.length) { console.log('Не найдено'); return; }
  for (const e of found) console.log(`${e.id} «${e.n}»: ${e.frames.map((f, i) => `${i + 1}=${f.k}${f.side === 2 ? ' (вторая сторона)' : ''}${f.start ? ' (старт)' : ''}`).join(', ')}`);
};
if (LIST !== null) { listFrames(LIST); process.exit(0); }

if (!args.length) {
  console.error('Использование: node tools/set-frame.js ключ=файл.svg [ключ=файл.svg ...]\n       node tools/set-frame.js --list «название упражнения»');
  process.exit(1);
}

let html = fs.readFileSync(BOARD, 'utf8');
const done = [];
for (const pair of args) {
  const eq = pair.indexOf('=');
  const key = pair.slice(0, eq), file = pair.slice(eq + 1);
  if (eq < 0 || !/^[A-Za-z0-9_-]+$/.test(key) || !fs.existsSync(file)) { console.error(`Не понял «${pair}»`); process.exit(1); }
  let src = file;
  const rawText = fs.readFileSync(file, 'utf8');
  const normalized = /<svg[^>]*viewBox="0 0 60000 72000"[^>]*>\s*<g transform="translate\(/.test(rawText) && !/<style|class=/.test(rawText);
  if (!normalized) {
    src = path.join(require('os').tmpdir(), `set-frame-${process.pid}-${key}.svg`);
    const r = spawnSync('python3', [path.join(DIR, 'normalize_corel.py'), file, src], { encoding: 'utf8' });
    if (r.status !== 0) { console.error(`${key}: ${(r.stderr || r.stdout).trim()}`); process.exit(1); }
  }
  const svg = fs.readFileSync(src, 'utf8');
  if (!/^\s*<svg[\s>]/.test(svg)) { console.error(`${key}: не SVG`); process.exit(1); }
  if (!/viewBox="0 0 60000 72000"/.test(svg)) { console.error(`${key}: viewBox должен быть 0 0 60000 72000`); process.exit(1); }
  if (BAD.test(svg)) { console.error(`${key}: в файле есть недопустимое содержимое (скрипты, растровые вставки, текст, эффекты, внешние ссылки)`); process.exit(1); }
  const uri = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  const re = new RegExp(`((?:^|[\\s{,])"?${key.replace(/[-]/g, '\\-')}"?: ")data:image/svg\\+xml;base64,[A-Za-z0-9+/=]+(")`, 'm');
  const start = html.indexOf('const IMG = {'), end = html.indexOf('\n};', start);
  if (start < 0 || end < 0) { console.error('В board2.html не найден объект IMG'); process.exit(1); }
  const block = html.slice(start, end);
  let status;
  if (re.test(block)) { html = html.slice(0, start) + block.replace(re, (m, a, b) => a + uri + b) + html.slice(end); status = 'заменён'; }
  else { const comma = html.slice(0, end).trimEnd().endsWith(',') ? '' : ','; html = html.slice(0, end) + `${comma}\n  ${/^[A-Za-z_]\w*$/.test(key) ? key : JSON.stringify(key)}: "${uri}"` + html.slice(end); status = 'добавлен'; }
  fs.mkdirSync(SVG_DIR, { recursive: true });
  fs.writeFileSync(path.join(SVG_DIR, `${key}.svg`), svg);
  done.push(`${key}: ${status}`);
}

const a = html.indexOf('const IMG = {'), b = html.indexOf('\nconst STATUS', a);
const sandbox = {};
vm.runInNewContext(html.slice(a, b).replace(/^const IMG =/, 'IMG ='), sandbox);
for (const pair of args) { const k = pair.slice(0, pair.indexOf('=')); if (!/^data:image\/svg\+xml;base64,/.test(sandbox.IMG[k] || '')) { console.error(`${k}: после записи IMG разобрался неверно, board2.html не изменён`); process.exit(1); } }
fs.writeFileSync(BOARD, html);
console.log(done.join('\n'));
console.log('Дальше: node tools/build-exercises.js, затем node tools/build.js https://vdoh-s-kotom.ru');
