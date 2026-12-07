const fs = require('fs'), path = require('path');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), ST = path.join(ROOT, 'work', 'st'), OUT = path.join(ROOT, 'out', 'behance');
fs.mkdirSync(OUT, { recursive: true });
const t = B.THEMES.paper;
const f = n => 'file://' + path.join(ST, n + '.png');
function phone(src, w, x, y, { rot = 0, z = 1 } = {}) {
  const bezel = Math.round(w * 0.025), R = Math.round(w * 0.115);
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bezel}px;border:3px solid #1B1B1B;border-radius:${R + bezel}px;background:#FFFDF9;box-shadow:0 40px 60px -36px rgba(20,20,20,.5);transform:rotate(${rot}deg);z-index:${z}"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`;
}
const ITEMS = [
  ['z-start2', 'Два режима', 'Короткая на 25 упражнений или длинная на 41.'],
  ['z-ex1', 'Видно движение', 'Упражнение показано рисунком, а ниже описано словами.'],
  ['z-ex2', 'Без спешки', 'Можно поставить паузу или перейти к другому упражнению.'],
  ['z-ex4', 'Крупный план', 'Для кистей и предплечий кадр приближается.'],
];
const PW = 250, STEP = 320, Y = 410, ROT = [-1.5, 1.5, -1.5, 1.5], DY = [0, 40, 0, 40];
const cols = ITEMS.map(([img, name, txt], i) => {
  const x = 80 + i * STEP;
  return phone(f(img), PW, x, Y + DY[i], { rot: ROT[i] }) + `<div style="position:absolute;left:${x}px;top:1040px;width:${PW + 28}px"><div style="font-family:Lora;font-weight:500;font-size:32px;line-height:1.1;letter-spacing:-.02em;color:${t.ink}">${name}</div><div style="margin-top:12px;font-family:Onest;font-size:23px;line-height:1.45;text-wrap:pretty;color:${t.soft}">${txt}</div></div>`;
}).join('');
const H = 1330;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:0;top:530px;width:1400px;height:360px;background:${t.ultraSoft}"></div>
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.ultra}">05 · Зарядка</div>
  <div style="position:absolute;left:80px;top:162px;width:760px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${t.ink}">Зарядка с котом:<br>10 или 18 минут</div>
  <div style="position:absolute;left:880px;top:176px;width:440px;font-family:Onest;font-size:28px;line-height:1.5;text-wrap:pretty;color:${t.soft}">Бодрая зарядка для всего тела. Каждое упражнение показано рисунком и отсчитывается таймером.</div>
  ${cols}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '05-warmup.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
