const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', 'site');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const routes = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(m => m[1]);
const dec = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const rows = routes.map(r => {
  const file = path.join(ROOT, r === '/' ? 'index.html' : r.slice(1), r === '/' ? '' : 'index.html');
  const html = fs.readFileSync(r === '/' ? path.join(ROOT, 'index.html') : file, 'utf8');
  const title = dec((html.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1]);
  const desc = dec((html.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1]);
  return { r, title, desc };
});
const json = process.argv.includes('--json');
if (json) console.log(JSON.stringify(rows, null, 1));
else {
  const flag = process.argv.includes('--flags');
  for (const x of rows) {
    const f = [];
    if (x.title.length > 65) f.push('title>65');
    if (x.desc.length < 70) f.push('desc<70');
    if (x.desc.length > 170) f.push('desc>170');
    console.log(`${x.r}\t${x.title.length}\t${x.title}\t${x.desc.length}\t${x.desc}${f.length ? '\t[' + f.join(',') + ']' : ''}`);
  }
  const titles = new Map(), descs = new Map();
  for (const x of rows) { titles.set(x.title, [...(titles.get(x.title) || []), x.r]); descs.set(x.desc, [...(descs.get(x.desc) || []), x.r]); }
  for (const [t, rs] of titles) if (rs.length > 1) console.log('DUP title:', t, rs.join(' '));
  for (const [d, rs] of descs) if (rs.length > 1) console.log('DUP desc:', d.slice(0, 60), rs.join(' '));
}
