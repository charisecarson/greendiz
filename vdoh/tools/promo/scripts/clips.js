const path = require('path');
const { open, startRec, stopRec, wait } = require('./rec');
const A = require('./auto');
const RAW = path.join(__dirname, '..', 'raw');

async function smoothScroll(page, dy, ms = 900) {
  const steps = Math.max(8, Math.round(ms / 30));
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await wait(ms / steps); }
}
async function toTop(page) { await page.evaluate(() => scrollTo(0, 0)); await wait(300); }

async function chooseViz(page, label) {
  await A.tapSel(page, '[data-set]'); await wait(700);
  await A.tapSel(page, page.locator('button.viz', { hasText: label }).first()); await wait(450);
}
async function closeSettings(page) { await A.tapSel(page, 'button[aria-label="Закрыть"]'); await wait(600); }

const VIEWS = {
  'viz-dandelion': { label: 'Одуванчик', dark: true },
  'viz-spiral': { label: 'Спираль' }, 'viz-bubble': { label: 'Пузырь' }, 'viz-rings': { label: 'Кольца' },
  'viz-water': { label: 'Вода' }, 'viz-rosette': { label: 'Розетка' }, 'viz-particles': { label: 'Частицы' },
  'viz-wave': { label: 'Волна' }, 'viz-lungs': { label: 'Лёгкие' },
};

const CLIPS = {
  async 'breath-cat'({ page }) {
    const rec = await startRec(page);
    await wait(8200);
    await A.tapSel(page, '[data-set]'); await wait(1900);
    await A.tapSel(page, page.locator('button.viz', { hasText: 'Одуванчик' }).first()); await wait(1900);
    await closeSettings(page); await wait(7500);
    return rec;
  },
  async 'breath-settings'({ page }) {
    const rec = await startRec(page); await wait(2200);
    const tap = (sel, o = {}) => A.tapSel(page, sel, { glide: 450, pre: 100, ...o });
    const viz = l => page.locator('button.viz', { hasText: l }).first();
    const open = () => tap('[data-set]');
    const close = () => tap('button[aria-label="Закрыть"]');
    let first = true;
    for (const l of ['Одуванчик', 'Розетка', 'Волна', 'Лёгкие']) {
      await open(); await wait(first ? 1100 : 700);
      if (first) { await tap(page.locator('button.rhythm', { hasText: 'Успокоиться' }).first()); await wait(1100); first = false; }
      await tap(viz(l)); await wait(600); await close(); await wait(1800);
    }
    for (const l of ['Спираль', 'Пузырь', 'Кольца', 'Вода', 'Частицы', 'Круг']) {
      rec.pause();
      await page.locator('[data-set]').first().click(); await wait(700);
      await viz(l).click(); await wait(500);
      await page.locator('button[aria-label="Закрыть"]').first().click(); await wait(900);
      const b = await page.locator('[data-set]').first().boundingBox();
      await page.evaluate(([x, y]) => window.__curTo(x, y, true), [b.x + b.width / 2, b.y + b.height / 2]);
      rec.resume();
      await page.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = 'tapdot'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 900); }, [b.x + b.width / 2, b.y + b.height / 2]);
      await wait(1500);
    }
    return rec;
  },
  async 'mood'({ page }) {
    await page.evaluate(() => { try { localStorage.setItem('vdoh-tip-words', '1'); } catch (e) {} const m = document.getElementById('mood'); scrollTo(0, m.getBoundingClientRect().top + scrollY - 76); });
    await wait(900);
    const rec = await startRec(page);
    await wait(1800);
    const box = await page.locator('#mood').boundingBox();
    const tx = box.x + box.width * 0.24, ty = box.y + box.height * 0.76;
    await page.evaluate(([x, y]) => window.__curTo(x, y), [tx, ty]); await wait(1000);
    await page.mouse.move(tx, ty); await page.mouse.down(); await page.mouse.up(); await wait(1700);
    await page.evaluate(() => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let first, n;
      while ((n = w.nextNode())) { if (/Похоже, сил/.test(n.nodeValue)) { first = n.parentElement; break; } }
      const last = [...document.querySelectorAll('button')].filter(e => /Записать в дневник/.test(e.textContent)).pop();
      const a = first.getBoundingClientRect(), b = last.getBoundingClientRect();
      scrollBy({ top: (a.top + b.bottom) / 2 - innerHeight / 2, behavior: 'smooth' });
    });
    await wait(4800);
    await A.tapSel(page, page.locator('button:has-text("Показать подходящие практики")').first(), { glide: 1000 }); await wait(2600);
    await smoothScroll(page, 420, 2400); await wait(3500);
    return rec;
  },
  async 'shelves'({ page }) {
    await page.goto(require('./rec').BASE + '/praktiki/', { waitUntil: 'networkidle' });
    await A.installTap(page);
    await page.evaluate(() => { try { localStorage.removeItem('vdoh-picker'); } catch (e) {} });
    const rec = await startRec(page);
    const opt = t => page.locator('[role=dialog] button, #sheet button', { hasText: new RegExp('^\\s*' + t + '\\s*$') }).first();
    await wait(1800);
    await A.tapSel(page, page.locator('button:has-text("Подобрать")').first(), { glide: 1000 }); await wait(2200);
    await A.tapSel(page, opt('Тревога')); await wait(1300);
    await A.tapSel(page, opt('Напряжение в теле')); await wait(1300);
    await A.tapSel(page, opt('Пара минут')); await wait(1800);
    await A.tapSel(page, page.locator('button:has-text("Показать")').last()); await wait(3600);
    await A.tapSel(page, page.locator('button:has-text("Изменить")').first()); await wait(2000);
    await A.tapSel(page, opt('Тревога')); await wait(900);
    await A.tapSel(page, opt('Напряжение в теле')); await wait(900);
    await A.tapSel(page, opt('Не могу уснуть')); await wait(1300);
    await A.tapSel(page, opt('Не спешу')); await wait(1800);
    await A.tapSel(page, page.locator('button:has-text("Показать")').last()); await wait(4200);
    return rec;
  },
};

