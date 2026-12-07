
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { loadArticles, loadAuthor, loadLists, loadTestsAbout } = require('./content');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'site');
const VER = (fs.readFileSync(path.join(OUT, 'sw.js'), 'utf8').match(/vdoh-v(\d+)/) || [0, '1'])[1];
const SITE = (process.argv[2] || 'https://YOUR-DOMAIN').replace(/\/+$/, '');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(OUT, 'js/exercises.js'), 'utf8') + fs.readFileSync(path.join(OUT, 'js/data.js'), 'utf8') + fs.readFileSync(path.join(OUT, 'js/start-screen.js'), 'utf8') + ';this.D={StartScreen,PRACTICES,TESTS,TEST_ORDER,GLYPH,TEST_GLYPH,DO,SOS,FEEL_WHY,SHELF_GLYPH,CHECKUPS,BEDTIME,SHELF_ORDER,ALL_PREVIEW_COUNT,sortPractices,TEST_LEADS,byId};', ctx);
const { StartScreen, PRACTICES, TESTS, TEST_ORDER, GLYPH, TEST_GLYPH, DO, SOS, FEEL_WHY, SHELF_GLYPH, CHECKUPS, BEDTIME, SHELF_ORDER, ALL_PREVIEW_COUNT, sortPractices, TEST_LEADS, byId } = ctx.D;
const ARTICLES = loadArticles(), AUTHOR = loadAuthor(), LISTS = loadLists(), TESTS_ABOUT = loadTestsAbout();
const practiceBySlug = Object.fromEntries(PRACTICES.map(p => [p.slug, p]));
const articleBySlug = Object.fromEntries(ARTICLES.map(a => [a.slug, a]));
const KIND = Object.fromEntries(DO.map(d => [d[0], d[1]]));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const orderedPractices = sortPractices(PRACTICES);
const topFeel = feel => (Object.entries(feel || {}).sort((a, b) => b[1] - a[1])[0] || [])[0];
const seoTitle = p => { if (p.seoTitle) return p.seoTitle; const w = FEEL_WHY[topFeel(p.feel)]; const t = w ? `${p.title}: что делать, ${w}` : p.title; return t.length > 62 ? p.title : t; };

const words = s => new Set((s.toLowerCase().match(/[а-яёa-z]+/g) || []));
const overlap = (a, b) => { const wa = words(a), wb = words(b); if (!wa.size) return 1; let n = 0; wa.forEach(w => wb.has(w) && n++); return n / wa.size; };
const seoDesc = p => {
  if (p.seoDesc) return p.seoDesc;
  const sentence = (p.why || '').split(/(?<=[.!?])\s+/).filter(Boolean).find(s => overlap(s, p.desc) < 0.3);
  const full = sentence ? `${p.desc} ${sentence}` : p.desc; return full.length > 200 ? p.desc : full;
};

