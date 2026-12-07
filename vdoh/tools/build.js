const fs = require('fs'), path = require('path'), vm = require('vm'), acorn = require('acorn'), scopes = require('eslint-scope');
const ROOT = path.resolve(__dirname, '..'), SITE = path.join(ROOT, 'site'), SRC = path.join(ROOT, 'src');
const manifest = () => JSON.parse(fs.readFileSync(path.join(SRC, 'scripts.json'), 'utf8'));
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const code = fs.readFileSync(path.join(SRC, file), 'utf8');
  let ast;
  try { ast = acorn.parse(code, { ecmaVersion: 2022, sourceType: 'module', locations: true, ranges: true }); }
  catch (e) { throw new Error(`src/${file}: ${e.message}`); }
  const m = { file, code, ast };
  cache.set(file, m);
  return m;
}
const fail = (file, node, text) => { throw new Error(`src/${file}:${node.loc.start.line}: ${text}`); };
const patternNames = p => !p ? [] : p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap(q => patternNames(q.value || q.argument)) : p.type === 'ArrayPattern' ? p.elements.flatMap(patternNames) : patternNames(p.left || p.argument);
const declared = d => d.type === 'VariableDeclaration' ? d.declarations.flatMap(x => patternNames(x.id)) : d.id ? [d.id.name] : [];
function templateLines(ast) {
  const lines = new Set();
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    if (n.type === 'TemplateElement') for (let l = n.loc.start.line + 1; l <= n.loc.end.line; l++) lines.add(l);
    for (const k in n) if (k !== 'loc' && k !== 'range') walk(n[k]);
  })(ast);
  return lines;
}
function plain(file, pad, member) {
  const { code, ast } = load(file), lines = code.split('\n'), skip = new Set(), cuts = new Map(), names = [];
  const cut = (line, from, to) => cuts.set(line, [...(cuts.get(line) || []), [from, to]]);
  let seenCode = false, exportsCount = 0;
  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration') {
      if (seenCode) fail(file, node, 'import после кода');
      for (let l = node.loc.start.line; l <= node.loc.end.line; l++) skip.add(l);
      continue;
    }
    seenCode = true;
    let decl = node;
    if (node.type === 'ExportNamedDeclaration' && node.declaration && node.loc.start.line === node.declaration.loc.start.line) {
      decl = node.declaration; exportsCount++;
      cut(node.loc.start.line, node.loc.start.column, decl.loc.start.column);
    } else if (/^Export/.test(node.type)) fail(file, node, 'для обычного скрипта годится только export перед объявлением');
    names.push(...declared(decl));
    if (!member) continue;
    if (node === decl || decl.type !== 'FunctionDeclaration' || decl.generator || exportsCount > 1) fail(file, node, 'в файле-методе должна быть одна export function');
    cut(decl.loc.start.line, decl.loc.start.column + (decl.async ? 6 : 0), decl.id.loc.start.column);
  }
  const raw = templateLines(ast), out = [];
  lines.forEach((text, i) => {
    const n = i + 1;
    if (skip.has(n) || (!out.length && !text.trim())) return;
    if (raw.has(n)) return out.push(text);
    for (const [from, to] of (cuts.get(n) || []).sort((a, b) => b[0] - a[0])) text = text.slice(0, from) + text.slice(to);
    out.push(text.trim() ? pad + text : '');
  });
  while (out.length && !out[out.length - 1]) out.pop();
  return { text: out.join('\n') + '\n', names };
}
function assemble(target, spec = manifest().scripts[target]) {
  const pad = spec.wrap ? '  ' : '', seen = new Map();
  const note = (file, names) => names.forEach(n => { if (seen.has(n)) throw new Error(`${target}: ${n} объявлено в src/${seen.get(n)} и src/${file}`); seen.set(n, file); });
  const chunks = spec.parts.map(part => {
    if (typeof part === 'string') { const p = plain(part, pad, false); note(part, p.names); return p.text; }
    const members = part.members.map(f => { const p = plain(f, pad + '  ', true); note(f, p.names); return p.text.replace(/\n$/, ''); });
    return `${pad}${part.open}\n${members.join(',\n\n')}\n${pad}${part.close}\n`;
  });
  const body = chunks.join('\n');
  return spec.wrap ? `(() => {\n  'use strict';\n${body}})();\n` : spec.strict ? `'use strict';\n\n${body}` : body;
}
const walkDir = dir => fs.readdirSync(path.join(SRC, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkDir(path.posix.join(dir, e.name)) : e.name.endsWith('.js') ? [path.posix.join(dir, e.name)] : []);
function checkModules() {
  const m = manifest(), errors = [], files = walkDir(''), info = new Map(), owner = new Map(), sharedSeen = new Set();
  const listed = new Set(Object.values(m.scripts).flatMap(s => s.parts.flatMap(p => typeof p === 'string' ? [p] : p.members)).concat(Object.values(m.bundles)));
  for (const file of files) {
    const { ast } = load(file);
    const scope = scopes.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' }).globalScope.childScopes[0];
    const exported = new Set(ast.body.flatMap(n => n.type === 'ExportNamedDeclaration' && n.declaration ? declared(n.declaration) : []));
    const imports = ast.body.filter(n => n.type === 'ImportDeclaration').map(n => ({ from: path.posix.join(path.posix.dirname(file), n.source.value), names: n.specifiers.map(s => [s.imported ? s.imported.name : 'default', s.local.name]), line: n.loc.start.line }));
    info.set(file, { scope, exported, imports });
    for (const v of scope.variables) if (v.defs[0] && v.defs[0].type !== 'ImportBinding' && !owner.has(v.name)) owner.set(v.name, file);
  }
  const imported = new Set();
  for (const [file, { scope, imports }] of info) {
    for (const i of imports) {
      imported.add(i.from);
      if (!info.has(i.from)) { errors.push(`src/${file}:${i.line}: нет модуля ${i.from}`); continue; }
      for (const [name] of i.names) if (!info.get(i.from).exported.has(name)) errors.push(`src/${file}:${i.line}: src/${i.from} не экспортирует ${name}`);
    }
    for (const v of scope.variables) {
      if (!v.defs[0] || v.defs[0].type !== 'ImportBinding') continue;
      if (!v.references.length) errors.push(`src/${file}: лишний import ${v.name}`);
      if (v.references.some(r => r.isWrite())) { sharedSeen.add(v.name); if (!m.shared.includes(v.name)) errors.push(`src/${file}: запись в импортированное ${v.name}`); }
    }
    for (const name of new Set(scope.through.map(r => r.identifier.name))) if (owner.has(name)) errors.push(`src/${file}: ${name} используется без import из src/${owner.get(name)}`);
  }
  for (const name of m.shared) if (!sharedSeen.has(name)) errors.push(`src/scripts.json: ${name} больше не общая переменная, убрать из shared`);
  for (const file of files) if (!listed.has(file) && !imported.has(file)) errors.push(`src/${file}: файл не входит ни в один скрипт`);
  for (const file of listed) if (!info.has(file)) errors.push(`src/scripts.json: нет файла src/${file}`);
  for (const spec of Object.values(m.scripts)) for (const part of spec.parts) if (typeof part !== 'string' && part.registry) {
    const reg = load(part.registry).ast.body.flatMap(n => n.type === 'ExportNamedDeclaration' && n.declaration && n.declaration.type === 'VariableDeclaration' ? n.declaration.declarations : []).find(d => d.init && d.init.type === 'ObjectExpression');
    const have = reg ? reg.init.properties.map(p => p.key.name) : [];
    for (const f of part.members) if (!have.includes(path.basename(f, '.js'))) errors.push(`src/${part.registry}: нет ${path.basename(f, '.js')}`);
  }
  return errors;
}
const evalData = (code, names) => { const ctx = vm.createContext({}); vm.runInContext(`${code}\nthis.api = { ${names} };`, ctx); return ctx.api; };
function liteSource(spec) {
  const base = evalData(assemble('glyph', { strict: true, parts: ['data/catalog.js'] }), 'GLYPH').GLYPH;
  const { PRACTICES, byId, GLYPH } = evalData(`${assemble('js/exercises.js')}\n${assemble('js/data.js')}`, 'PRACTICES, byId, GLYPH');
  const pick = p => Object.fromEntries(spec.fields.filter(k => p[k] !== undefined).map(k => [k, p[k]]));
  const glyph = Object.fromEntries(Object.entries(GLYPH).filter(([k]) => !Object.hasOwn(base, k)));
  const drafts = Object.values(byId).filter(p => !PRACTICES.includes(p));
  return `import { GLYPH } from './catalog.js';\nObject.assign(GLYPH, ${JSON.stringify(glyph)});\nexport const PRACTICES = ${JSON.stringify(PRACTICES.map(pick))};\nexport const byId = Object.fromEntries(PRACTICES.concat(${JSON.stringify(drafts.map(pick))}).map(p => [p.id, p]));\n`;
}
const litePlugin = spec => ({
  name: 'lite',
  setup(b) {
    const target = path.join(SRC, spec.replace);
    b.onResolve({ filter: /\.js$/ }, a => a.resolveDir && path.resolve(a.resolveDir, a.path) === target ? { path: spec.replace, namespace: 'lite' } : undefined);
    b.onLoad({ filter: /.*/, namespace: 'lite' }, () => ({ contents: liteSource(spec), resolveDir: path.dirname(target) }));
  }
});
const esbuild = options => {
  const lite = manifest().lite || {}, plugins = (options.entryPoints || []).filter(e => lite[e]).map(e => litePlugin(lite[e]));
  return require('esbuild').build({ bundle: true, format: 'iife', charset: 'utf8', target: 'es2022', legalComments: 'none', write: false, logLevel: 'silent', absWorkingDir: SRC, ...options, plugins: [...plugins, ...(options.plugins || [])] });
};
const bundle = async options => (await esbuild(options)).outputFiles[0].text;
const bundleInputs = async entry => Object.keys((await esbuild({ entryPoints: [entry], metafile: true })).metafile.inputs).sort();
async function main() {
  const m = manifest(), out = new Map();
  for (const target of Object.keys(m.scripts)) out.set(target, assemble(target, m.scripts[target]));
  const errors = checkModules();
  if (errors.length) throw new Error(errors.join('\n'));
  for (const [target, entry] of Object.entries(m.bundles)) out.set(target, await bundle({ entryPoints: [entry] }));
  const changed = [...out].filter(([target, text]) => { const file = path.join(SITE, target); return !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text; });
  for (const [target, text] of changed) fs.writeFileSync(path.join(SITE, target), text);
  console.log(`Скрипты: ${out.size}, изменено: ${changed.length ? changed.map(c => c[0]).join(', ') : 'нет'}`);
  if (process.argv[2]) require('./build-pages.js');
  else console.log('Страницы не пересобраны: домен не указан (node tools/build.js https://vdoh-s-kotom.ru)');
}
module.exports = { assemble, checkModules, bundle, bundleInputs, litePlugin, manifest };
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