async function startPractice(page, slug, text = 'Начать практику') {
  await page.goto(require('./rec').BASE + '/praktiki/' + slug + '/', { waitUntil: 'networkidle' });
  await A.installTap(page);
  await wait(500);
}

const PRACTICES = {
  async 'test-chat'({ page }) {
    await page.goto(require('./rec').BASE + '/testy/trevoga/', { waitUntil: 'networkidle' }); await wait(600);
    await A.installTap(page);
    const rec = await startRec(page); await wait(1600);
    await A.tapSel(page, page.locator('a:visible, button:visible', { hasText: 'Пройти тест' }).first(), { glide: 1100 }); await wait(2600);
    const pick = [1, 2, 0, 1, 2, 1, 0];
    for (let i = 0; i < 7; i++) {
      const opts = page.locator('.chat-screen button:visible');
      if (!(await opts.count())) break;
      const n = await opts.count();
      await wait(1400);
      await A.tapSel(page, opts.nth(Math.min(pick[i], n - 1)), { pre: 350, glide: 1000 }); await wait(2000);
    }
    await wait(3200);
    await page.evaluate(() => scrollBy({ top: 560, behavior: 'smooth' })); await wait(4200);
    return rec;
  },

  async 'wheel'({ page }) {
    await startPractice(page, 'koleso-emocij');
    const rec = await startRec(page); await wait(1800);
    await A.tapSel(page, page.getByText('Начать практику').first(), { glide: 1000 }); await wait(2600);
    const svg = (await page.locator('svg').evaluateAll(a => a.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }))).find(r => r[2] > 250);
    const tapAt = async (fx, fy, glide = 1300) => {
      const x = svg[0] + svg[2] * fx, y = svg[1] + svg[3] * fy;
      await page.evaluate(([a, b]) => window.__curTo(a, b), [x, y]); await wait(glide);
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up();
      await page.evaluate(() => { clearTimeout(window.__ft); window.__ft = setTimeout(() => { if (window.__fcur) window.__fcur.style.opacity = 0; }, 1200); });
    };
    await tapAt(0.72, 0.25); await wait(2600);
    await tapAt(0.82, 0.45); await wait(2600);
    await tapAt(0.3, 0.7); await wait(3000);
    await A.tapSel(page, page.locator('button:visible', { hasText: 'Дальше' }).last(), { glide: 1100 }); await wait(3600);
    await smoothScroll(page, 360, 2600); await wait(3000);
    return rec;
  },
  async 'body'({ page }) {
    await startPractice(page, 'karta-tela');
    const rec = await startRec(page); await wait(1800);
    await A.tapSel(page, page.getByText('Начать практику').first(), { glide: 1000 }); await wait(2600);
    const tap = (sel, o = {}) => A.tapSel(page, sel, { glide: 1000, pre: 300, ...o });
    const tapAt = async (x, y, glide = 1300) => {
      await page.evaluate(([a, b]) => window.__curTo(a, b), [x, y]); await wait(glide);
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up();
      await page.evaluate(() => { clearTimeout(window.__ft); window.__ft = setTimeout(() => { if (window.__fcur) window.__fcur.style.opacity = 0; }, 1200); });
    };
    await tapAt(195, 300); await wait(1800);
    await tap(page.getByText('сжато', { exact: true })); await wait(1200);
    await tap(page.getByText('колотится', { exact: true })); await wait(1400);
    await tap(page.getByRole('button', { name: 'Готово' })); await wait(2600);
    await tap(page.locator('button:visible', { hasText: 'Что это может значить' }).first()); await wait(3600);
    await smoothScroll(page, 420, 2800); await wait(3200);
    return rec;
  },
  async 'voice'({ page }) {
    await startPractice(page, 'golos-podderzhki');
    const rec = await startRec(page); await wait(1500);
    await A.tapSel(page, 'a:has-text("Начать практику")'); await wait(2200);
    await A.tapSel(page, 'textarea'); await wait(500);
    await page.keyboard.type('Опять не успела, ничего у меня не выходит', { delay: 55 }); await wait(1600);
    await A.setRange(page, 7); await wait(2200);
    await A.tapSel(page, page.locator('button:visible', { hasText: 'Дальше' }).last()); await wait(3600);
    rec.pause();
    for (let i = 0; i < 2; i++) { await page.locator('button:visible', { hasText: 'Дальше' }).last().click(); await wait(500); }
    const nb = await page.locator('button:visible', { hasText: 'К ответу другу' }).last().boundingBox();
    await page.evaluate(([x, y]) => window.__curTo(x, y, true), [nb.x + nb.width / 2, nb.y + nb.height / 2]); await wait(400);
    rec.resume();
    await A.tapSel(page, page.locator('button:visible', { hasText: 'К ответу другу' }).last(), { glide: 300, pre: 100 }); await wait(3000);
    await A.tapSel(page, page.locator('button:visible', { hasText: 'Ты стараешься' }).first()); await wait(2200);
    await A.tapSel(page, page.locator('button:visible', { hasText: 'Дальше' }).last()); await wait(3200);
    await A.setRange(page, 3); await wait(2000);
    await page.evaluate(() => { const h = [...document.querySelectorAll('h2,h3,legend,label,p,div')].filter(e => /Насколько сильны теперь/.test(e.textContent) && e.children.length < 3).pop(); scrollBy({ top: h.getBoundingClientRect().top - 84, behavior: 'smooth' }); }); await wait(4200);
    await A.tapSel(page, page.locator('button:visible', { hasText: 'Готово' }).last()); await wait(5500);
    return rec;
  },
  async 'scenarios'({ page }) {
    await startPractice(page, 'tri-scenariya');
    const rec = await startRec(page); await wait(1500);
    const tap = (pg, sel, o = {}) => A.tapSel(pg, sel, { glide: 450, pre: 120, ...o });
    const next = () => page.locator('button:visible', { hasText: 'Дальше' }).last();
    const typeIn = async (t, d = 30, show = true) => { if (show) { await tap(page, 'textarea:visible'); await wait(300); await page.keyboard.type(t, { delay: d }); } else { await page.locator('textarea:visible').first().fill(t); } };
    const quiet = async (t) => { rec.pause(); await page.locator('textarea:visible').first().fill(t); await wait(300); await next().click(); await wait(900); rec.resume(); };
    await tap(page, 'a:has-text("Начать практику")'); await wait(2000);
    await typeIn('Завтра важная встреча с руководителем'); await wait(900); await tap(page, next()); await wait(1300);
    await typeIn('Скажут, что я не справляюсь'); await wait(900); await tap(page, next()); await wait(1200);
    await quiet('Если плохо подготовлюсь');
    await wait(500); await A.setRange(page, 3); await wait(1700); await tap(page, next()); await wait(1200);
    rec.pause(); await page.locator('textarea:visible').first().fill('Коллега, план и заметки'); await next().click(); await wait(900); rec.resume();
    await wait(300); await typeIn('Встреча пройдёт спокойно'); await wait(900); await tap(page, next()); await wait(1200);
    await quiet('Хорошая подготовка и сон');
    await wait(500); await A.setRange(page, 6); await wait(1700); await tap(page, next()); await wait(2400);
    await tap(page, page.locator('button:visible', { hasText: 'Средний' }).first()); await wait(2400);
    await quiet('Встреча пройдёт нормально, будет пара вопросов');
    await wait(500); await A.setRange(page, 7); await wait(1700); await tap(page, next()); await wait(1600);
    await typeIn('Перечитать заметки и лечь пораньше'); await wait(1200); await tap(page, next()); await wait(4500);
    await smoothScroll(page, 300, 2200); await wait(2500);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await wait(1500);
    await tap(page, page.locator('button:visible', { hasText: 'Готово' }).last()); await wait(3500);
    return rec;
  },
  async 'needs'({ page }) {
    await startPractice(page, 'chekap-potrebnostej');
    const rec = await startRec(page); await wait(1600);
    const tap = (sel, o = {}) => A.tapSel(page, sel, { glide: 500, pre: 120, ...o });
    const opt = t => page.locator('button:visible', { hasText: t }).first();
    await tap('a:has-text("Начать практику")'); await wait(2200);
    for (const t of ['Пью в течение дня', 'Меньше 4 часов назад', 'Так себе']) { await tap(opt(t)); await wait(1000); }
    await wait(1500);
    for (const t of ['Почти весь день сижу или лежу', 'Да, на улице', 'Да, сильно']) { await tap(opt(t)); await wait(1000); }
    await wait(1200);
    rec.pause();
    let c = 0;
    await A.runPractice(page, { pace: 0.5, optIndex: () => [1, 1, 2, 2, 1, 0][(c++) % 6], max: 12, stopAt: /Сначала о простом/ }).catch(() => {});
    await wait(800);
    rec.resume();
    await page.evaluate(() => scrollTo(0, 0)); await wait(3600);
    await smoothScroll(page, 420, 2600); await wait(2600);
    await smoothScroll(page, 420, 2600); await wait(2400);
    await tap(page.locator('button:visible', { hasText: 'Готово' }).last()); await wait(3500);
    return rec;
  },
  async 'compass'({ page }) {
    await startPractice(page, 'kompas-cennostej');
    const rec = await startRec(page); await wait(1600);
    const tap = (sel, o = {}) => A.tapSel(page, sel, { glide: 500, pre: 120, ...o });
    const btn = t => page.locator('button:visible', { hasText: t }).first();
    const nextB = () => page.locator('button:visible', { hasText: 'Дальше' }).last();
    await tap('a:has-text("Начать практику")'); await wait(2400);
    for (const t of ['Быть внимательным', 'Поддерживать друг друга']) { await tap(btn(t)); await wait(900); }
    await A.setRange(page, 8); await wait(1700); await tap(nextB()); await wait(2200);
    rec.pause();
    let n = 0; const pick = [[0, 1], [1, 2], [1], [0, 1]];
    const rv = { Забота: 5, Отдых: 9, Развитие: 6 };
    await A.runPractice(page, { pace: 0.4, optPicks: () => pick[n++ % 4], ranges: [[/Работа или учёба/, 4], [/Забота о себе/, 5], [/Отдых и увлечения/, 9], [/Развитие и смыслы/, 6]], picks: [], max: 12, stopAt: /Куда направить/ }).catch(() => {});
    await wait(600); rec.resume(); await wait(3000);
    await tap(btn('Забота о себе')); await wait(1200);
    await tap(btn('Относиться к себе бережно')); await wait(1400);
    await wait(2200);
    await tap(page.locator('button:visible', { hasText: /^Сделать короткую/ }).first()); await wait(1400);
    await tap(nextB()); await wait(3200);
    await smoothScroll(page, 420, 2400); await wait(2200);
    await tap(page.locator('button:visible', { hasText: /^Сохранить/ }).first()); await wait(3200);
    return rec;
  },
  async 'warmup'({ page }) {
    await startPractice(page, 'zaryadka');
    await page.evaluate(() => scrollTo(0, 262)); await wait(600);
    await page.locator('button:visible', { hasText: 'Короткая' }).first().click(); await wait(800);
    const rec = await startRec(page); await wait(2600);
    await A.tapSel(page, page.locator('button:visible, a:visible', { hasText: 'Начать зарядку' }).first(), { glide: 700 }); await wait(3200);
    const nextSel = 'button[aria-label="Дальше"]';
    let at = 0;
    const jump = async (to) => {
      rec.pause();
      for (let i = at; i < to; i++) { await page.locator(nextSel).first().click(); await wait(250); }
      at = to; await wait(400);
      const b = await page.locator(nextSel).first().boundingBox();
      await page.evaluate(([x, y]) => { window.__curTo(x, y, true); const el = document.elementFromPoint(x, y); }, [b.x + b.width / 2, b.y + b.height / 2]);
      rec.resume();
      await page.evaluate(([x, y]) => { const d = document.createElement('div'); d.className = 'tapdot'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 900); }, [b.x + b.width / 2, b.y + b.height / 2]);
    };
    for (const to of [6, 14, 15, 16, 18]) { await wait(3000); await jump(to); }
    await wait(3000);
    rec.pause();
    for (let i = 0; i < 30; i++) { const n = page.locator(nextSel); if (!(await n.count()) || !(await n.first().isVisible())) break; await n.first().click(); await wait(200); }
    await wait(800); rec.resume(); await wait(3500);
    return rec;
  },
  async 'fingers'({ page }) {
    await startPractice(page, 'zaryadka');
    await A.tapSel(page, page.locator('button:visible', { hasText: 'Короткая' }).first(), { glide: 700 }); await wait(900);
    await A.tapSel(page, page.locator('button:visible, a:visible', { hasText: 'Начать зарядку' }).first(), { glide: 700 }); await wait(1500);
    const nextSel = 'button[aria-label="Дальше"]';
    for (let i = 0; i < 12; i++) { await page.locator(nextSel).first().click(); await wait(250); }
    await wait(500);
    const rec = await startRec(page); await wait(9000);
    return rec;
  },
};