const idx = path.join(OUT, 'index.html');
let appHTML = fs.readFileSync(idx, 'utf8').replace(/(href|src)="(css\/|js\/|fonts\/|img\/|manifest\.json|icon-|apple-touch-icon)/g, '$1="/$2');
appHTML = appHTML.replace(/(\/?css\/style\.css|\/?js\/(?:audio|exercises|exercise-engine|data|start-screen|app)\.js)(\?v=\d+)?"/g, `$1?v=${VER}"`);
appHTML = appHTML.replace(/(<p class="ver">Версия v\.)\d+/, `$1${VER}`);
const appSource = fs.readFileSync(path.join(OUT, 'js/app.js'), 'utf8');
const previewContext = {};
vm.createContext(previewContext);
vm.runInContext(appSource.slice(appSource.indexOf('  const ICON ='), appSource.indexOf('  const Players =')) + ';this.preview={ICON,CHARACTER,HEART};', previewContext);
const { ICON, CHARACTER, HEART } = previewContext.preview;
const CHEV = ICON.prev;
const heroPreview = `<div class="bp" aria-hidden="true"><div class="bp-stage"><svg viewBox="0 0 240 240"><defs><clipPath id="hero-preview"><circle cx="120" cy="120" r="111"/></clipPath></defs><circle class="bp-disc" cx="120" cy="120" r="70"/><circle class="bp-guide" cx="120" cy="120" r="112"/><g clip-path="url(#hero-preview)">${CHARACTER}</g></svg></div><div class="bp-text"><span class="bp-phase"></span><span class="bp-count"></span><span class="bp-hint"></span></div><div class="bp-controls"><span class="icon-btn tog">${ICON.sound}</span><span class="icon-btn big">${ICON.pause}</span><span class="icon-btn">${ICON.sliders}</span></div></div>`;
appHTML = appHTML.replace(/<div id="heroPlayer">[\s\S]*?(?=\s*<div class="hero-cta">)/, `<div id="heroPlayer">${heroPreview}</div>`);
const svg = (inner, vb = '0 0 56 56') => `<svg class="glyph" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const card = p => `<li><a class="pcard" href="/praktiki/${p.slug}/">${svg(GLYPH[p.id] || GLYPH.exhale)}<span class="pcard-title">${esc(p.title)}</span><span class="pcard-desc">${esc(p.short || p.desc)}</span><span class="pcard-meta"><span>${esc(p.durationLabel || `${p.min} мин`)}</span>${p.quiet ? '<span class="q">незаметно</span>' : ''}</span></a></li>`;
const shelves = [{ key: 'all', title: 'Все', list: orderedPractices }, ...SHELF_ORDER.map(key => key === 'tests' ? { key, title: 'Тесты', list: [...CHECKUPS, ...TEST_ORDER] } : key === 'sleep' ? { key, title: 'Перед сном', list: BEDTIME.map(id => PRACTICES.find(p => p.id === id)) } : { key, title: DO.find(d => d[0] === key)[1], list: PRACTICES.filter(p => p.shelves.includes(key)) }).filter(s => s.list.length)];
const shelfHTML = `<div class="tabs" role="tablist" aria-label="Полки с практиками">${shelves.map(s => `<button class="tab" type="button" role="tab" id="tab-${s.key}" aria-selected="${s.key === 'all'}" aria-controls="shelfPanel" data-shelf="${s.key}">${svg(SHELF_GLYPH[s.key] || SHELF_GLYPH.start)}<span>${esc(s.title)}</span><i>${s.list.length}</i></button>`).join('')}</div><div class="folder" id="shelfPanel" role="tabpanel" aria-labelledby="tab-all"><ul class="grid-res">${orderedPractices.slice(0, ALL_PREVIEW_COUNT).map(card).join('')}</ul>${PRACTICES.length > ALL_PREVIEW_COUNT ? '<div class="shelf-more"><button class="btn btn-ghost" type="button" data-all-more>Загрузить ещё</button></div>' : ''}</div>`;
appHTML = appHTML.replace(/(<div class="shelves" id="shelves">)[\s\S]*?<\/div>(?=\s*<details class="hidden-list")/, `$1${shelfHTML}</div>`);
const articleCards = ARTICLES.map(a => `<li><a class="acard" href="/stati/${a.slug}/">${svg(a.glyph)}<span class="acard-t">${esc(a.title)}</span><span class="acard-l">${esc(a.lead)}</span><span class="pcard-meta"><span>${a.min} мин чтения</span></span></a></li>`).join('');
appHTML = appHTML.replace(/(<ul class="row arts" id="articleList">)[\s\S]*?<\/ul>/, `$1${articleCards}</ul>`);
const testLinks = TEST_ORDER.map(k => `<li><a href="/testy/${TESTS[k].slug}/">${esc(TESTS[k].title)}</a></li>`).join('');
const catalog = `<noscript id="practice-catalog"><section class="sec"><div class="wrap"><h2 class="sec-h">Все практики</h2><ul class="howto">${orderedPractices.map(p => `<li><a href="/praktiki/${p.slug}/">${esc(p.title)}</a></li>`).join('')}</ul><h2 class="sec-h">Тесты</h2><ul class="howto">${testLinks}</ul></div></section></noscript>`;
appHTML = appHTML.replace(/\s*<noscript id="practice-catalog">[\s\S]*?<\/noscript>/, '');
appHTML = appHTML.replace(/\s*<\/main>/, `\n    ${catalog}\n  </main>`);
const themeScript = appHTML.match(/<script>([\s\S]*?)<\/script>/)[1];
const themeHash = crypto.createHash('sha256').update(themeScript, 'utf8').digest('base64');
const originalChrome = appHTML.match(/<header class="top">[\s\S]*?(?=\s*<main id="main">)/)[0];
const sharedChrome = originalChrome.replace(/<!--[^]*?-->/g, '')
  .replace(/href="#top"/, 'href="/"')
  .replace(/href="#/g, 'href="/#')
  .replace(/<button([^>]*data-mine[^>]*)>([\s\S]*?)<\/button>/g, (_, attrs, body) => `<a${attrs.replace(/ type="button"/, '')} href="/moe/">${body}</a>`)
  .replace(/<button([^>]*js-install[^>]*)>([\s\S]*?)<\/button>/g, (_, attrs, body) => `<a${attrs.replace(/ type="button"/, '').replace(' js-install', '')} href="/">${body}</a>`)
  .replace('id="menu" aria-hidden="true"', 'id="menu" aria-hidden="true" inert');
fs.writeFileSync(idx, appHTML);

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const ruDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const crumbs = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Вдох с котом', SITE + '/'], ...items].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const SECTION = { p: 'praktiki', t: 'testy', a: 'stati' };
const LIST_URL = key => `${SITE}/${key}/`;
const spriteSymbols = ['ava-open', 'ava'].map(id => appHTML.match(new RegExp(`<symbol id="${id}"[\\s\\S]*?</symbol>`))[0]).join('');

const TEMPLATE = fs.readFileSync(path.join(ROOT, 'templates/page.html'), 'utf8');
const fill = data => TEMPLATE.replace(/^[ \t]*\{\{(\w+)\}\}\n/gm, (line, key) => data[key] === '' ? '' : line).replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!Object.hasOwn(data, key)) throw new Error(`templates/page.html: нет значения для ${key}`);
  return data[key];
}).replace(/[ \t]+$/gm, '');
const overlays = ['<div class="toast" id="toast"[^>]*></div>', '<div class="pop-scrim" id="popScrim"[^>]*></div>', '<div class="pop" id="pop"[^>]*></div>'].map(r => appHTML.match(new RegExp(r))[0]).join('\n  ');
const BRAND_TAIL = ' — Вдох с котом', TITLE_MAX = 65;
const LIGHT = ['shuffle', 'butterfly', 'leaves', 'steps', 'ground', 'jar', 'ret', 'pmr', 'circle', 'focus', 'cocoon'];
const STORE = ['voice', 'dump', 'bodymap', 'needs', 'compass'];
const STORE_LINKS = { dump: ['start'], compass: ['voice'] };
const FLOW = ['flow', 'letter', 'wave', 'wheel', 'gps', 'draw', 'tasksort', 'values'];
const PAGE_SCRIPT = { breath: 'breath-page', ...Object.fromEntries(LIGHT.map(t => [t, 'light-page'])), ...Object.fromEntries(STORE.map(t => [t, 'store-page'])), ...Object.fromEntries(FLOW.map(t => [t, 'flow-page'])) };
const decode = s => s.replace(/&nbsp;/g, '\u00a0').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const HELP_TEL = [...(appHTML.match(/<section[^>]*id="help"[\s\S]*?<\/section>/)?.[0] || '').matchAll(/<a href="(tel:[+\d]+)"[^>]*><span class="num">([^<]*)<\/span><span class="what">([^<]*)<\/span>/g)].slice(0, 2).map(([, href, num, what]) => ({ href, num: decode(num), what: decode(what) }));
if (HELP_TEL.length !== 2) throw new Error('build-pages: в #help главной нет двух телефонов');
const FALLBACK_RECS = ['exhale', 'ground', 'dump'];
const recIds = (v, out = new Set()) => { if (Array.isArray(v)) v.forEach(x => recIds(x, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'rec' && Array.isArray(x)) x.forEach(id => out.add(id)); else recIds(x, out); } return out; };
const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const recInfo = id => { const p = byId[id]; return [id, { id, title: p.title, slug: p.slug, href: `/praktiki/${p.slug}/`, glyph: GLYPH[id], time: p.durationLabel || (p.durationSeconds ? fmtTime(p.durationSeconds) : p.min + ' мин') }]; };
const testRecs = T => Object.fromEntries([...recIds(T), ...FALLBACK_RECS].filter(id => byId[id]).map(recInfo));
const stageOf = cls => `<div class="practice-stage ${cls}" id="sheet" hidden>
      <div hidden><button class="icon-btn plain" id="sheetBack" type="button" aria-label="Предыдущий шаг" hidden></button><p class="sheet-title" id="sheetTitle"></p><button class="icon-btn plain snd-btn" id="sheetSound" type="button" aria-pressed="false" hidden></button><button class="icon-btn plain fav-btn" id="sheetFav" type="button" aria-pressed="false" hidden></button><div class="sheet-prog" id="sheetProg"><i></i></div></div>
      <div class="practice-body" id="sheetBody" tabindex="-1"></div>
    </div>`;
