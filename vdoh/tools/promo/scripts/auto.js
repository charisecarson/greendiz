const { wait } = require('./rec');
const ADV = /^(Дальше|Далее|К ответу другу|Готово|Продолжить|Начать|К итогу|Показать|Завершить|Посмотреть|Сохранить в|Закончить|Вперёд|Поехали|Понятно)/i;
const SKIP = /^(Назад|Выход|Пока не знаю|Не хочу писать|Пропустить|Сохранить фразу|Повторить|В избранное|Поделиться|Добавить|Не предлагать|Выключить|Включить|Открыть меню|Вдох с котом|Моё)/i;

async function installTap(page) {
  const arrow = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='34' height='40' viewBox='0 0 17 20'><path d='M1.5 1.2v14.4l3.9-3.6 2.7 6 2.6-1.2-2.7-5.8 5.4-.2z' fill='%231B1B1B' stroke='white' stroke-width='1.4' stroke-linejoin='round'/></svg>\")";
  await page.addStyleTag({ content: `.tapdot{position:fixed;z-index:99998;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;background:rgba(43,68,214,.28);border:3px solid rgba(43,68,214,.75);pointer-events:none;animation:tapdot .8s ease-out forwards}@keyframes tapdot{from{transform:scale(.35);opacity:1}to{transform:scale(1.2);opacity:0}}.fcur{position:fixed;z-index:99999;left:-60px;top:-60px;width:34px;height:40px;pointer-events:none;background:${arrow} no-repeat;opacity:0;transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1),opacity .25s;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))}` });
  await page.evaluate(() => {
    if (window.__tap) return; window.__tap = 1;
    const c = document.createElement('div'); c.className = 'fcur'; document.body.appendChild(c); window.__fcur = c;
    window.__curTo = (x, y, instant) => { c.style.transition = instant ? 'none' : ''; c.style.opacity = 1; c.style.left = x + 'px'; c.style.top = y + 'px'; };
    addEventListener('pointerdown', e => { const d = document.createElement('div'); d.className = 'tapdot'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 900); }, true);
    addEventListener('pointermove', e => { if (e.buttons) window.__curTo(e.clientX, e.clientY, true); }, true);
  });
}

async function tapSel(page, sel, opts = {}) {
  const loc = typeof sel === 'string' ? page.locator(sel).first() : sel;
  await loc.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {});
  await wait(opts.pre ?? 250);
  const box = await loc.boundingBox().catch(() => null);
  if (box && opts.cur !== false) {
    await page.evaluate(([x, y]) => window.__curTo && window.__curTo(x, y), [box.x + box.width / 2, box.y + box.height / 2]);
    await wait(opts.glide ?? 800);
  }
  await loc.click({ timeout: 6000 });
  await page.evaluate(() => { clearTimeout(window.__ft); window.__ft = setTimeout(() => { if (window.__fcur) window.__fcur.style.opacity = 0; }, 1200); });
}

async function typeInto(page, loc, text, delay = 18) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await loc.click();
  await wait(200);
  await page.keyboard.type(text, { delay });
}

async function setRange(page, value) {
  const r = page.locator('input[type=range]:visible').last();
  await r.scrollIntoViewIfNeeded().catch(() => {});
  const box = await r.boundingBox(); if (!box) return;
  const min = +(await r.getAttribute('min') || 0), max = +(await r.getAttribute('max') || 10);
  const pad = 14, x = box.x + pad + (box.width - 2 * pad) * (value - min) / (max - min), y = box.y + box.height / 2;
  const cur = +(await r.inputValue());
  const x0 = box.x + pad + (box.width - 2 * pad) * (cur - min) / (max - min);
  await page.mouse.move(x0, y); await page.mouse.down();
  const steps = 14; for (let i = 1; i <= steps; i++) { await page.mouse.move(x0 + (x - x0) * i / steps, y); await wait(22); }
  await page.mouse.up();
  const now = +(await r.inputValue());
  if (now !== value) await r.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, value);
}

async function screenInfo(page) {
  return page.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const root = document.querySelector('#sheet:not([hidden])') || document.body;
    const heading = [...root.querySelectorAll('h1,h2,h3,.q')].filter(vis).map(e => e.innerText.trim()).filter(Boolean)[0] || '';
    const text = (root.innerText || '').replace(/\s+/g, ' ');
    const ta = [...root.querySelectorAll('textarea,input[type=text]')].filter(vis);
    const rg = [...root.querySelectorAll('input[type=range]')].filter(vis);
    const btns = [...root.querySelectorAll('button,a.btn,a[href]')].filter(vis).map(e => ({ t: (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(), dis: !!e.disabled, cls: e.className }));
    return { heading, text, ta: ta.map(e => ({ v: e.value })), rg: rg.map(e => ({ v: e.value, min: e.min, max: e.max })), btns };
  });
}

