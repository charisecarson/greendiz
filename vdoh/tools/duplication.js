#!/usr/bin/env node
// Отчёт о дублировании в сгенерированных страницах testy/* и stati/*. Только читает файлы.
// node tools/duplication.js [--json] [--top=N] [--group=testy,stati]
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');

const SITE = path.join(__dirname, '..', 'site');
const args = process.argv.slice(2);
const opt = k => { const a = args.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : null; };
const AS_JSON = args.includes('--json'), TOP = Number(opt('top') || 15);
const GROUPS = (opt('group') || 'testy,stati').split(',');

const bytes = s => Buffer.byteLength(s);
const gz = s => zlib.gzipSync(Buffer.from(s), { level: 9 }).length;
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const fmt = n => n >= 1024 ? `${(n / 1024).toFixed(1)} КБ` : `${n} Б`;
const pad = (s, n) => String(s).padEnd(n);
const decode = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const SEGMENTS = [
  ['csp', 'CSP meta (с хэшем инлайн-скрипта)', /[ \t]*<meta http-equiv="Content-Security-Policy"[^>]*>\n/],
  ['head-const', 'head: постоянные теги (charset, viewport, og:type/locale/site_name/размеры, twitter, theme-color, icon, manifest, css)', /(?:[ \t]*<(?:meta charset|meta name="viewport"|meta property="og:(?:type|locale|site_name|image:width|image:height)"|meta name="twitter:card"|meta name="theme-color"|link rel="(?:icon|manifest|stylesheet)")[^>]*>\n)+/g],
  ['theme-script', 'инлайн-скрипт темы', /[ \t]*<script>\s*\(function \(\) \{[\s\S]*?\}\)\(\);\s*<\/script>\n/],
  ['head-page', 'head: title, description, canonical, og:title/description/url/image (данные страницы)', /(?:[ \t]*<(?:title|meta name="description"|link rel="canonical"|meta property="og:(?:title|description|url|image)")[^>]*>(?:[^<\n]*<\/title>)?\n)+/g],
  ['jsonld', 'JSON-LD', /[ \t]*<script type="application\/ld\+json">[\s\S]*?<\/script>\n/],
  ['header', 'шапка <header class="top">', /[ \t]*<header class="top">[\s\S]*?<\/header>\n/],
  ['menu', 'меню <div id="menu">', /[ \t]*<div class="menu" id="menu"[\s\S]*?(?=\n\s*<main)/],
  ['sprite', 'спрайт кота #ava / #ava-open', /[ \t]*<svg width="0" height="0"[\s\S]*?<\/svg>\n/],
  ['test-stage', 'оболочка теста #sheet', /[ \t]*<div class="practice-stage test-stage"[\s\S]*?id="sheetBody"[^>]*><\/div>\s*<\/div>\n/],
  ['footer', 'подвал .page-foot', /[ \t]*<footer class="page-foot">[\s\S]*?<\/footer>\n/],
  ['popups', 'toast + pop-scrim + pop', /[ \t]*<div class="toast"[\s\S]*?id="pop"[^>]*><\/div>\n/],
  ['foot-box', 'строка «Назад» .foot-box', /<div class="foot-box">[\s\S]*?<\/div><\/div>/],
  ['article-help', 'блок «Когда этого мало»', /<h2 class="art-h">Когда этого мало<\/h2><p>[\s\S]*?<\/p>/],
  ['cover', 'обложка .cover (глиф страницы)', /<div class="cover" aria-hidden="true">[\s\S]*?<\/svg><\/div>/],
];

const SCRIPT_RE = /[ \t]*<script src="([^"]+)"[^>]*><\/script>\n/g;
const RUN_RE = / data-run="([^"]*)"/;

const listPages = group => {
  const dir = path.join(SITE, group), out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = e.isDirectory() ? path.join(dir, e.name, 'index.html') : (e.name === 'index.html' ? path.join(dir, e.name) : null);
    if (f && fs.existsSync(f)) out.push({ group, url: `/${group}/${e.isDirectory() ? e.name + '/' : ''}`, kind: e.isDirectory() ? 'page' : 'list', html: fs.readFileSync(f, 'utf8') });
  }
  return out;
};