const testStage = stageOf('test-stage'), lightStage = stageOf('run-stage');
const awake = p => (['breath', 'body', 'senses'].includes(p.kind) && p.type !== 'cocoon') || ['wave', 'timeout', 'shuffle', 'focus', 'start', 'evening', 'leaves'].includes(p.id);
const runData = p => p.type === 'breath' ? { pattern: p.pattern, noMore: p.noMore, outro: p.outro, doneTitle: p.doneTitle } : {
  type: p.type, outro: p.outro, doneTitle: p.doneTitle, awake: awake(p),
  ...(p.type === 'steps' ? { steps: p.steps } : {}),
  ...(STORE_LINKS[p.type] ? { links: Object.fromEntries(STORE_LINKS[p.type].filter(id => byId[id]).map(recInfo)) } : {}),
  ...(p.id === 'grief' ? { tel: HELP_TEL } : {}),
  ...(p.type === 'shuffle' ? { others: Object.fromEntries(['heavy', 'cocoon'].filter(id => byId[id]).map(id => [id, `/praktiki/${byId[id].slug}/`])) } : {})
};
function page({ url, title, desc, img, kind, glyph, vb, body, after = '', cta, ctaHref, launch = false, jsonld, back = '', practice = null, trail = [], mainClass = '', listScript = null, cardAttrs = '', stage = '', hero = '' }) {
  const script = practice ? PAGE_SCRIPT[practice.type] : listScript;
  return fill({
    themeHash, themeScript, ver: VER, url, img, title: esc(title), brand: `${title}${BRAND_TAIL}`.length > TITLE_MAX ? '' : BRAND_TAIL, desc: esc(desc),
    jsonld: JSON.stringify([jsonld, crumbs(trail)]),
    chrome: sharedChrome,
    mainClass: `wrap static-page${mainClass ? ' ' + mainClass : ''}`,
    cover: hero || (practice ? StartScreen.hero(practice, { page: true }) : `<div class="cover" aria-hidden="true"><span class="cover-kind">${esc(kind)}</span><svg class="glyph" viewBox="${vb}">${glyph}</svg></div>`),
    stage,
    cardAttrs: cardAttrs + (practice ? ` data-practice="${esc(practice.id)}" data-title="${esc(practice.title)}"${script ? ` data-run="${esc(JSON.stringify(runData(practice)))}"` : ''}` : ''),
    card: practice ? StartScreen.card(practice, { page: true, href: ctaHref, heart: HEART, share: ICON.share, prev: CHEV, after: body }) : `${body}${cta ? `
      <div class="sh-actions"><a class="btn btn-primary btn-wide" href="${ctaHref}"${launch ? ' data-launch' : ''}>${esc(cta)}</a></div>` : ''}${after}${back ? `
      <div class="foot-box"><div class="foot-row"><a class="link-btn foot-back" href="${back}" data-site-back>${CHEV}Назад</a></div></div>` : ''}`,
    overlays: script ? overlays : '',
    scripts: script ? `<script src="/js/${script}.js?v=${VER}" defer></script>` : ''
  });
}
for (const d of ['praktiki', 'testy', 'stati', 'o-proekte', 'esli-nakrylo']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
const LASTMOD_FILE = path.join(ROOT, 'tools/lastmod.json');
let lastmodPrev = {}; try { lastmodPrev = JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')); } catch (e) {}
const lastmod = {};
const today = new Date().toISOString().slice(0, 10);
const ARTICLE_HELP = '<h2 class="art-h">Когда этого мало</h2><p>Если стало хуже или совсем нет сил ждать приёма, не оставайся с этим один. Телефоны, где выслушают прямо сейчас, — в разделе <a href="/#help">«Если сейчас очень тяжело»</a>.</p>';
const touch = (url, content) => {
  const hash = crypto.createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 16);
  const prev = lastmodPrev[url]?.hash === hash ? lastmodPrev[url] : null;
  lastmod[url] = prev || { hash, date: today };
};
const write = (rel, html) => { const dir = path.join(OUT, rel); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html); };

