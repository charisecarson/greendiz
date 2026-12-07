const fs = require('fs'), path = require('path');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), ST = path.join(ROOT, 'work', 'st'), OUT = path.join(ROOT, 'out', 'behance');
fs.mkdirSync(OUT, { recursive: true });
const t = B.THEMES.paper;
const f = n => 'file://' + path.join(ST, n + '.png');
function phone(src, w, x, y, { rot = 0, z = 1, dark = false } = {}) {
  const bezel = Math.round(w * 0.025), R = Math.round(w * 0.115);
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bezel}px;border:3px solid ${dark ? '#F1EEE8' : '#1B1B1B'};border-radius:${R + bezel}px;background:${dark ? '#2A2723' : '#FFFDF9'};box-shadow:0 40px 60px -36px rgba(20,20,20,.5);transform:rotate(${rot}deg);z-index:${z}"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`;
}
const SRC = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'src', 'app', 'breath', 'settings.js'), 'utf8');
const ICON = {};
for (const m of SRC.matchAll(/^\s+(\w+): \['([^']+)', '(<.*)'\],?\s*$/gm)) ICON[m[1]] = [m[2], m[3]];
const VIZ = ['circle', 'dandelion', 'spiral', 'bubble', 'rings', 'water', 'rosette', 'particles', 'wave', 'lungs'];
const SND = ['birds', 'relax', 'rain', 'forest'];
const RH = [['Успокоиться', 'снижает напряжение', '4–6', '2:00'], ['Расслабиться', 'расслабляет', '5–5', '5:00'], ['Уснуть', 'помогает уснуть', '4–7–8', '1:16'], ['Сфокусироваться', 'возвращает фокус', '4–4–4–4', '2:56'], ['Поднять настроение', 'поднимает настроение', '3+1–6', '5:00'], ['Взбодриться', 'бодрит', '3–3', '2:00']];
const lab = (txt, x, y) => `<div style="position:absolute;left:${x}px;top:${y}px;font-family:Onest;font-weight:500;font-size:20px;letter-spacing:.12em;text-transform:uppercase;color:${t.soft}">${txt}</div>`;
const kick = (txt, x, y) => `<div style="position:absolute;left:${x}px;top:${y}px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.ultra}">${txt}</div>`;
const card = (x, y, w, h, inner, pad = 0, extra = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:${typeof pad === 'string' ? pad : pad + 'px'};border:1px solid ${t.line};border-radius:20px;background:${t.card};${extra}">${inner}</div>`;
const icon = k => `<svg viewBox="0 0 24 24" style="width:40px;height:40px;fill:none;stroke:${t.ink};stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round">${ICON[k][1]}</svg>`;
const tile = (k, x, y, w, h) => card(x, y, w, h, `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;height:100%">${icon(k)}<div style="font-family:Onest;font-size:19px;line-height:1.2;color:${t.soft}">${ICON[k][0]}</div></div>`);
const LX = 80, LW = 560, RX = 680, RW = 640, Y1 = 1340, Y2 = 1666;
const rh = RH.map(([n, d, c, tm], i) => card(LX + (i % 2) * 285, Y1 + Math.floor(i / 2) * 82, 275, 72, `<div style="font-family:Onest;font-weight:500;font-size:22px;line-height:1.2;color:${t.ink}">${n}</div><div style="margin-top:2px;font-family:Onest;font-size:19px;line-height:1.2;color:${t.soft}">${c}</div>`, '12px 20px')).join('');
const VW = (RW - 40) / 5;
const viz = VIZ.map((k, i) => tile(k, RX + (i % 5) * (VW + 10), Y1 + Math.floor(i / 5) * 123, VW, 113)).join('');
const SW = (LW - 40) / 5;
const snd = SND.concat(['breath']).map((k, i) => tile(k, LX + i * (SW + 10), Y2, SW, 104)).join('');
const vibro = card(RX, Y2, RW, 104, `<div style="display:flex;align-items:center;gap:22px;height:100%"><div style="flex:none;width:58px;height:34px;border-radius:17px;background:${t.ink};position:relative"><div style="position:absolute;right:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#fff"></div></div><div><div style="font-family:Onest;font-size:22px;line-height:1.25;color:${t.ink}">Вибрация при смене фаз</div><div style="font-family:Onest;font-size:19px;line-height:1.3;color:${t.soft}">Можно закрыть глаза</div></div></div>`, '0 28px');
const H = 1860;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:570px;top:450px;width:860px;height:860px;border-radius:50%;background:${t.ultraSoft}"></div>
  ${kick('01 · Дыхание', 80, 330)}
  <div style="position:absolute;left:80px;top:372px;width:600px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${t.ink}">Открываешь —<br>и уже дышится<br>свободнее.</div>
  <div style="position:absolute;left:80px;top:648px;width:400px;font-size:28px;font-family:Onest;line-height:1.5;text-wrap:pretty;color:${t.soft}">Кот дышит рядом и показывает, где вдох, а где выдох: остаётся только повторять. Выбери ритм, образ и звук под настроение. Образ и звук будут ждать тебя в следующий раз.</div>
  ${phone(f('b-cat'), 350, 960, 60, { rot: 2, z: 1 })}${phone(f('b-dand-d'), 350, 700, 430, { rot: -2, z: 2, dark: true })}
  <div style="position:absolute;left:80px;top:1220px;font-family:Lora;font-weight:500;font-size:40px;letter-spacing:-.02em;color:${t.ink}">Настрой под себя</div>
  ${lab('Ритм', LX, Y1 - 40)}${rh}
  ${lab('Образ', RX, Y1 - 40)}${viz}
  ${lab('Звук', LX, Y2 - 40)}${snd}
  ${lab('Вибрация', RX, Y2 - 40)}${vibro}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '01-breath.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK', Object.keys(ICON).length); })();
