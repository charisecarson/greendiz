const fs = require('fs'), path = require('path'), cp = require('child_process');
const { open, wait } = require('./rec'); const A = require('./auto'); const B = require('./brand');
const OUT = path.join(__dirname, '..', 'work', 'shots'); fs.mkdirSync(OUT, { recursive: true });
const CLIMB = `(el, minH, maxH) => { let e = el; while (e && e !== document.body) { const r = e.getBoundingClientRect(), br = parseFloat(getComputedStyle(e).borderTopLeftRadius); if (br >= 12 && r.height >= minH && r.height <= maxH) return e; e = e.parentElement; } return null; }`;
const clipShot = async (page, y0, y1, name) => { await page.screenshot({ path: path.join(OUT, name), clip: { x: 0, y: y0, width: 390, height: y1 - y0 }, type: 'jpeg', quality: 88, fullPage: true }); };

async function catalog() {
  const { browser, page } = await open({ url: '/praktiki/' }); await wait(1000);
  const top = await page.evaluate(() => { const h = [...document.querySelectorAll('h1,h2')].find(e => /Практики/.test(e.innerText)); return h.getBoundingClientRect().top + scrollY; });
  await clipShot(page, Math.max(0, top - 4), top - 4 + 872, 'catalog.jpg'); console.log('catalog', top); await browser.close();
}

let cnt = 0;
async function needs() {
  const { browser, page } = await open({ url: '/praktiki/chekap-potrebnostej/' }); await A.installTap(page);
  await page.getByText('Начать практику').first().click(); await wait(500);
  await A.runPractice(page, { pace: 0.3, optIndex: (s, g) => [0, 0, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0][(cnt++) % 12], max: 30, stopAt: /Сначала о простом/ });
  await wait(1500);
  const info = await page.evaluate((CLIMB_SRC) => {
    const CLIMB_FN = eval(CLIMB_SRC);
    const svg = [...document.querySelectorAll('#sheet svg')].find(s => s.getBoundingClientRect().width > 200 && s.getBoundingClientRect().height > 200);
    const climb = CLIMB_FN; const label = [...document.querySelectorAll('#sheet *')].find(e => e.children.length === 0 && /Сначала о простом/.test(e.textContent)); const box = climb(label, 150, 700);
    const sb = svg.getBoundingClientRect(), bb = box ? box.getBoundingClientRect() : null;
    return { top: sb.top + scrollY, bottom: (bb ? bb.bottom : sb.bottom + 260) + scrollY + 16 };
  }, CLIMB);
  console.log('needs', info);
  await clipShot(page, Math.max(0, info.top - 3), info.bottom + 8, 'needs.jpg'); await browser.close();
}

async function voice() {
  const { browser, page } = await open({ url: '/praktiki/golos-podderzhki/' }); await A.installTap(page);
  await page.getByText('Начать практику').first().click(); await wait(500);
  await A.tapSel(page, 'textarea'); await page.keyboard.type('Опять не успела, ничего у меня не выходит', { delay: 5 });
  await A.setRange(page, 7); await A.tapSel(page, page.locator('button:visible', { hasText: 'Дальше' }).last()); await wait(900);
  for (let k = 0; k < 3; k++) { await A.tapSel(page, page.locator('button:visible', { hasText: /Дальше|К ответу другу/ }).last()); await wait(700); }
  await A.tapSel(page, page.locator('button:visible', { hasText: 'Ты стараешься' }).first()); await wait(500);
  await A.tapSel(page, page.locator('button:visible', { hasText: 'Дальше' }).last()); await wait(900);
  await A.setRange(page, 3); await wait(1200);
  const info = await page.evaluate((CLIMB_SRC) => {
    const CLIMB_FN = eval(CLIMB_SRC);
    const h = [...document.querySelectorAll('#sheet h1,#sheet h2')].find(e => /Прочитай это/.test(e.innerText));
    const label = [...document.querySelectorAll('#sheet *')].find(e => e.children.length === 0 && /Стало легче/.test(e.textContent)); const card = CLIMB_FN(label, 100, 400);
    return { top: h.getBoundingClientRect().top + scrollY, bottom: card.getBoundingClientRect().bottom + scrollY };
  }, CLIMB);
  console.log('voice', info);
  await clipShot(page, Math.max(0, info.top - 16), info.bottom + 16, 'voice.jpg'); await browser.close();
}

async function themes() {
  const { chromium } = require('playwright');
  const ctxs = []; const br = await chromium.launch();
  const mk = async () => { const c = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ru-RU' }); const p = await c.newPage(); await p.goto(require('./rec').BASE + '/', { waitUntil: 'networkidle' }); return p; };
  const [pl, pd] = await Promise.all([mk(), mk()]);
  await Promise.all([pl, pd].map(async p => { await p.click('[data-set]'); await wait(500); await p.locator('button.viz', { hasText: 'Одуванчик' }).click(); await wait(200); await p.click('button[aria-label="Закрыть"]'); }));
  await pd.click('#themeToggle');
  await wait(3900);
  await Promise.all([pl.screenshot({ path: path.join(OUT, 'theme-light.png'), clip: { x: 0, y: 0, width: 390, height: 800 } }), pd.screenshot({ path: path.join(OUT, 'theme-dark.png'), clip: { x: 0, y: 0, width: 390, height: 800 } })]);
  await br.close();
}
(async () => { for (const f of (process.argv[2] ? [{catalog, needs, voice, themes}[process.argv[2]]] : [catalog, needs, voice, themes])) { try { await f(); } catch (e) { console.log('FAIL', f.name, e.message.slice(0, 160)); } } })();