async function main() {
  const names = process.argv.slice(2);
  const all = Object.keys(CLIPS).concat(Object.keys(PRACTICES), Object.keys(VIEWS));
  for (const name of names.length ? names : all) {
    const dark = !!(VIEWS[name] && VIEWS[name].dark);
    const { browser, page } = await open({});
    await A.installTap(page);
    let rec;
    try {
      if (CLIPS[name]) rec = await CLIPS[name]({ page });
      else if (PRACTICES[name]) rec = await PRACTICES[name]({ page });
      else if (VIEWS[name]) {
        if (dark) {
          await chooseViz(page, VIEWS[name].label); await closeSettings(page);
          rec = await startRec(page);
          await wait(3400); await A.tapSel(page, '#themeToggle'); await wait(8000);
        } else {
          rec = await startRec(page); await wait(1800);
          await A.tapSel(page, '[data-set]', { glide: 600 }); await wait(1500);
          await A.tapSel(page, page.locator('button.viz', { hasText: VIEWS[name].label }).first(), { glide: 600 }); await wait(1200);
          await closeSettings(page); await wait(9500);
        }
      } else throw new Error('нет клипа ' + name);
      const n = await stopRec(rec, path.join(RAW, name + (process.env.VH ? '-v' : '') + '.mp4'));
      console.log('OK', name, n, 'кадров');
    } catch (e) { console.log('FAIL', name, e.message.slice(0, 200)); if (rec) { rec.run = false; } }
    await browser.close();
  }
}
main();
