const fs = require('fs'), path = require('path');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), ST = path.join(ROOT, 'work', 'st'), OUT = path.join(ROOT, 'out', 'behance');
fs.mkdirSync(OUT, { recursive: true });
const L = B.THEMES.paper, N = B.THEMES.night;
const f = n => 'file://' + path.join(ST, n + '.png');
function phone(src, w, x, y, { rot = 0, dark = false } = {}) {
  const bezel = Math.round(w * 0.025), R = Math.round(w * 0.115);
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bezel}px;border:3px solid ${dark ? '#F1EEE8' : '#1B1B1B'};border-radius:${R + bezel}px;background:${dark ? '#2A2723' : '#FFFDF9'};box-shadow:0 40px 60px -36px rgba(${dark ? '0,0,0,.8' : '20,20,20,.5'});transform:rotate(${rot}deg)"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`;
}
const ROLES = ['Фон', 'Карточка', 'Текст', 'Акцент', 'Подсветка'];
const KEYS = ['bg', 'card', 'ink', 'ultra', 'ultraSoft'];
const HEX = { l: { bg: '#F4EFE6', card: '#FFFDF9', ink: '#1B1B1B', ultra: '#2B44D6', ultraSoft: '#DDE2FA' }, d: { bg: '#161614', card: '#1E1D1A', ink: '#F1EEE8', ultra: '#8C9BFF', ultraSoft: '#262B4A' } };
const ON = { l: { bg: '#1B1B1B', card: '#1B1B1B', ink: '#F4EFE6', ultra: '#FFFFFF', ultraSoft: '#1B1B1B' }, d: { bg: '#F1EEE8', card: '#F1EEE8', ink: '#161614', ultra: '#13131A', ultraSoft: '#F1EEE8' } };
function palette(k, y, t) {
  return KEYS.map((key, i) => `<div style="position:absolute;left:80px;top:${y + i * 116}px;width:440px;height:96px;box-sizing:border-box;padding:0 28px;border-radius:20px;background:${HEX[k][key]};border:1px solid ${t.line};display:flex;align-items:center;justify-content:space-between;color:${ON[k][key]}"><div style="font-family:Onest;font-weight:500;font-size:26px">${ROLES[i]}</div><div style="font-family:Onest;font-size:22px;opacity:.75">${HEX[k][key]}</div></div>`).join('');
}
const tag = (txt, y, t) => `<div style="position:absolute;left:80px;top:${y}px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.soft}">${txt}</div>`;
const AY = 1190, PX1 = 600, PX2 = 988, PW = 300;
const spec = (x, w, big, label, t) => `<div style="position:absolute;left:${x}px;top:2030px;width:${w}px"><div style="height:80px;display:flex;align-items:flex-end;line-height:1">${big}</div><div style="margin-top:14px;font-family:Onest;font-size:22px;line-height:1.3;color:${N.soft}">${label}</div></div>`;
const H = 2250;
const html = `<div style="position:absolute;inset:0;background:${L.bg}"></div>
  <div style="position:absolute;left:0;top:${AY}px;width:1400px;height:${H - AY}px;background:${N.bg}"></div>
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${L.ultra}">04 · Визуальный язык</div>
  <div style="position:absolute;left:80px;top:162px;width:760px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${L.ink}">Бумага, графит<br>и один акцент</div>
  <div style="position:absolute;left:880px;top:176px;width:440px;font-family:Onest;font-size:28px;line-height:1.5;text-wrap:pretty;color:${L.soft}">Тёплый фон, линейная графика и ультрамарин только для действия. Ночью та же палитра, но на графите.</div>
  ${tag('Светлая тема', 440, L)}${palette('l', 500, L)}
  ${phone(f('v-start-l'), PW, PX1, 420, { rot: -1.5 })}${phone(f('v-mood-l'), PW, PX2, 445, { rot: 1.5 })}
  ${tag('Тёмная тема', AY + 100, N)}${palette('d', AY + 160, N)}
  ${phone(f('v-start-d'), PW, PX1, AY + 80, { rot: -1.5, dark: true })}${phone(f('v-mood-d'), PW, PX2, AY + 105, { rot: 1.5, dark: true })}
  ${spec(80, 360, `<div style="font-family:Lora;font-weight:500;font-size:64px;line-height:1.1;letter-spacing:-.02em;color:${N.ink}">Вдох</div>`, 'Lora: заголовки', N)}
  ${spec(520, 360, `<div style="font-family:Onest;font-weight:500;font-size:64px;line-height:1.1;color:${N.ink}">Аа Бб</div>`, 'Onest: интерфейс', N)}
  ${spec(960, 360, `<div style="font-family:Caveat;font-weight:500;font-size:56px;line-height:1.2;color:${N.ultra}">не торопиться</div>`, 'Caveat: рукописные акценты', N)}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '04-visual.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
