const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/shots';
(async () => {
  const b = await chromium.launch();
  for (const w of [375, 768, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('requestfailed', r => errs.push('fail ' + r.failure().errorText + ' ' + r.url().split('/').pop()));
    await p.goto('http://127.0.0.1:8099/case/tools/stand.php', { waitUntil: 'load' });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    const over = await p.evaluate(() => [...document.querySelectorAll('.vdoh *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.vd-tabs')).slice(0, 5).map(e => e.className));
    await p.evaluate(() => document.querySelector('[data-vd-demo]').scrollIntoView());
    await p.waitForTimeout(1500);
    const v = await p.evaluate(() => { const v = document.querySelector('.vd-demo video'); return { t: v.currentTime, paused: v.paused, rs: v.readyState }; });
    await p.click('#vd-tab-3');
    await p.waitForTimeout(1500);
    const v2 = await p.evaluate(() => { const v = document.querySelector('.vd-demo video'); return { src: v.src.split('/').pop(), t: v.currentTime, paused: v.paused }; });
    await p.keyboard.press('ArrowRight');
    const sel = await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').id);
    console.log(w, 'scrollW', sw, 'overflow', over, 'video', JSON.stringify(v), JSON.stringify(v2), sel, 'errs', errs);
    await p.screenshot({ path: `${out}/p${w}.png`, fullPage: true });
    await ctx.close();
  }
  await b.close();
})();