const split = html => {
  let rest = html;
  const parts = { __found: {} };
  for (const [key, , re] of SEGMENTS) {
    const found = [];
    rest = rest.replace(re, m => { found.push(m); return ''; });
    if (found.length) { parts[key] = found.join(''); parts.__found[key] = found; }
  }
  const scripts = [];
  rest = rest.replace(SCRIPT_RE, (m, src) => { scripts.push({ src: src.replace(/\?v=\d+/, ''), text: m }); return ''; });
  let run = null;
  rest = rest.replace(RUN_RE, (m, v) => { run = decode(v); parts['data-run'] = m; return ''; });
  parts.scripts = scripts.map(s => s.text).join('');
  parts.__found.scripts = scripts.map(s => s.text);
  if (run !== null) parts.__found['data-run'] = [parts['data-run']];
  return { parts, scripts, run, rest };
};

const FRAGMENT_RES = [
  ['pcard', /<li><a class="pcard"[\s\S]*?<\/a><\/li>/g],
  ['acard', /<li><a class="acard"[\s\S]*?<\/a><\/li>/g],
  ['glyph-svg', /<svg class="glyph"[\s\S]*?<\/svg>/g],
  ['li-ссылка', /<li><a href="[^"]*">[^<]*<\/a><\/li>/g],
  ['заголовок/кнопка', /<(?:h2 class="mini-h"|div class="sh-actions")[^>]*>[\s\S]*?<\/(?:h2|div)>/g],
  ['строка', /^[ \t]*\S.{59,}$/gm],
];

const pages = GROUPS.flatMap(listPages);
if (!pages.length) { console.error('Страниц не найдено (нужна сборка: node tools/build.js https://vdoh-s-kotom.ru)'); process.exit(1); }
for (const p of pages) { p.size = bytes(p.html); p.gz = gz(p.html); Object.assign(p, split(p.html)); }

const report = { groups: {}, fragments: [], dataRun: null, scripts: {}, internal: [] };

for (const group of GROUPS) {
  const ps = pages.filter(p => p.group === group);
  const detail = ps.filter(p => p.kind === 'page');
  const g = { pages: detail.length, lists: ps.length - detail.length, avgSize: 0, avgGz: 0, segments: [] };
  g.avgSize = Math.round(detail.reduce((a, p) => a + p.size, 0) / (detail.length || 1));
  g.avgGz = Math.round(detail.reduce((a, p) => a + p.gz, 0) / (detail.length || 1));
  const keys = [...SEGMENTS.map(s => s[0]), 'data-run', 'scripts'];
  for (const key of keys) {
    const label = (SEGMENTS.find(s => s[0] === key) || [0, key === 'data-run' ? 'data-run (рекомендации теста, JSON в атрибуте)' : 'подключаемые скрипты'])[1];
    const having = detail.filter(p => p.parts[key]);
    if (!having.length) continue;
    const sizes = having.map(p => bytes(p.parts[key]));
    const byHash = new Map();
    having.forEach(p => { const h = hash(p.parts[key]); byHash.set(h, (byHash.get(h) || 0) + 1); });
    const same = Math.max(...byHash.values());
    const avg = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length);
    const without = p => p.parts.__found[key].reduce((h, m) => h.replace(m, ''), p.html);
    const gzSaving = Math.round(having.reduce((a, p) => a + (p.gz - gz(without(p))), 0) / having.length);
    g.segments.push({ key, label, pages: having.length, identical: same, avg, total: sizes.reduce((a, b) => a + b, 0), gzPerPage: gzSaving, variants: byHash.size });
  }
  const rest = detail.map(p => bytes(p.rest));
  g.restAvg = Math.round(rest.reduce((a, b) => a + b, 0) / (rest.length || 1));
  report.groups[group] = g;
}

const SEEN = ps => ps;
for (const [name, re] of FRAGMENT_RES) {
  const map = new Map();
  for (const p of pages) {
    const seen = new Set();
    const text = p.rest;
    for (const m of text.match(re) || []) {
      const t = m.trim();
      if (bytes(t) < 40 || seen.has(t)) continue;
      seen.add(t);
      const e = map.get(t) || { text: t, pages: [], size: bytes(t) };
      e.pages.push(p.url);
      map.set(t, e);
    }
  }
  for (const e of map.values()) if (e.pages.length > 1) report.fragments.push({ kind: name, size: e.size, count: e.pages.length, redundant: e.size * (e.pages.length - 1), sample: e.text.slice(0, 90).replace(/\s+/g, ' '), pages: e.pages });
}
report.fragments.sort((a, b) => b.redundant - a.redundant);

