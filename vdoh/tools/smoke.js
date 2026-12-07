const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..', 'site');
const args = process.argv.slice(2);
const width = Number((args.find(a => a.startsWith('--width=')) || '--width=390').slice(8));
const urls = args.filter(a => a.startsWith('/'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width, height: 800 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('response', x => x.status() >= 400 && errors.push(`${x.status()} ${x.url()}`));
  let bad = 0;
  for (const u of urls.length ? urls : ['/', '/praktiki/dlinnyj-vydoh/', '/testy/trevoga/', '/stati/', '/o-proekte/']) {
    errors.length = 0;
    await page.goto(base + u);
    await page.waitForTimeout(400);
    const h1 = await page.locator('h1').first().textContent().catch(() => null);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    console.log(u, '|', await page.title(), '| h1:', h1, '| overflow:', overflow, '| errors:', JSON.stringify(errors));
    if (errors.length || overflow || !h1) bad++;
  }
  await browser.close();
  server.close();
  process.exitCode = bad ? 1 : 0;
});