const pcards = list => `<ul class="grid-res">${list.map(card).join('')}</ul>`;
const plural = (n, f) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]; };
const tcard = k => `<li data-kind="weeks"><a class="tcard" href="/testy/${TESTS[k].slug}/" data-result="${k}"><svg class="glyph" viewBox="0 0 76 76" aria-hidden="true">${TEST_GLYPH[k]}</svg><h3>${esc(TESTS[k].title)}</h3><p>${esc(TESTS[k].blurb)}</p><span class="tcard-meta">${esc(TESTS[k].meta)}</span></a></li>`;
const checkupCard = id => { const p = byId[id]; return `<li data-kind="now"><a class="tcard" href="/praktiki/${p.slug}/"${id === 'needs' ? ' data-result="needs" data-of="12"' : ''}>${svg(GLYPH[id])}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><span class="tcard-meta">${p.min} ${plural(p.min, ['минута', 'минуты', 'минут'])}</span></a></li>`; };
const acard = a => `<li><a class="acard" href="/stati/${a.slug}/">${svg(a.glyph)}<span class="acard-t">${esc(a.title)}</span><span class="acard-l">${esc(a.lead)}</span><span class="pcard-meta"><span>${a.min} мин чтения</span></span></a></li>`;

const urls = [SITE + '/'];
touch(SITE + '/', appHTML.replace(/\?v=\d+/g, '').replace(/sha256-[A-Za-z0-9+\/=]+/g, '').replace(/Версия v\.\d+/, ''));

const listPage = (key, kindLabel, glyph, vb, jsonItems, body, extra = {}) => {
  const { head = '', ...rest } = extra;
  const L = LISTS[key], url = LIST_URL(key);
  urls.push(url);
  touch(url, [L, jsonItems]);
  write(key, page({
    url, title: L.seoTitle, desc: L.seoDesc, img: `${SITE}/img/og.png`, kind: kindLabel, glyph, vb, body: `${head ? `<div class="list-head"><h1 class="sh-h">${esc(L.title)}</h1>${head}</div>` : `<h1 class="sh-h">${esc(L.title)}</h1>`}${body}`,
    jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: L.title, description: L.seoDesc, inLanguage: 'ru', mainEntity: { '@type': 'ItemList', itemListElement: jsonItems.map((u, i) => ({ '@type': 'ListItem', position: i + 1, url: u })) } },
    trail: [[L.title, url]], mainClass: 'list-page', ...rest
  }));
};