const runPages = pages.filter(p => p.run);
if (runPages.length) {
  const entries = new Map();
  let total = 0;
  for (const p of runPages) {
    let obj;
    try { obj = JSON.parse(p.run); } catch (e) { continue; }
    total += bytes(p.run);
    for (const [k, v] of Object.entries(obj)) {
      const s = JSON.stringify(v), h = hash(k + s);
      const e = entries.get(h) || { id: k, size: bytes(s) + bytes(k) + 4, pages: 0, glyph: bytes(v.glyph || '') };
      e.pages++;
      entries.set(h, e);
    }
  }
  const list = [...entries.values()];
  const all = list.reduce((a, e) => a + e.size * e.pages, 0), uniq = list.reduce((a, e) => a + e.size, 0);
  report.dataRun = { pages: runPages.length, totalAttr: total, entriesTotal: all, entriesUnique: uniq, uniqueIds: list.length, glyphBytesAll: list.reduce((a, e) => a + e.glyph * e.pages, 0), glyphBytesUnique: list.reduce((a, e) => a + e.glyph, 0), alwaysEverywhere: list.filter(e => e.pages === runPages.length).map(e => e.id) };
}

for (const p of pages.filter(p => p.kind === 'page')) {
  const t = p.html;
  const pair = (re, re2, label) => {
    const a = (t.match(re) || [])[1], b = (t.match(re2) || [])[1];
    if (a && b && decode(a) === decode(b)) report.internal.push({ url: p.url, label, size: bytes(b) });
  };
  pair(/<meta name="description" content="([^"]*)"/, /<meta property="og:description" content="([^"]*)"/, 'description = og:description');
  pair(/<link rel="canonical" href="([^"]*)"/, /<meta property="og:url" content="([^"]*)"/, 'canonical = og:url');
}
{
  const per = {};
  for (const i of report.internal) { const e = per[i.label] || { label: i.label, pages: 0, bytes: 0 }; e.pages++; e.bytes += i.size; per[i.label] = e; }
  report.internalSummary = Object.values(per);
}

const allHtml = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) allHtml.push(f);
  }
})(SITE);
{
  const all = allHtml.map(f => { const html = fs.readFileSync(f, 'utf8'); return { url: '/' + path.relative(SITE, f), html, size: bytes(html), ...split(html) }; });
  const keys = ['csp', 'head-const', 'theme-script', 'header', 'menu', 'footer', 'popups'];
  report.site = { pages: all.length, size: all.reduce((a, p) => a + p.size, 0), segments: [] };
  for (const key of keys) {
    const having = all.filter(p => p.parts[key]);
    const byHash = new Map();
    having.forEach(p => { const h = hash(p.parts[key]); byHash.set(h, (byHash.get(h) || 0) + 1); });
    const top = Math.max(...byHash.values());
    if (key === 'popups') report.site.sprite = (() => {
      const by = {};
      for (const p of all) {
        const sp = (p.html.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n?/) || [])[0];
        if (!sp || p.url === '/index.html') continue;
        const dir = p.url.split('/')[1] || '/';
        const e = by[dir] || (by[dir] = { dir, pages: 0, bytes: 0, gz: 0 });
        e.pages++; e.bytes += bytes(sp); e.gz += gz(p.html) - gz(p.html.replace(sp, ''));
      }
      return Object.values(by);
    })();
    report.site.segments.push({ key, pages: having.length, identical: top, variants: byHash.size, avg: Math.round(having.reduce((a, p) => a + bytes(p.parts[key]), 0) / having.length), total: having.reduce((a, p) => a + bytes(p.parts[key]), 0) });
  }
}

