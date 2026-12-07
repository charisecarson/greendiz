const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const SITE = '/home/user/greendiz/vdoh/site';
const F = n => 'file://' + path.join(SITE, 'fonts', n);
const IMG = n => 'file://' + path.join(SITE, 'img', n);
const CAT = n => 'file:///home/user/vdoh/cat/' + n;
const FONTS = `
@font-face{font-family:Onest;font-weight:400;src:url(${F('onest-cyrillic-400-normal.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Onest;font-weight:400;src:url(${F('onest-latin-400-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:Onest;font-weight:500;src:url(${F('onest-cyrillic-500-normal.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Onest;font-weight:500;src:url(${F('onest-latin-500-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:Lora;font-weight:500;src:url(${F('lora-cyrillic-500-normal.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Lora;font-weight:500;src:url(${F('lora-latin-500-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:Lora;font-weight:400;font-style:italic;src:url(${F('lora-cyrillic-400-italic.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Lora;font-weight:400;font-style:italic;src:url(${F('lora-latin-400-italic.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:Caveat;font-weight:500;src:url(${F('caveat-cyrillic-500-normal.woff2')});unicode-range:U+0400-04FF}
@font-face{font-family:Caveat;font-weight:500;src:url(${F('caveat-latin-500-normal.woff2')});unicode-range:U+0000-00FF}`;

const THEMES = {
  paper: { bg: '#F4EFE6', bg2: '#EAE3D5', card: '#FFFDF9', ink: '#1B1B1B', soft: '#5E5950', ultra: '#2B44D6', ultraSoft: '#DDE2FA', line: 'rgba(27,27,27,.13)' },
  night: { bg: '#161614', bg2: '#211F1C', card: '#1E1D1A', ink: '#F1EEE8', soft: '#A7A196', ultra: '#8C9BFF', ultraSoft: '#262B4A', line: 'rgba(241,238,232,.16)' },
  blue: { bg: '#2B44D6', bg2: '#2237B8', card: '#FFFDF9', ink: '#FFFFFF', soft: 'rgba(255,255,255,.78)', ultra: '#FFFFFF', ultraSoft: '#4A60E0', line: 'rgba(255,255,255,.3)' },
};

const LOGO = (t, h = 44) => `<svg viewBox="0 0 90 32" style="height:${h}px;width:auto;display:block" aria-hidden="true"><g fill="none" stroke="${t.ink}" stroke-width="1.6"><circle cx="16" cy="18" r="11" stroke-dasharray="2 3.76"/><path d="M6.67 12.17L7.9 5.6L11.53 7.95M25.33 12.17L24.1 5.6L20.47 7.95" stroke-width="1.8" stroke-linejoin="round"/></g><circle cx="16" cy="18" r="5.8" fill="${t.ultra}"/><text x="38" y="18.5" font-family="Lora" font-weight="500" font-size="15" fill="${t.ink}">Вдох</text><text x="38" y="29.6" font-family="Lora" font-weight="500" font-size="9.6" fill="${t.ultra}">с котом</text></svg>`;

function geo(SW, bezel, ar = 1280 / 624) {
  bezel = bezel ?? Math.round(SW * 0.025);
  const appH = Math.round(SW * ar), st = Math.round(SW * 0.085), SH = appH + st;
  return { SW, SH, appH, st, bezel, OW: SW + 2 * bezel, OH: SH + 2 * bezel, R: Math.round(SW * 0.105) };
}

function phoneHTML(g, x, y, t, screenFill, inner = '') {
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${g.OW}px;height:${g.OH}px;box-sizing:border-box;border:3px solid ${t.ink};border-radius:${g.R + g.bezel}px;background:${t === THEMES.night ? '#2A2723' : '#FFFDF9'};box-shadow:0 40px 70px -40px rgba(20,20,20,.45)"><div style="position:absolute;left:${g.bezel - 3}px;top:${g.bezel - 3}px;width:${g.SW}px;height:${g.SH}px;border-radius:${g.R}px;background:${screenFill};overflow:hidden">${inner}</div></div>`;
}

function statusHTML(g, color) {
  const f = g.st * 0.4;
  return `<div style="position:absolute;left:0;top:0;width:${g.SW}px;height:${g.st}px;color:${color};font-family:Onest;font-weight:500;font-size:${f}px">
  <span style="position:absolute;left:${g.SW * 0.085}px;top:${g.st * 0.5 - f * 0.65}px;line-height:${f * 1.3}px">9:41</span>
  <span style="position:absolute;left:50%;top:${g.st * 0.17}px;width:${g.SW * 0.27}px;height:${g.st * 0.58}px;margin-left:${-g.SW * 0.135}px;border-radius:${g.st}px;background:#111"></span>
  <span style="position:absolute;right:${g.SW * 0.085}px;top:${g.st * 0.5 - f * 0.3}px;width:${f * 1.7}px;height:${f * 0.8}px;border:${f * 0.09}px solid ${color};border-radius:${f * 0.24}px;box-sizing:border-box;padding:${f * 0.09}px"><i style="display:block;width:72%;height:100%;border-radius:${f * 0.1}px;background:${color}"></i></span></div>`;
}

let _b;
async function browser() { return _b || (_b = await chromium.launch()); }
async function closeBrowser() { if (_b) { await _b.close(); _b = null; } }
async function shot(html, W, H, out, { transparent = false, scale = 1 } = {}) {
  const b = await browser();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
  const tmp = path.join(__dirname, '..', 'work', '_page-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.html');
  fs.writeFileSync(tmp, `<!doctype html><meta charset=utf-8><style>${FONTS}*{margin:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${transparent ? 'transparent' : '#fff'}}body{position:relative;font-family:Onest}</style>${html}`);
  await p.goto('file://' + tmp);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
  await p.screenshot({ path: out, omitBackground: transparent });
  await p.close(); fs.unlinkSync(tmp);
}
module.exports = { FONTS, THEMES, LOGO, geo, phoneHTML, statusHTML, shot, closeBrowser, IMG, CAT, SITE };
