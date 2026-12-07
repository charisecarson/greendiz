const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..'), SITE = path.join(ROOT, 'site');
const DIR = path.join(__dirname, 'design/stretch');
const DB_FILE = process.argv[2] || 'BOARD-DB-2026-11-11.json';
const OUT_DATA = path.join(ROOT, 'src/data/exercises.js');
const OUT_IMG = path.join(SITE, 'img/exercises');

const db = JSON.parse(fs.readFileSync(path.join(DIR, DB_FILE), 'utf8'));
const html = fs.readFileSync(path.join(DIR, 'board2.html'), 'utf8');
const lines = html.split('\n');

const line = name => {
  const l = lines.find(x => x.startsWith(`const ${name} = `));
  if (!l) throw new Error(`board2.html: нет const ${name}`);
  return l.slice(l.indexOf('=') + 1).trim().replace(/;$/, '');
};
const EX = JSON.parse(line('EX'));
const DATA_DEF = JSON.parse(line('DATA_DEF'));
const a = lines.findIndex(x => x.startsWith('const IMG ='));
const b = lines.findIndex((x, i) => i > a && x.startsWith('const STATUS'));
if (a < 0 || b < 0) throw new Error('board2.html: не найден объект IMG');
const sandbox = {};
vm.runInNewContext(lines.slice(a, b).join('\n').replace(/^const IMG =/, 'IMG ='), sandbox);
const IMG = sandbox.IMG;

const BREATH = { c18: [2, 4], n51: [4, 6] };
const SD_MAX = 75;
const LD_MAX = 700;
const exById = Object.fromEntries(EX.map(e => [e.id, e]));
const errors = [];
const fail = m => errors.push(m);

const frameKeys = e => {
  const out = [];
  const chain = (first, prefix) => { if (!e[first]) return []; const l = [e[first]]; for (let n = 2; e[prefix + n]; n++) l.push(e[prefix + n]); return l; };
  const start = e.start ? [{ k: e.start, start: true }] : [];
  if (e.sides === 2) {
    const s1 = chain('img', 'img').map(k => ({ k, side: 1 }));
    const s2 = chain('mimg', 'mimg').map(k => ({ k, side: 2 }));
    const start2 = e.start && e.start2 && s2.length ? [{ k: e.start, start: true, side: 2 }] : [];
    return out.concat(start, s1, start2, s2);
  }
  return out.concat(start, chain('img', 'img').map(k => ({ k })));
};

const sets = db.order;
const ids = [...new Set(Object.values(sets).flat())];
const exercises = {};
const used = new Set();

for (const id of ids) {
  const e = exById[id];
  if (!e) { fail(`${id}: нет в EX`); continue; }
  const m = { ...(DATA_DEF[id] || {}), ...(db.warmcfg[id] || {}) };
  const frames = frameKeys(e);
  if (!frames.length) fail(`${id}: нет кадров`);
  frames.forEach(f => { if (!/^[A-Za-z0-9_-]+$/.test(f.k)) fail(`${id}: недопустимое имя кадра ${f.k}`); else if (typeof IMG[f.k] !== 'string') fail(`${id}: кадра ${f.k} нет в IMG`); else used.add(f.k); });
  const s = Number(m.s);
  if (!(s > 0)) fail(`${id}: нет секунд`);
  if (!m.name) fail(`${id}: нет названия`);
  if (!m.sd || m.sd.length > SD_MAX) fail(`${id}: sd ${m.sd ? m.sd.length : 0} знаков`);
  if (!m.ld || m.ld.length > LD_MAX) fail(`${id}: ld ${m.ld ? m.ld.length : 0} знаков`);
  const sides = e.sides === 2 ? 2 : 1;
  const mid = typeof m.mid === 'string' ? m.mid : (sides === 2 || e.swap ? 'смена стороны' : 'нет');
  const hint = m.hint === '0' ? 0 : 1;
  const ex = { id, n: m.name, p: m.part || '', s, sides, mid, eq: m.eq || 'нет', every: m.every || '', anim: m.anim || '', hint, what: (m.what || '').trim(), sd: m.sd, ld: m.ld, frames };
  if (BREATH[id]) {
    const cycle = BREATH[id][0] + BREATH[id][1];
    if (m.part !== 'дыхание') fail(`${id}: ритм дыхания задан, а часть тела не «дыхание»`);
    if (s % cycle) fail(`${id}: время ${s} с не кратно циклу дыхания ${cycle} с`);
    ex.breath = BREATH[id];
  }
  exercises[id] = ex;
}

const SET_FIELDS = { stretch: 'stretch', short: 'short', full: 'full' };
const setOut = {};
for (const [k, list] of Object.entries(sets)) {
  if (!SET_FIELDS[k]) { fail(`неизвестный набор ${k}`); continue; }
  setOut[k] = list;
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

fs.mkdirSync(OUT_IMG, { recursive: true });
const keep = new Set([...used].map(k => `${k}.svg`));
for (const f of fs.readdirSync(OUT_IMG)) if (!keep.has(f)) fs.unlinkSync(path.join(OUT_IMG, f));
for (const k of used) {
  const m = /^data:image\/svg\+xml;base64,(.+)$/.exec(IMG[k]);
  if (!m) { console.error(`${k}: не SVG data-URI`); process.exit(1); }
  fs.writeFileSync(path.join(OUT_IMG, `${k}.svg`), Buffer.from(m[1], 'base64'));
}

const body = Object.values(exercises).map(x => `  ${x.id}: ${JSON.stringify(x)}`).join(',\n');
const setBody = Object.entries(setOut).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(',\n');
fs.writeFileSync(OUT_DATA, `export const EXERCISES = {\n${body}\n};\nexport const EXERCISE_SETS = {\n${setBody}\n};\n`);
fs.writeFileSync(path.join(SITE, 'js/exercises.js'), require('./build.js').assemble('js/exercises.js'));

const total = list => list.reduce((n, id) => n + exercises[id].s, 0);
const fmt = t => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
for (const [k, list] of Object.entries(setOut)) console.log(`${k}: ${list.length} упражнений, ${fmt(total(list))}`);
console.log(`кадров: ${used.size}, упражнений: ${ids.length}`);