const PICKER_BUTTON = '<button class="btn btn-ghost" id="pickerBtn" type="button" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 8.5h8.6M17.4 8.5H20M4 15.5h2.6M11.4 15.5H20"/><circle cx="15" cy="8.5" r="2.4"/><circle cx="9" cy="15.5" r="2.4"/></svg>Подобрать</button>';
const practiceWall = DO.map(([k, name]) => [name, orderedPractices.filter(p => p.kind === k)]).filter(([, l]) => l.length).map(([name, l]) => `<h2 class="mini-h">${esc(name)}</h2>${pcards(l)}`).join('');
listPage('praktiki', 'Практики', GLYPH.exhale, '0 0 56 56', orderedPractices.map(p => `${SITE}/praktiki/${p.slug}/`),
  `<div id="pickResult"></div><div class="shelves" id="shelves">${practiceWall}</div><details class="hidden-list" id="hiddenList" hidden><summary></summary><ul></ul></details>`,
  { head: PICKER_BUTTON, listScript: 'praktiki-page', mainClass: 'list-page praktiki-list' });
listPage('testy', 'Проверить себя', TEST_GLYPH[TEST_ORDER[0]], '0 0 76 76', [...CHECKUPS.map(id => `${SITE}/praktiki/${byId[id].slug}/`), ...TEST_ORDER.map(k => `${SITE}/testy/${TESTS[k].slug}/`)],
  `<div class="seg ttabs" role="group" aria-label="Что проверить" data-ttabs hidden><button type="button" data-ttab="all" aria-pressed="true">Все</button><button type="button" data-ttab="now" aria-pressed="false">Прямо сейчас</button><button type="button" data-ttab="weeks" aria-pressed="false">Последние дни</button></div><p class="sec-lead" id="testsLead">${esc(TEST_LEADS.now + ' ' + TEST_LEADS.weeks)}</p><ul class="grid-res">${[...CHECKUPS.map(checkupCard), ...TEST_ORDER.map(tcard)].join('')}</ul><p class="tests-note">Тесты не ставят диагноз и не заменяют специалиста. Ответы считаются прямо в браузере и никуда не отправляются.</p>`,
  { listScript: 'testy-page', mainClass: 'list-page testy-list' });
listPage('stati', 'Почитать', ARTICLES[0].glyph, '0 0 56 56', ARTICLES.map(a => `${SITE}/stati/${a.slug}/`),
  `<ul class="grid-res">${ARTICLES.map(acard).join('')}</ul>`);

