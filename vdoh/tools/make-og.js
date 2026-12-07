const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..', 'site');
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/exercises.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/data.js'), 'utf8') + '\nthis.P=PRACTICES;this.G=GLYPH;this.D=DO;this.T=TESTS;this.TG=TEST_GLYPH;this.TO=TEST_ORDER;', ctx);
ctx.A = require('./content').loadArticles();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const font = (family, weight, file, style = 'normal') => `@font-face{font-family:'${family}';font-weight:${weight};font-style:${style};src:url(file://${path.join(root, 'fonts', file)}) format('woff2')}`;

const items = () => [
  ...ctx.P.map(p => ({ key: p.id, slug: p.slug, file: `img/${p.ogImage || `og/${p.slug}.png`}`, kind: (ctx.D.find(([k]) => k === p.kind) || [])[1] || '', title: p.title, desc: p.desc, glyph: ctx.G[p.id], vb: '0 0 56 56' })),
  ...ctx.TO.map(k => ({ key: k, slug: ctx.T[k].slug, file: `img/og/${ctx.T[k].slug}.png`, kind: 'Проверить себя', title: ctx.T[k].title, desc: ctx.T[k].blurb, glyph: ctx.TG[k], vb: '0 0 76 76' })),
  ...ctx.A.map(a => ({ key: a.slug, slug: a.slug, file: `img/og/${a.slug}.png`, kind: 'Почитать', title: a.title, desc: a.lead, glyph: a.glyph, vb: '0 0 56 56' }))
];

const page = it => `<!doctype html><meta charset="utf-8"><style>
${font('Lora', 500, 'lora-cyrillic-500-normal.woff2')}${font('Lora', 500, 'lora-latin-500-normal.woff2')}${font('Onest', 500, 'onest-cyrillic-500-normal.woff2')}${font('Onest', 500, 'onest-latin-500-normal.woff2')}${font('Onest', 400, 'onest-cyrillic-400-normal.woff2')}${font('Onest', 400, 'onest-latin-400-normal.woff2')}${font('Caveat', 500, 'caveat-cyrillic-500-normal.woff2')}${font('Caveat', 500, 'caveat-latin-500-normal.woff2')}${font('Caveat', 500, 'caveat-cyrillic-500-normal.woff2')}${font('Caveat', 500, 'caveat-latin-500-normal.woff2')}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#F4EFE6;position:relative;overflow:hidden;font-family:Onest}
.right{position:absolute;right:0;top:0;width:470px;height:630px;background:#2B44D6;display:grid;place-items:center}
.right svg{width:280px;height:280px;fill:none;stroke:#fff;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.logo{position:absolute;left:72px;top:54px;width:162px;height:57.6px}
.logo svg{width:162px;height:57.6px;fill:none;stroke:#1B1B1B;stroke-linecap:round}
.logo text{stroke:none}
.t{position:absolute;left:72px;right:530px;bottom:60px}
.k{font:500 39px Caveat;color:#2B44D6;margin-bottom:8px}
h1{font:500 84px/1.02 Lora;color:#1B1B1B;letter-spacing:-.01em}
p{font:500 25px/1.45 Onest;color:#5E5950;margin-top:20px;letter-spacing:.35px}
</style><div class="logo"><svg viewBox="0 0 90 32"><circle cx="16" cy="18" r="11" stroke-width="1.6" stroke-dasharray="2 3.76"/><path d="M6.67 12.17L7.9 5.6L11.53 7.95M25.33 12.17L24.1 5.6L20.47 7.95" stroke-width="1.8" stroke-linejoin="round"/><circle cx="16" cy="18" r="5.8" fill="#2B44D6" stroke="none"/><text x="38" y="18.5" fill="#1B1B1B" style="font:500 20px Lora">Вдох</text><text x="38" y="29.6" fill="#2B44D6" style="font:400 12px Onest">с котом</text></svg></div>
<div class="t"><div class="k">${esc(it.kind)}</div><h1>${esc(it.title)}</h1><p>${esc(it.desc)}</p></div>
<div class="right"><svg viewBox="${it.vb}">${it.glyph.replace(/class="dot"/g, 'class="dot" fill="#fff" stroke="none"')}</svg></div>`;

const fit = () => {
  const h = document.querySelector('.t h1');
  if (Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) > 2) h.style.fontSize = '68px';
  const el = document.querySelector('.t p'), full = el.textContent.trim(), words = full.split(' ');
  const lines = () => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
  while (lines() > 2 && words.length > 1) { words.pop(); el.textContent = words.join(' ').replace(/[\s,;:—–-]+$/, '') + '…'; }
};

const pick = arg => items().find(x => x.key === arg || x.slug === arg || x.file.endsWith(`/${arg}.png`));

if (require.main === module) (async () => {
  const [arg, out] = [process.argv[2], process.argv[3]];
  if (!arg) { console.error('node tools/make-og.js <id|slug> [out.png]\nnode tools/make-og.js --missing'); process.exit(1); }
  const jobs = arg === '--missing'
    ? items().filter(x => !fs.existsSync(path.join(root, x.file))).map(x => [x, path.join(root, x.file)])
    : [[pick(arg), out || null]];
  if (!jobs.length) { console.log('Все картинки на месте'); return; }
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [it, target] of jobs) {
    if (!it) throw new Error('not found: ' + arg);
    const file = path.join(os.tmpdir(), `vdoh-og-${it.slug}.html`); fs.writeFileSync(file, page(it));
    await pg.goto('file://' + file); await pg.evaluate(() => document.fonts.ready); await pg.evaluate(fit); await pg.waitForTimeout(300);
    const to = target || path.join(root, it.file);
    await pg.screenshot({ path: to }); console.log(path.relative(root, to));
  }
  await b.close();
})();

module.exports = { items, page, fit };
