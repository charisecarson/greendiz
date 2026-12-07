#!/usr/bin/env node
// Отчёт о мёртвом коде. Только читает файлы, ничего не меняет.
// node tools/dead-code.js [--section=css,exports,data,files] [--all] [--json] [--min=БАЙТ]
const fs = require('fs'), path = require('path'), zlib = require('zlib'), vm = require('vm');
const acorn = require('./node_modules/acorn');

const ROOT = path.join(__dirname, '..'), SITE = path.join(ROOT, 'site'), SRC = path.join(ROOT, 'src'), TOOLS = __dirname;
const args = process.argv.slice(2);
const opt = k => { const a = args.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : null; };
const SECTIONS = (opt('section') || 'css,exports,data,files').split(',');
const SHOW_ALL = args.includes('--all'), AS_JSON = args.includes('--json'), MIN = Number(opt('min') || 0);
const LIMIT = SHOW_ALL ? Infinity : 40;

const read = f => fs.readFileSync(f, 'utf8');
const walk = (dir, ok = () => true, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, ok, out); else if (ok(p)) out.push(p);
  }
  return out;
};
const rel = (p, base = ROOT) => path.relative(base, p).split(path.sep).join('/');
const gz = s => zlib.gzipSync(Buffer.from(s)).length;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bytes = s => Buffer.byteLength(s);
const lineOf = (text, pos) => text.slice(0, pos).split('\n').length;
const fmt = n => n >= 1024 ? `${(n / 1024).toFixed(1)} КБ` : `${n} Б`;

const srcFiles = walk(SRC, f => f.endsWith('.js'));
const toolFiles = walk(TOOLS, f => f.endsWith('.js') && !f.includes(`${path.sep}tests${path.sep}`) && path.basename(f) !== 'dead-code.js');
const testFiles = walk(path.join(TOOLS, 'tests'), f => f.endsWith('.js') || f.endsWith('.cjs'));
const htmlFiles = walk(SITE, f => f.endsWith('.html'));
const contentFiles = walk(path.join(ROOT, 'content'), f => f.endsWith('.json'));
const templateFiles = walk(path.join(ROOT, 'templates'));
const cssFile = path.join(SITE, 'css/style.css');

const texts = files => files.map(read).join('\n');
const jsText = texts([...srcFiles, ...toolFiles]);
const allText = [jsText, texts(htmlFiles), texts(contentFiles), texts(templateFiles)].join('\n');