{
  const url = SITE + '/o-proekte/';
  urls.push(url);
  touch(url, AUTHOR);
  const H = AUTHOR.hero, HUB = AUTHOR.hub;
  const logoGlyph = '<circle cx="28" cy="30" r="24.2" stroke-dasharray="2.4 4.6"/><path d="M7.5 17.2L10.2 2.7L18.2 7.9M48.5 17.2L45.8 2.7L37.8 7.9" stroke-linejoin="round"/><circle class="dot about-dot" cx="28" cy="30" r="8"/>';
  const hubGlyph = { praktiki: GLYPH.scen, testy: '<circle cx="28" cy="28" r="20" stroke-dasharray="8.4 2.1"/><circle cx="28" cy="28" r="8"/><circle class="dot" cx="28" cy="8" r="3"/>', moe: '<rect x="11" y="9" width="34" height="38" rx="5"/><path d="M19 21h18M19 30h18M19 39h10"/><circle class="dot" cx="40" cy="39" r="2.4"/>', stati: ARTICLES[0].glyph };
  const plural = (n, f) => { const a = n % 10, b = n % 100; return f[(b > 10 && b < 20) ? 2 : a === 1 ? 0 : (a >= 2 && a <= 4) ? 1 : 2]; };
  const hubCount = { praktiki: `${orderedPractices.length} ${plural(orderedPractices.length, ['короткое упражнение', 'коротких упражнения', 'коротких упражнений'])}`, testy: `${TEST_ORDER.length} ${plural(TEST_ORDER.length, ['короткий тест', 'коротких теста', 'коротких тестов'])}` };
  const heroHTML = StartScreen.banner(H.kind, logoGlyph, H.title, H.lead, `<ul class="hub-facts">${H.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`);
  const hub = `<section class="hub" aria-labelledby="hub-title"><h2 class="hub-h" id="hub-title">${esc(HUB.heading)}</h2>
      <ul class="hub-grid">${HUB.cards.map(c => `<li><a class="pcard hub-card" href="${esc(c.href)}">${svg(hubGlyph[c.key])}<span class="pcard-title">${esc(c.title)}</span><span class="pcard-desc">${esc(c.desc.replace('{n}', hubCount[c.key] || ''))}</span><span class="pcard-meta"><span>${esc(c.meta)}</span></span></a></li>`).join('')}</ul>
      <a class="hub-sos" href="${esc(HUB.sos.href)}"><span><b>${esc(HUB.sos.title)}</b><br>${esc(HUB.sos.text)}</span><span aria-hidden="true">→</span></a></section>`;
  const body = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${spriteSymbols}</svg>
      ${hub}
      <article class="author" aria-labelledby="avtor-title">
        <div class="author-top" id="avtor"><div class="author-pic"><div class="author-ava" aria-hidden="true"><svg><use href="#ava-open"/></svg></div></div><h2 class="sh-h" id="avtor-title">${esc(AUTHOR.heading)}</h2></div>
        ${AUTHOR.paragraphs.map(t => `<p>${esc(t)}</p>`).join('')}
        <div class="author-cat"><div class="author-ava" aria-hidden="true"><svg><use href="#ava"/></svg></div><p>${esc(AUTHOR.cat)}</p></div>
      </article>
      <section class="pass author-sites" aria-label="Сайты">
        <p>${esc(AUTHOR.sites.text)}</p>
        <div class="pass-btns">${AUTHOR.sites.links.map((l, i) => `<a class="btn ${i ? 'btn-ghost' : 'btn-ink'}" href="${esc(l.href)}">${esc(l.label)}</a>`).join('')}</div>
      </section>
      <section class="author-contact" aria-labelledby="contact-title">
        <h2 id="contact-title">${esc(AUTHOR.contact.heading)}</h2>
        <p>${esc(AUTHOR.contact.text)} <a href="mailto:${esc(AUTHOR.email)}">${esc(AUTHOR.email)}</a></p>
      </section>`;
  write('o-proekte', page({
    url, title: AUTHOR.seoTitle, desc: AUTHOR.seoDesc, img: `${SITE}/img/og.png`, kind: AUTHOR.title, hero: heroHTML, body,
    jsonld: { '@context': 'https://schema.org', '@type': 'ProfilePage', name: AUTHOR.seoTitle, inLanguage: 'ru', mainEntity: { '@type': 'Person', name: AUTHOR.name, url, email: AUTHOR.email } },
    trail: [[AUTHOR.title, url]], mainClass: 'author-page'
  }));
}

{
  const url = SITE + '/esli-nakrylo/';
  const href = st => st.help ? '/#help' : `/praktiki/${byId[st.p].slug}/`;
  const body = `<h1 class="sh-h">${esc(SOS.title)}</h1>
      <p class="sh-lead">${esc(SOS.lead)}</p>
      <ol class="sos-steps">${SOS.steps.map((st, i) => `<li style="--k:${i}"><span class="sos-n" aria-hidden="true">${i + 1}</span><div><h3>${esc(st.t)}</h3><p>${esc(st.d)}</p><a class="btn ${i ? 'btn-ghost' : 'btn-primary'}" href="${href(st)}">${esc(st.b)}</a></div></li>`).join('')}</ol>
      <a class="btn btn-ink btn-wide" href="/praktiki/${byId.plan.slug}/" data-myplan style="margin-top:14px" hidden>Открыть мой план на трудные дни</a>
      <p class="sos-note">${esc(SOS.note)}</p>
      <p class="quiz-phrase">${esc(SOS.outro)}</p>`;
  write('esli-nakrylo', page({
    url, title: SOS.title, desc: SOS.lead, img: `${SITE}/img/og.png`, kind: SOS.title, glyph: GLYPH.exhale, vb: '0 0 56 56', body, back: '/', listScript: 'sos-page',
    jsonld: '', trail: [[SOS.title, url]], mainClass: 'sos-page'
  }).replace(/\n\s*<script type="application\/ld\+json">\[[^]*?\]<\/script>/, '').replace('<meta name="viewport"', '<meta name="robots" content="noindex,follow">\n  <meta name="viewport"'));
}

const mineRoutes = ['/moe/', ...['diary','history','saved','notes','data'].map(k => `/moe/${k}/`), '/moe/diary/new/', '/moe/diary/history/', '/moe/notes/new/', ...['future_','plan_','dump_','order_','draw_','thoughts','support_','timeout_','ifthen_','decision_','voice','letter','grief_','bodymap','values','wave','evening_','tasks'].map(k => `/moe/saved/${k}/`), ...['plan_','support_'].map(k => `/moe/saved/${k}/edit/`)];
const MINE_TITLES = { diary: 'Дневник', history: 'История', saved: 'Сохранённое', notes: 'Заметки', data: 'Управление данными' };
const MINE_PRACTICES = esc(JSON.stringify(Object.fromEntries(Object.values(byId).map(p => [p.id, [p.slug, p.title]]))));
const MINE_NOSCRIPT = 'Здесь хранится то, что ты сохраняешь во «Вдохе»: дневник настроения, результаты тестов, письма, планы и заметки. Записи лежат только в этом браузере на этом устройстве, поэтому открыть их может только скрипт страницы. Включи JavaScript, чтобы их увидеть.';
fs.rmSync(path.join(OUT, 'moe'), { recursive: true, force: true });
for (const route of mineRoutes) {
  const html = fill({
    themeHash, themeScript, ver: VER, url: SITE + route, img: `${SITE}/img/og.png`, title: 'Моё', brand: BRAND_TAIL, desc: 'Сохранено на этом устройстве',
    jsonld: '', chrome: sharedChrome, mainClass: 'wrap mine-page', cover: '', stage: '', cardAttrs: '', card: '', overlays,
    scripts: `<script src="/js/mine-page.js?v=${VER}" defer></script>`
  }).replace(/\n\s*<script type="application\/ld\+json"><\/script>/, '')
    .replace('<meta name="viewport"', '<meta name="robots" content="noindex,follow">\n  <meta name="viewport"')
    .replace(/<main class="wrap mine-page">[\s\S]*?<\/main>/, `<main class="wrap mine-page" id="minePage" data-practices="${MINE_PRACTICES}"><h1 class="sh-h">${esc(MINE_TITLES[route.split('/')[2]] || 'Моё')}</h1><p class="sh-lead">${esc(MINE_NOSCRIPT)}</p></main>`);
  write(route.slice(1, -1), html);
}

for (const p of PRACTICES) {
  const url = `${SITE}/praktiki/${p.slug}/`;
  urls.push(url);
  touch(url, [p, seoTitle(p), seoDesc(p)]);
  const body = p.seoList ? `<h2 class="mini-h">${esc(p.seoList.h)}</h2>
      <ul class="howto">${p.seoList.items.map(([n, t]) => `<li><b>${esc(n)}.</b> ${esc(t)}</li>`).join('')}</ul>` : '';
  write(`praktiki/${p.slug}`, page({
    url, title: seoTitle(p), desc: seoDesc(p), img: `${SITE}/img/${p.ogImage || `og/${p.slug}.png`}`, kind: KIND[p.kind] || 'Практика',
    glyph: GLYPH[p.id], vb: '0 0 56 56', body, cta: p.startLabel || 'Начать практику', ctaHref: `/praktiki/${p.slug}/`, practice: p, stage: ['light-page', 'store-page', 'flow-page'].includes(PAGE_SCRIPT[p.type]) ? lightStage : '',
    trail: [[LISTS.praktiki.title, LIST_URL('praktiki')], [p.title, url]],
    jsonld: { '@context': 'https://schema.org', '@type': 'HowTo', name: p.title, description: p.desc, inLanguage: 'ru', totalTime: p.durationSeconds ? `PT${p.durationSeconds}S` : `PT${p.min}M`, step: p.how.map(t => ({ '@type': 'HowToStep', text: t })) }
  }));
}
for (const k of TEST_ORDER) {
  const T = TESTS[k], url = `${SITE}/testy/${T.slug}/`;
  urls.push(url);
  const about = TESTS_ABOUT[k], art = articleBySlug[T.article];
  touch(url, [T, about]);
  const body = `<h1 class="sh-h">${esc(T.title)}</h1>
      <p class="sh-lead">${esc(T.blurb)}</p>
      <div class="p-facts"><span class="tag">${esc(T.meta)}</span></div>
      <p class="sh-lead">${esc(T.source)} Тест не ставит диагноз и не заменяет специалиста. Ответы считаются прямо в браузере и никуда не отправляются.</p>`;
  const after = `<div class="art-body"><h2 class="art-h">Как понимать результат</h2><p>${esc(about.read)}</p><h2 class="art-h">Что делать дальше</h2><p>${esc(about.next)}${art ? ` Подробнее: <a href="/stati/${art.slug}/">${esc(art.title)}</a>.` : ''}</p></div>`;
  write(`testy/${T.slug}`, page({
    url, title: T.seoTitle || T.title, desc: T.seoDesc || T.blurb, img: `${SITE}/img/og/${T.slug}.png`, kind: 'Проверить себя',
    glyph: TEST_GLYPH[k], vb: '0 0 76 76', body, after, cta: 'Пройти тест', ctaHref: `/testy/${T.slug}/`, launch: true, back: '/testy/',
    listScript: 'test-page', cardAttrs: ` data-test-page="${esc(k)}" data-run="${esc(JSON.stringify(testRecs(T)))}"`, stage: testStage,
    trail: [[LISTS.testy.title, LIST_URL('testy')], [T.title, url]],
    jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: T.title, description: T.blurb, inLanguage: 'ru' }
  }));
}
for (const a of ARTICLES) {
  const url = `${SITE}/stati/${a.slug}/`;
  urls.push(url);
  const { order, practices, ...core } = a;
  touch(url, [core, ARTICLE_HELP]);
  const modified = lastmod[url].date;
  const tryPractices = (a.practices || []).map(s => practiceBySlug[s]).filter(Boolean);
  const tryTests = TEST_ORDER.filter(k => TESTS[k].article === a.slug);
  const others = ARTICLES.filter(x => x !== a);
  const body = `<h1 class="sh-h">${esc(a.title)}</h1><p class="sh-lead">${esc(a.lead)}</p><div class="art-body">${a.body.map(([k, v]) => k === 'h' ? `<h2 class="art-h">${esc(v)}</h2>` : k === 'ul' ? `<ul class="art-ul">${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : k === 'note' ? `<p class="art-note">${esc(v)}</p>` : `<p>${esc(v)}</p>`).join('')}${ARTICLE_HELP}${a.sources && a.sources.length ? `<h2 class="art-h">Источники</h2><ul class="art-ul">${a.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul>` : ''}</div><div class="p-facts art-meta"><span class="tag">Автор — <a href="/o-proekte/#avtor">${esc(AUTHOR.name)}</a> · Опубликовано ${ruDate(a.published)}${modified > a.published ? ` · Обновлено ${ruDate(modified)}` : ''}</span></div>${tryPractices.length ? `<h2 class="mini-h">Попробовать сейчас</h2>${pcards(tryPractices)}` : ''}${tryTests.length ? `<h2 class="mini-h">Проверить себя</h2><ul class="howto">${tryTests.map(k => `<li><a href="/testy/${TESTS[k].slug}/">${esc(TESTS[k].title)}</a></li>`).join('')}</ul>` : ''}${others.length ? `<h2 class="mini-h">Ещё почитать</h2><ul class="howto">${others.map(o => `<li><a href="/stati/${o.slug}/">${esc(o.title)}</a></li>`).join('')}</ul>` : ''}`;
  write(`stati/${a.slug}`, page({
    url, title: a.seoTitle || a.title, desc: a.seoDesc || a.lead, img: `${SITE}/img/og/${a.slug}.png`, kind: `${a.min} мин чтения`,
    glyph: a.glyph, vb: '0 0 56 56', body, cta: 'Все практики и тесты', ctaHref: '/',
    trail: [[LISTS.stati.title, LIST_URL('stati')], [a.title, url]],
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.lead, inLanguage: 'ru', image: `${SITE}/img/og/${a.slug}.png`, datePublished: a.published, dateModified: modified, mainEntityOfPage: url, author: { '@type': 'Person', name: AUTHOR.name, url: SITE + '/o-proekte/' }, publisher: { '@type': 'Organization', name: 'Вдох с котом', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png' } } }
  }));
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${lastmod[u].date}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.keys(lastmod).sort().map(u => [u, lastmod[u]])), null, 1) + '\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const routes = [...mineRoutes.map(route => SITE + route), ...urls.slice(1), SITE + '/esli-nakrylo/'].map(u => new URL(u).pathname);
const manifestPath = path.join(OUT, 'manifest.json');
fs.writeFileSync(manifestPath, fs.readFileSync(manifestPath, 'utf8').replace(/(icon-\d+\.png)(\?v=\d+)?/g, `$1?v=${VER}`));
fs.writeFileSync(idx, fs.readFileSync(idx, 'utf8').replace(/(css\/style\.css|icon-192\.png|apple-touch-icon\.png|js\/(?:audio|exercises|exercise-engine|data|start-screen|app)\.js)(\?v=\d+)?"/g, `$1?v=${VER}"`).replace(/https:\/\/[^"/]+(?=\/(img\/og\.png|"))/g, m => m.includes('fonts') ? m : SITE).replace(/https:\/\/YOUR-DOMAIN/g, SITE));

{
  let html = fs.readFileSync(idx, 'utf8');
  const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
    .map(m => `'sha256-${crypto.createHash('sha256').update(m[1], 'utf8').digest('base64')}'`);
  const csp = `<meta http-equiv="Content-Security-Policy" content="script-src 'self' ${hashes.join(' ')}; object-src 'none'; base-uri 'none'">`;
  html = /<meta http-equiv="Content-Security-Policy"[^>]*>/.test(html)
    ? html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, csp)
    : html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n  ${csp}`);
  fs.writeFileSync(idx, html);
}
{
  const skipped = fs.readFileSync(path.join(ROOT, 'tools/deploy.filter'), 'utf8').split('\n').map(r => r.trim()).filter(r => r.startsWith('- /')).map(r => r.slice(2));
  const walk = dir => fs.readdirSync(path.join(OUT, dir), { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(`${dir}/${d.name}`) : [`${dir}/${d.name}`]).sort();
  const assets = ['/manifest.json', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/css/style.css', ...walk('js'), ...walk('fonts'), ...walk('img').filter(f => !/^img\/og(?:\/|\.png$)/.test(f)), ...walk('audio')]
    .map(f => f.startsWith('/') ? f : `/${f}`).filter(f => !skipped.includes(f));
  const file = p => p.endsWith('/') ? `${p.slice(1)}index.html` : p.slice(1);
  const entries = ['/', ...assets, ...routes].map(p => { const buf = fs.readFileSync(path.join(OUT, file(p))); return [p, [crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16), buf.length]]; });
  const workerPath = path.join(OUT, 'sw.js');
  fs.writeFileSync(workerPath, fs.readFileSync(workerPath, 'utf8').replace(/const FILES = \{[^;]*\};/, `const FILES = ${JSON.stringify(Object.fromEntries(entries))};`));
}
console.log(`Версия ${VER}. Готово: ${PRACTICES.length} практик, ${TEST_ORDER.length} теста, статей: ${ARTICLES.length}, домен ${SITE}`);