async function runPractice(page, { answers = [], ranges = [], picks = [], max = 40, pace = 1, onScreen, stopAt, optIndex, optPicks } = {}) {
  const log = module.exports.lastLog = []; let fall = 0, idle = 0; const donePicks = new Set();
  for (let i = 0; i < max; i++) {
    await wait(350 * pace);
    const s = await screenInfo(page);
    log.push(s.heading + ' | ' + s.btns.filter(b => !SKIP.test(b.t)).map(b => b.t.slice(0, 28)).join(' ; '));
    if (onScreen) await onScreen(s, i);
    const key = s.heading + ' ' + s.text.slice(0, 200);
    if (stopAt && stopAt.test(s.heading)) break;
    for (const [re, text] of answers) {
      if (re.test(key) && s.ta.length && !s.ta[0].v) {
        await typeInto(page, page.locator('textarea:visible, input[type=text]:visible').first(), text, 14 * pace);
        await wait(250 * pace); break;
      }
    }
    if (s.ta.length && !s.ta[0].v && !(await page.locator('textarea:visible, input[type=text]:visible').first().inputValue())) {
      await typeInto(page, page.locator('textarea:visible, input[type=text]:visible').first(), 'Пока не знаю, как лучше', 14 * pace);
    }
    if (optPicks) {
      const oc = page.locator('button.opt[aria-pressed]:visible:not(.opt-own)');
      const cnt = await oc.count();
      if (cnt) {
        const pressed = await page.locator('button.opt[aria-pressed="true"]:visible').count();
        if (!pressed) {
          const idxs = optPicks(key, i, cnt) || [0];
          for (const k of idxs) { await tapSel(page, oc.nth(Math.min(k, cnt - 1))); await wait(450 * pace); }
        }
        s.rg = (await screenInfo(page)).rg;
      }
    }
    if (s.rg.length) {
      const hit = ranges.find(([re]) => re.test(key));
      await setRange(page, hit ? hit[1] : 5); await wait(450 * pace);
    }
    let pickedNow = false;
    for (const [re, pick] of picks) {
      const id = re.source + '|' + (s.heading || '');
      if (re.test(key) && !donePicks.has(id)) {
        const b = page.locator('button:visible', { hasText: pick }).first();
        if (await b.count()) { donePicks.add(id); await tapSel(page, b); await wait(700 * pace); pickedNow = true; }
      }
    }
    if (pickedNow) continue;
    let s2 = await screenInfo(page);
    let adv = s2.btns.find(b => !b.dis && ADV.test(b.t) && !SKIP.test(b.t));
    if (!adv) { await wait(900); s2 = await screenInfo(page); adv = s2.btns.find(b => !b.dis && ADV.test(b.t) && !SKIP.test(b.t)); }
    if (!adv) {
      const groups = await page.evaluate((skip) => {
        const re = new RegExp(skip, 'i');
        const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
        const root = document.querySelector('#sheet:not([hidden])') || document.body;
        document.querySelectorAll('[data-pwg]').forEach(e => { e.removeAttribute('data-pwg'); e.removeAttribute('data-pwo'); });
        const bs = [...root.querySelectorAll('button')].filter(e => vis(e) && !e.disabled && !re.test((e.innerText || '').trim()) && !e.closest('header,nav,.topbar') && (e.innerText || '').trim().length > 2 && !/link-btn|icon-btn/.test(e.className));
        const map = new Map();
        bs.forEach(e => { const k = e.parentElement; if (!map.has(k)) map.set(k, []); map.get(k).push(e); });
        let g = 0; const out = [];
        map.forEach(list => { list.forEach((e, o) => { e.setAttribute('data-pwg', g); e.setAttribute('data-pwo', o); }); out.push({ g, n: list.length, sel: list.some(e => /\b(on|sel|selected|active|is-on|chosen)\b/.test(e.className) || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-checked') === 'true'), text: list.map(e => e.innerText.trim().slice(0, 30)) }); g++; });
        return out;
      }, SKIP.source);
      if (!groups.length || ++fall > max) { log.push('(нет кнопки далее)'); break; }
      let did = 0;
      for (const g of groups) {
        if (g.sel && groups.length > 1) continue;
        const idx = optIndex ? optIndex(s2, g, i) : 0;
        log.push('  выбрано[' + g.g + ']: ' + g.text[Math.min(idx, g.n - 1)]);
        await tapSel(page, `[data-pwg="${g.g}"][data-pwo="${Math.min(idx, g.n - 1)}"]`);
        await wait(380 * pace); did++;
        if (groups.length === 1) break;
      }
      if (!did && ++idle > 3) { log.push('(нечего выбрать)'); break; }
      await wait(1100 * pace); continue;
    }
    await tapSel(page, page.locator('button:visible', { hasText: adv.t }).last());
    if (/^Готово$/.test(adv.t)) { await wait(900); const f = await screenInfo(page); log.push('FINAL: ' + f.heading); break; }
  }
  return log;
}

module.exports = { installTap, tapSel, typeInto, setRange, screenInfo, runPractice };