const parse = (code, file) => {
  const base = { ecmaVersion: 'latest', allowHashBang: true, allowReturnOutsideFunction: true };
  try { return acorn.parse(code, { ...base, sourceType: file.endsWith('.cjs') || toolFiles.includes(file) || testFiles.includes(file) ? 'script' : 'module' }); }
  catch (e) {
    try { return acorn.parse(code, { ...base, sourceType: 'script' }); } catch (e2) { return null; }
  }
};
const children = n => {
  const out = [];
  for (const k of Object.keys(n)) {
    if (k === 'type' || k === 'start' || k === 'end') continue;
    const v = n[k];
    if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && out.push([k, x]));
    else if (v && typeof v.type === 'string') out.push([k, v]);
  }
  return out;
};
const patternNames = (p, out = []) => {
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(x => patternNames(x.type === 'RestElement' ? x.argument : x.value, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach(x => patternNames(x, out));
  else if (p.type === 'AssignmentPattern') patternNames(p.left, out);
  else if (p.type === 'RestElement') patternNames(p.argument, out);
  return out;
};

const parsed = new Map();
for (const f of [...srcFiles, ...toolFiles]) {
  const code = read(f), ast = parse(code, f);
  parsed.set(f, { code, ast });
}

// ---------- чтения свойств и строки (для полей данных) ----------
const reads = { code: new Set(), tests: new Set() }, literals = new Set();
function collectReads(ast, into, lit) {
  const visit = (n, parent, key) => {
    if (n.type === 'MemberExpression') {
      if (!n.computed && n.property.type === 'Identifier') into.add(n.property.name);
      else if (n.computed && n.property.type === 'Literal' && typeof n.property.value === 'string') into.add(n.property.value);
    } else if (n.type === 'ObjectPattern') {
      n.properties.forEach(p => { if (p.type === 'Property' && !p.computed) into.add(p.key.name || String(p.key.value)); });
    } else if (n.type === 'Literal' && typeof n.value === 'string' && lit && !(parent && parent.type === 'Property' && key === 'key' && !parent.computed)) {
      lit.add(n.value);
    } else if (n.type === 'TemplateElement' && lit) {
      lit.add(n.value.cooked);
    } else if (n.type === 'Property' && parent && parent.type === 'ObjectExpression' && n.shorthand === false && n.key.type === 'Identifier') {
      // ключ литерала — запись, не чтение
    }
    children(n).forEach(([k, c]) => visit(c, n, k));
  };
  visit(ast, null, null);
}
for (const [f, { ast }] of parsed) if (ast) collectReads(ast, reads.code, literals);
for (const f of testFiles) { const ast = parse(read(f), f); if (ast) collectReads(ast, reads.tests, null); }

const results = {};
const add = (sec, item) => (results[sec] = results[sec] || []).push(item);

// ---------- CSS ----------
function parseCss(text) {
  const rules = [], keyframes = [], fonts = [];
  const strip = (s, i) => {
    while (i < s.length) {
      if (s[i] === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; } else break;
    }
    return i;
  };
  const matchBrace = (s, i) => {
    let d = 0;
    for (; i < s.length; i++) {
      const c = s[i];
      if (c === '"' || c === "'") { const q = c; i++; while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; } }
      else if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 1; }
      else if (c === '{') d++;
      else if (c === '}') { d--; if (d === 0) return i; }
    }
    return s.length - 1;
  };
  const block = (from, to, ctx) => {
    let i = from;
    while (i < to) {
      i = strip(text, i);
      if (i >= to) break;
      let j = i, paren = 0;
      for (; j < to; j++) {
        const c = text[j];
        if (c === '"' || c === "'") { const q = c; j++; while (j < to && text[j] !== q) { if (text[j] === '\\') j++; j++; } }
        else if (c === '(') paren++;
        else if (c === ')') paren--;
        else if (paren === 0 && (c === '{' || c === ';')) break;
      }
      const prelude = text.slice(i, j).replace(/\/\*[\s\S]*?\*\//g, '').trim();
      if (text[j] === ';') { i = j + 1; continue; }
      const end = matchBrace(text, j);
      if (prelude.startsWith('@')) {
        const name = prelude.match(/^@([\w-]+)/)[1];
        if (/^(media|supports|layer|container)$/.test(name)) block(j + 1, end, `${ctx} ${prelude}`.trim());
        else if (/keyframes$/.test(name)) keyframes.push({ name: prelude.split(/\s+/)[1], start: i, end: end + 1, bytes: end + 1 - i });
        else if (name === 'font-face') fonts.push({ body: text.slice(j, end + 1) });
      } else if (prelude) rules.push({ sel: prelude, start: i, end: end + 1, ctx, body: text.slice(j + 1, end) });
      i = end + 1;
    }
  };
  block(0, text.length, '');
  return { rules, keyframes, fonts };
}
const splitTop = s => {
  const out = []; let d = 0, cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--;
    if (c === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};
const dropFunctional = s => {
  const re = /:(not|is|where|has|matches)\(/;
  let m;
  while ((m = re.exec(s))) {
    let d = 1, i = m.index + m[0].length;
    while (i < s.length && d) { if (s[i] === '(') d++; else if (s[i] === ')') d--; i++; }
    s = s.slice(0, m.index) + s.slice(i);
  }
  return s;
};
const required = sel => {
  let s = sel.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  const attrs = [...s.matchAll(/\[\s*(data-[\w-]+)/g)].map(m => m[1]);
  s = s.replace(/\[[^\]]*\]/g, '');
  s = dropFunctional(s);
  return {
    classes: [...s.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]),
    ids: [...s.matchAll(/#(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]),
    attrs
  };
};

if (SECTIONS.includes('css')) {
  const css = read(cssFile), { rules, keyframes } = parseCss(css);
  const tokens = new Set(allText.match(/[\w-]+/g)), testWords = new Set(texts(testFiles).match(/[\w-]+/g)), dyn = new Map();
  const dynamicHint = name => {
    if (dyn.has(name)) return dyn.get(name);
    let hint = null;
    const parts = name.split('-');
    for (let i = 1; i < parts.length && !hint; i++) {
      const prefix = `${parts.slice(0, i).join('-')}-`;
      if (new RegExp(`(?<![\\w-])${esc(prefix)}(?:\\$\\{|['"\`]\\s*\\+)`).test(jsText)) hint = `${prefix}\${…}`;
    }
    for (let i = 1; i < parts.length && !hint; i++) {
      const suffix = `-${parts.slice(i).join('-')}`;
      if (new RegExp(`\\}${esc(suffix)}(?![\\w-])`).test(jsText)) hint = `\${…}${suffix}`;
    }
    dyn.set(name, hint);
    return hint;
  };
  const status = (kind, name) => {
    if (tokens.has(name)) return null;
    if (kind === 'attr') {
      const camel = name.replace(/^data-/, '').replace(/-(\w)/g, (m, c) => c.toUpperCase());
      if (new RegExp(`dataset(?:\\.|\\[['"])${esc(camel)}(?![\\w$])`).test(allText)) return null;
    }
    if (testWords.has(name)) return { conf: 'средняя', why: 'нет в HTML и src/, но имя есть в tools/tests (проверить тест)' };
    const hint = kind === 'class' ? dynamicHint(name) : null;
    return hint ? { conf: 'средняя', why: `имя может собираться из строки: ${hint}` } : { conf: 'высокая', why: `${kind === 'class' ? 'класса' : kind === 'id' ? 'id' : 'атрибута'} нет ни в HTML, ни в src/, ни в tools/` };
  };
  for (const r of rules) {
    const branches = splitTop(r.sel).map(sel => {
      const { classes, ids, attrs } = required(sel);
      const bad = [];
      classes.forEach(c => { const s = status('class', c); if (s) bad.push({ token: `.${c}`, ...s }); });
      ids.forEach(c => { const s = status('id', c); if (s) bad.push({ token: `#${c}`, ...s }); });
      attrs.forEach(c => { const s = status('attr', c); if (s) bad.push({ token: `[${c}]`, ...s }); });
      return { sel, bad };
    });
    const deadBranches = branches.filter(b => b.bad.length);
    if (!deadBranches.length) continue;
    const conf = deadBranches.some(b => b.bad.every(x => x.conf === 'средняя')) || deadBranches.some(b => b.bad.some(x => x.conf === 'средняя')) ? 'средняя' : 'высокая';
    const all = deadBranches.length === branches.length;
    const size = all ? bytes(css.slice(r.start, r.end)) : deadBranches.reduce((a, b) => a + bytes(b.sel) + 2, 0);
    add('css', {
      kind: all ? 'правило' : 'часть списка селекторов', line: lineOf(css, r.start), name: all ? r.sel : deadBranches.map(b => b.sel).join(', '),
      start: r.start, end: r.end, whole: all, bytes: size, conf, why: [...new Set(deadBranches.flatMap(b => b.bad.map(x => `${x.token}: ${x.why}`)))].slice(0, 3).join('; '), ctx: r.ctx, text: all ? css.slice(r.start, r.end) : deadBranches.map(b => b.sel).join(', ')
    });
  }
  const cssRest = css;
  for (const k of keyframes) {
    const used = new RegExp(`(?<![\\w-])${esc(k.name)}(?![\\w-])`, 'g');
    const inCss = (cssRest.match(used) || []).length - 1;
    const inJs = used.test(jsText);
    if (inCss > 0 || inJs) continue;
    add('css', { kind: '@keyframes', line: lineOf(css, k.start), name: k.name, bytes: k.bytes, conf: 'высокая', why: 'имя не встречается ни в одном animation и в коде', text: css.slice(k.start, k.end) });
  }
  const defs = new Map();
  for (const m of css.matchAll(/(--[\w-]+)\s*:/g)) defs.set(m[1], (defs.get(m[1]) || 0) + 1);
  for (const [v, n] of defs) {
    const re = new RegExp(`var\\(\\s*${esc(v)}(?![\\w-])`);
    if (re.test(css)) continue;
    const setByJs = new RegExp(`${esc(v)}(?![\\w-])`).test(jsText + texts(htmlFiles));
    const sz = [...css.matchAll(new RegExp(`${esc(v)}\\s*:[^;}]*;?`, 'g'))].reduce((a, m) => a + bytes(m[0]), 0);
    add('css', { kind: 'переменная', line: lineOf(css, css.indexOf(v)), name: v, bytes: sz, conf: setByJs ? 'низкая' : 'высокая', why: setByJs ? 'нигде нет var(), но имя есть в коде/HTML (возможно, читается из JS)' : 'нет ни одного var() и упоминаний в коде', text: v });
  }
}

// ---------- модули и экспорты ----------
const modules = new Map();
const keyOf = f => rel(f, SRC);
if (SECTIONS.includes('exports') || SECTIONS.includes('data')) {
  const manifest = JSON.parse(read(path.join(SRC, 'scripts.json')));
  const entries = new Set();
  Object.values(manifest.scripts).forEach(s => s.parts.forEach(p => entries.add(p)));
  Object.values(manifest.bundles || {}).forEach(p => entries.add(p));
  const resolveImport = (from, spec) => spec.startsWith('.') ? keyOf(path.resolve(path.dirname(path.join(SRC, from)), spec)) : null;
  for (const f of srcFiles) {
    const { code, ast } = parsed.get(f), key = keyOf(f);
    const m = { key, size: bytes(code), code, ast, exports: [], decls: [], imports: [], effects: 0, star: false, refs: new Map(), failed: !ast };
    modules.set(key, m);
    if (!ast) continue;
    for (const n of ast.body) {
      if (n.type === 'ImportDeclaration') {
        const from = resolveImport(key, n.source.value);
        n.specifiers.forEach(s => m.imports.push({ from, name: s.type === 'ImportSpecifier' ? s.imported.name : s.type === 'ImportNamespaceSpecifier' ? '*' : 'default' }));
        if (!n.specifiers.length) m.imports.push({ from, name: null });
      } else if (n.type === 'ExportAllDeclaration') {
        m.star = true; m.imports.push({ from: resolveImport(key, n.source.value), name: '*' });
      } else if (n.type === 'ExportNamedDeclaration') {
        if (n.source) {
          const from = resolveImport(key, n.source.value);
          n.specifiers.forEach(s => { m.imports.push({ from, name: s.local.name }); m.exports.push({ name: s.exported.name, local: null, start: n.start, end: n.end, reexport: true }); });
        } else if (n.declaration) {
          const d = n.declaration;
          if (d.type === 'VariableDeclaration') d.declarations.forEach(x => patternNames(x.id).forEach(name => { m.exports.push({ name, local: name, start: x.start, end: x.end }); m.decls.push({ name, start: x.start, end: x.end, exported: true }); }));
          else { m.exports.push({ name: d.id.name, local: d.id.name, start: n.start, end: n.end }); m.decls.push({ name: d.id.name, start: n.start, end: n.end, exported: true }); }
        } else n.specifiers.forEach(s => m.exports.push({ name: s.exported.name, local: s.local.name, start: s.start, end: s.end, spec: true }));
      } else if (n.type === 'ExportDefaultDeclaration') {
        m.exports.push({ name: 'default', local: null, start: n.start, end: n.end });
      } else if (n.type === 'VariableDeclaration') {
        n.declarations.forEach(x => patternNames(x.id).forEach(name => m.decls.push({ name, start: x.start, end: x.end, exported: false })));
        if (n.declarations.some(x => x.init && /Call|New/.test(x.init.type) && !/^(Object|Set|Map)\b/.test(code.slice(x.init.start, x.init.end)))) m.effects++;
      } else if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') {
        m.decls.push({ name: n.id.name, start: n.start, end: n.end, exported: false });
      } else m.effects++;
    }
    const counts = new Map();
    const walkExpr = (n, parent, key) => {
      if (n.type === 'Identifier') { counts.set(n.name, (counts.get(n.name) || 0) + 1); return; }
      if (n.type === 'ImportDeclaration') return;
      if (n.type === 'ExportNamedDeclaration' && !n.declaration) { return; }
      if (n.type === 'MemberExpression') { walkExpr(n.object, n, 'object'); if (n.computed) walkExpr(n.property, n, 'property'); return; }
      if (n.type === 'Property' || n.type === 'MethodDefinition' || n.type === 'PropertyDefinition') {
        if (n.computed) walkExpr(n.key, n, 'key');
        if (n.value) walkExpr(n.value, n, 'value');
        return;
      }
      if (n.type === 'VariableDeclarator') { walkPattern(n.id); if (n.init) walkExpr(n.init, n, 'init'); return; }
      if (/^Function/.test(n.type) || n.type === 'ArrowFunctionExpression') {
        n.params.forEach(walkPattern); if (n.body) walkExpr(n.body, n, 'body'); return;
      }
      if (n.type === 'CatchClause') { if (n.param) walkPattern(n.param); walkExpr(n.body, n, 'body'); return; }
      if (n.type === 'LabeledStatement') { walkExpr(n.body, n, 'body'); return; }
      if (n.type === 'BreakStatement' || n.type === 'ContinueStatement') return;
      children(n).forEach(([k, c]) => walkExpr(c, n, k));
    };
    const walkPattern = p => {
      if (!p) return;
      if (p.type === 'ObjectPattern') p.properties.forEach(x => { if (x.type === 'RestElement') walkPattern(x.argument); else { if (x.computed) walkExpr(x.key, x, 'key'); walkPattern(x.value); } });
      else if (p.type === 'ArrayPattern') p.elements.forEach(walkPattern);
      else if (p.type === 'AssignmentPattern') { walkPattern(p.left); walkExpr(p.right, p, 'right'); }
      else if (p.type === 'RestElement') walkPattern(p.argument);
      else if (p.type === 'MemberExpression') walkExpr(p, null, null);
    };
    walkExpr(ast, null, null);
    m.refs = counts;
  }
  const imported = new Map();
  for (const m of modules.values()) for (const i of m.imports) {
    if (!i.from) continue;
    if (!imported.has(i.from)) imported.set(i.from, new Map());
    const mm = imported.get(i.from);
    if (!mm.has(i.name)) mm.set(i.name, []);
    mm.get(i.name).push(m.key);
  }
  const reach = new Set(), stack = [...entries];
  while (stack.length) {
    const k = stack.pop();
    if (reach.has(k) || !modules.has(k)) continue;
    reach.add(k);
    modules.get(k).imports.forEach(i => i.from && stack.push(i.from));
  }
  const toolTok = new Set(texts(toolFiles).match(/[A-Za-z_$][\w$]*/g)), testTok = new Set(texts(testFiles).match(/[A-Za-z_$][\w$]*/g));
  const siteJs = texts(walk(path.join(SITE, 'js'), f => f.endsWith('.js'))).length;

  for (const m of modules.values()) {
    if (m.failed) { add('exports', { kind: 'не разобран', name: m.key, bytes: 0, conf: 'низкая', why: 'acorn не смог разобрать файл' }); continue; }
    if (!reach.has(m.key)) add('modules', { kind: 'модуль', name: `src/${m.key}`, bytes: m.size, conf: 'высокая', why: 'не входит в parts и не достижим по import ни от одного входа' });
    const imp = imported.get(m.key) || new Map();
    if (SECTIONS.includes('exports')) {
      const star = imp.has('*');
      const unusedAll = [];
      for (const e of m.exports) {
        if (e.reexport || imp.has(e.name) || star) continue;
        const used = (m.refs.get(e.local) || 0) > 0;
        const local = e.local;
        const tools = toolTok.has(e.name), tests = testTok.has(e.name);
        const size = e.end - e.start;
        let kind, conf, why;
        if (tools) { kind = 'экспорт'; conf = 'низкая'; why = 'имя есть в tools/ (сборка или генератор читают из js/)'; }
        else if (used && !e.spec) { kind = 'лишний export'; conf = 'высокая'; why = 'в модуле используется, снаружи не импортируется: достаточно снять export (0 Б)'; }
        else if (e.spec) { kind = 'лишний export'; conf = 'высокая'; why = 'в списке export {…} не импортируется' + (used ? '' : ', локально тоже не используется'); }
        else { kind = 'мёртвая декларация'; conf = tests ? 'средняя' : 'высокая'; why = `нигде не используется${tests ? '; имя есть в tools/tests (проверить, не нужен ли тесту)' : ''}`; }
        add('exports', { kind, name: `src/${m.key}: ${e.name}`, bytes: kind === 'лишний export' ? 0 : size, conf, why, text: m.code.slice(e.start, Math.min(e.end, e.start + 160)) });
        unusedAll.push(e.name);
      }
      for (const d of m.decls.filter(x => !x.exported)) {
        if ((m.refs.get(d.name) || 0) > 0) continue;
        if (m.exports.some(e => e.local === d.name)) continue;
        add('exports', { kind: 'мёртвая декларация', name: `src/${m.key}: ${d.name}`, bytes: d.end - d.start, conf: 'высокая', why: 'не экспортируется и в модуле не используется', text: m.code.slice(d.start, Math.min(d.end, d.start + 160)) });
      }
      const live = m.exports.filter(e => !e.reexport).length;
      if (reach.has(m.key) && live && unusedAll.length === live && !imp.size && ![...entries].includes(m.key)) {
        add('modules', { kind: 'модуль с неиспользуемыми экспортами', name: `src/${m.key}`, bytes: m.size, conf: m.effects ? 'низкая' : 'средняя', why: m.effects ? 'никто не импортирует, но есть код верхнего уровня с эффектами — может запускаться из parts' : 'никто не импортирует; эффектов на верхнем уровне нет; входит в parts' });
      }
    }
  }
  results.__siteJs = siteJs;
}

// ---------- поля данных ----------
if (SECTIONS.includes('data')) {
  const names = new Set();
  for (const f of srcFiles.filter(f => f.includes(`${path.sep}data${path.sep}`))) {
    const ast = parsed.get(f).ast;
    if (!ast) continue;
    for (const n of ast.body) {
      const d = n.type === 'ExportNamedDeclaration' ? n.declaration : n;
      if (d && d.type === 'VariableDeclaration') d.declarations.forEach(x => patternNames(x.id).forEach(nm => names.add(nm)));
    }
  }
  const built = ['exercises.js', 'exercise-engine.js', 'data.js', 'start-screen.js'].map(f => read(path.join(SITE, 'js', f))).join('\n');
  const ctx = { SHOW_DRAFTS: true, console };
  vm.createContext(ctx);
  let data = {};
  try {
    vm.runInContext(`${built}\n;this.__d={${[...names].map(n => `${JSON.stringify(n)}:typeof ${n}==='undefined'?undefined:${n}`).join(',')}};`, ctx);
    data = ctx.__d;
  } catch (e) { add('data', { kind: 'ошибка', name: String(e.message), bytes: 0, conf: 'низкая', why: 'данные не загрузились в vm' }); }
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const agg = new Map();
  const tally = (coll, k, v) => {
    if (!agg.has(k)) agg.set(k, { count: 0, bytes: 0, colls: new Map() });
    const a = agg.get(k);
    let sz = 0; try { sz = JSON.stringify(k).length + JSON.stringify(v).length + 2; } catch (e) {}
    a.count++; a.bytes += sz; a.colls.set(coll, (a.colls.get(coll) || 0) + 1);
  };
  const seen = new WeakSet();
  let dictKeys = 0;
  const visit = (v, coll, inRecord, element) => {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) return v.forEach(x => visit(x, coll, true, true));
    const vals = Object.values(v);
    if (vals.length >= 3 && vals.every(isObj)) return vals.forEach(x => visit(x, coll, true, true));
    const plain = vals.length && vals.every(x => x === null || typeof x !== 'object');
    for (const [k, x] of Object.entries(v)) {
      if (inRecord && !(plain && !element)) tally(coll, k, x); else dictKeys++;
      visit(x, coll, inRecord, false);
    }
  };
  for (const [n, v] of Object.entries(data)) if (v && typeof v === 'object') visit(v, n, false);
  for (const f of contentFiles) { try { visit(JSON.parse(read(f)), `content/${rel(f, path.join(ROOT, 'content'))}`, true); } catch (e) {} }
  results.__dictKeys = dictKeys;
  for (const [k, a] of agg) {
    if (reads.code.has(k)) continue;
    const lit = literals.has(k), test = reads.tests.has(k);
    const colls = [...a.colls].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([c, n]) => `${c}×${n}`).join(', ');
    add('data', {
      kind: 'поле', name: k, bytes: a.bytes, conf: lit || test ? 'средняя' : 'высокая',
      why: `${a.count} знач., ${colls}; нигде не читается как свойство${lit ? '; строка с таким именем есть в коде (возможен доступ по ключу)' : ''}${test ? '; читается только в тестах' : ''}`
    });
  }
}

// ---------- файлы site/ ----------
if (SECTIONS.includes('files')) {
  const manifest = JSON.parse(read(path.join(SRC, 'scripts.json')));
  const built = new Set([...Object.keys(manifest.scripts), ...Object.keys(manifest.bundles || {})].map(f => path.basename(f)));
  const ref = text => new Set(text.match(/[\w.-]+\.(?:png|svg|jpe?g|webp|gif|ico|mp3|ogg|woff2?|js|css|json|webmanifest|txt)/g));
  const css = read(cssFile);
  const strong = ref([jsText, texts(htmlFiles), css, read(path.join(SITE, 'manifest.json')), texts(contentFiles), texts(templateFiles), read(path.join(SRC, 'scripts.json'))].join('\n'));
  const swRefs = ref(read(path.join(SITE, 'sw.js')));
  const templates = [];
  for (const m of jsText.matchAll(/[`'"]([^`'"\n]*\/[^`'"\n]*\$\{[^`'"\n]*)[`'"]/g)) {
    const t = m[1];
    if (!/\.(png|svg|jpe?g|webp|mp3|woff2?)/.test(t)) continue;
    const re = new RegExp(`^${esc(t.replace(/\?.*$/, '')).replace(/\\\$\\\{[^}]*\\\}/g, '([^/]+?)').replace(/^\\?\//, '')}$`.replace(/^\^\//, '^'));
    templates.push({ t, re });
  }
  const htmlRel = new Set(htmlFiles.map(f => rel(f, SITE)));
  const deploy = read(path.join(TOOLS, 'deploy.filter'));
  const excluded = new Set([...deploy.matchAll(/^-\s*\/(\S+)/gm)].map(m => m[1]).filter(x => x !== '*'));
  const files = walk(SITE, f => !f.endsWith('.html') && !/\/(sw\.js|sitemap\.xml|robots\.txt|manifest\.json|\.htaccess)$/.test(f));
  for (const f of files) {
    const r = rel(f, SITE), base = path.basename(f), stem = base.replace(/\.[^.]+$/, ''), size = fs.statSync(f).size;
    if (strong.has(base)) {
      if (r.startsWith('js/') && !htmlRel.size) continue;
      if (r.startsWith('js/') && !excluded.has(r) && !new RegExp(`/js/${esc(base)}`).test(texts(htmlFiles))) {
        add('files', { kind: 'скрипт без страницы', name: r, bytes: size, conf: 'средняя', why: `ни одна страница не подключает${excluded.has(r) ? '; в deploy.filter исключён из выкладки' : ''}; упомянут только в сборке` });
      }
      continue;
    }
    if (r.startsWith('img/exercises/') && literals.has(stem)) continue;
    const tm = templates.find(t => t.re.test(r));
    if (tm && (r.match(tm.re) || []).slice(1).every(x => literals.has(x))) continue;
    if (tm) { add('files', { kind: 'файл', name: r, bytes: size, conf: 'низкая', why: `прямой ссылки нет; подходит под шаблон ${tm.t}` }); continue; }
    if (r.startsWith('js/') && !built.has(base)) { add('files', { kind: 'устаревший скрипт', name: r, bytes: size, conf: 'высокая', why: 'не создаётся scripts.json и нигде не подключён' }); continue; }
    add('files', { kind: 'файл', name: r, bytes: size, conf: swRefs.has(base) ? 'средняя' : 'высокая', why: swRefs.has(base) ? 'ссылки есть только в sw.js (список может строиться из каталога)' : 'имя файла не встречается ни в HTML, ни в CSS, ни в src/, ни в tools/, ни в content/' });
  }
  for (const f of walk(SITE, f => f.endsWith('.js') && f.startsWith(path.join(SITE, 'js')))) {
    const r = rel(f, SITE), base = path.basename(f);
    if (!built.has(base) && !results.files.some(x => x.name === r)) add('files', { kind: 'устаревший скрипт', name: r, bytes: fs.statSync(f).size, conf: 'высокая', why: 'не создаётся scripts.json' });
  }
  for (const f of walk(path.join(SITE, 'js'), f => f.endsWith('.js'))) {
    const r = rel(f, SITE);
    if (excluded.has(r)) add('files', { kind: 'не выкладывается', name: r, bytes: fs.statSync(f).size, conf: 'инфо', why: 'исключён в tools/deploy.filter; на сервере не нужен (только для проверки: не удалять из сборки без согласования)', info: true });
  }
}

// ---------- вывод ----------
const SECTION_TITLE = { css: 'CSS: селекторы, @keyframes, переменные (css/style.css)', modules: 'Модули src/', exports: 'Экспорты и объявления src/', data: 'Поля данных (src/data, content/)', files: 'Файлы в site/' };
const order = ['css', 'modules', 'exports', 'data', 'files'];
if (AS_JSON) {
  console.log(JSON.stringify(results, null, 1));
  process.exit(0);
}
const rank = { 'высокая': 0, 'средняя': 1, 'низкая': 2, 'инфо': 3 };
let grand = 0;
const lines = [];
for (const sec of order) {
  const items = (results[sec] || []).filter(i => i.bytes >= MIN).sort((a, b) => b.bytes - a.bytes);
  if (!items.length && !(results[sec] && results[sec].length)) { if (SECTIONS.includes(sec) || (sec === 'modules' && SECTIONS.includes('exports'))) lines.push(`\n## ${SECTION_TITLE[sec]}\nНичего не найдено.`); continue; }
  const real = items.filter(i => !i.info);
  const byConf = c => real.filter(i => i.conf === c).reduce((a, i) => a + i.bytes, 0);
  lines.push(`\n## ${SECTION_TITLE[sec]}\nПунктов: ${real.length}. Размер (без учёта сжатия): высокая ${fmt(byConf('высокая'))}, средняя ${fmt(byConf('средняя'))}, низкая ${fmt(byConf('низкая'))}.`);
  if (sec === 'css') {
    const text = real.filter(i => i.text && i.kind !== 'переменная').map(i => i.text).join('\n');
    lines.push(`Сжатый размер найденных правил (gzip): ${fmt(gz(text))}.`);
  }
  grand += byConf('высокая');
  const kinds = {};
  real.forEach(i => { kinds[i.kind] = kinds[i.kind] || { n: 0, b: 0 }; kinds[i.kind].n++; kinds[i.kind].b += i.bytes; });
  lines.push(Object.entries(kinds).map(([k, v]) => `  ${k}: ${v.n} шт., ${fmt(v.b)}`).join('\n'));
  const shown = items.sort((a, b) => rank[a.conf] - rank[b.conf] || b.bytes - a.bytes).slice(0, LIMIT);
  for (const i of shown) lines.push(`- [${i.conf}] ${fmt(i.bytes).padStart(8)}  ${i.kind}: ${i.name}${i.line ? ` (style.css:${i.line}${i.ctx ? `, ${i.ctx}` : ''})` : ''}\n      ${i.why}`);
  if (items.length > shown.length) lines.push(`  … ещё ${items.length - shown.length} (все: --all)`);
}
console.log(`# Отчёт о мёртвом коде (ничего не удалено)${lines.join('\n')}\n\nСловарные записи данных (объекты вида {ключ: значение}, ${results.__dictKeys || 0} ключей) не проверялись. Ограничения: проверка по именам (динамически собранные имена и чтение через Object.keys не видны), поля данных сверяются по имени свойства по всему коду, а не по коллекции. Пункты с уверенностью «высокая» — кандидаты на удаление, остальные проверять вручную.`);