report.pageTotals = {};
for (const g of GROUPS) {
  const all = pages.filter(p => p.group === g);
  report.pageTotals[g] = { files: all.length, size: all.reduce((a, p) => a + p.size, 0), gz: all.reduce((a, p) => a + p.gz, 0) };
}
const templateKeys = ['csp', 'head-const', 'theme-script', 'header', 'menu', 'sprite', 'test-stage', 'footer', 'popups', 'foot-box', 'article-help'];
report.templateShare = {};
for (const g of GROUPS) {
  const all = pages.filter(p => p.group === g);
  const t = all.reduce((a, p) => a + templateKeys.reduce((b, k) => b + bytes(p.parts[k] || ''), 0), 0);
  report.templateShare[g] = { bytes: t, of: report.pageTotals[g].size };
}

if (AS_JSON) { console.log(JSON.stringify(report, null, 2)); process.exit(0); }

const out = [];
out.push('Дублирование в сгенерированных страницах (site/testy, site/stati)');
for (const g of GROUPS) {
  const r = report.groups[g], t = report.pageTotals[g];
  out.push('', `== ${g}/: ${r.pages} страниц + ${r.lists} список; средняя страница ${fmt(r.avgSize)}, gzip ${fmt(r.avgGz)}; всего ${fmt(t.size)} (gzip ${fmt(t.gz)})`);
  out.push(`${pad('сегмент', 46)}${pad('стр.', 5)}${pad('одинак.', 8)}${pad('вар.', 5)}${pad('на стр.', 10)}${pad('на группу', 11)}gzip/стр.`);
  for (const s of r.segments) out.push(`${pad(s.label.length > 44 ? s.label.slice(0, 43) + '…' : s.label, 46)}${pad(s.pages, 5)}${pad(s.identical, 8)}${pad(s.variants, 5)}${pad(fmt(s.avg), 10)}${pad(fmt(s.total), 11)}${fmt(s.gzPerPage)}`);
  out.push(`остаток (контент страницы и обёртки): в среднем ${fmt(r.restAvg)} на страницу`);
  const ts = report.templateShare[g];
  out.push(`шаблонные блоки, полностью одинаковые на всех страницах группы: ${fmt(ts.bytes)} из ${fmt(ts.of)} (${Math.round(100 * ts.bytes / ts.of)} %)`);
}
if (report.dataRun) {
  const d = report.dataRun;
  out.push('', `== data-run на ${d.pages} страницах тестов`, `атрибуты: ${fmt(d.totalAttr)} (после раскодирования JSON); записей практик ${fmt(d.entriesTotal)}, из них уникальных ${d.uniqueIds} шт. на ${fmt(d.entriesUnique)}; глифы в записях: ${fmt(d.glyphBytesAll)} (уникальных ${fmt(d.glyphBytesUnique)}); во всех страницах одинаково: ${d.alwaysEverywhere.join(', ')}`);
}
out.push('', `== Весь сайт: ${report.site.pages} HTML-страниц, ${fmt(report.site.size)}`);
out.push(`${pad('сегмент', 16)}${pad('стр.', 5)}${pad('одинак.', 8)}${pad('вар.', 5)}${pad('на стр.', 10)}на сайт`);
for (const s of report.site.segments) out.push(`${pad(s.key, 16)}${pad(s.pages, 5)}${pad(s.identical, 8)}${pad(s.variants, 5)}${pad(fmt(s.avg), 10)}${fmt(s.total)}`);
out.push('', '== Спрайт кота (#ava, #ava-open) по каталогам сайта (без главной)');
for (const e of report.site.sprite) out.push(`/${e.dir}/: ${e.pages} стр., ${fmt(e.bytes)} (gzip ${fmt(e.gz)})`);
out.push('', `== Внутри одной страницы одно значение дважды`);
for (const s of report.internalSummary) out.push(`${s.label}: ${s.pages} страниц, ${fmt(s.bytes)} лишних`);
out.push('', `== Повторяющиеся фрагменты остатка между страницами (топ ${TOP} по избыточным байтам)`);
for (const f of report.fragments.slice(0, TOP)) out.push(`${pad(f.kind, 18)}${pad(fmt(f.size), 9)}× ${pad(f.count, 3)}избыток ${pad(fmt(f.redundant), 9)}${f.sample}`);
const byKind = {};
for (const f of report.fragments) byKind[f.kind] = (byKind[f.kind] || 0) + f.redundant;
out.push('избыток по видам (фрагменты пересекаются, не складывать): ' + Object.entries(byKind).map(([k, v]) => `${k} ${fmt(v)}`).join('; '));
console.log(out.join('\n'));
