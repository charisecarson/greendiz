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
const STEPS = [['Коснись поля', 'где ты сейчас'], ['Выбери слова', 'сколько подойдёт'], ['Получи практики', 'под твоё состояние']];
const steps = STEPS.map(([a, b], i) => `<div style="position:absolute;left:80px;top:${700 + i * 132}px;width:340px;display:flex;gap:24px;align-items:baseline"><div style="font-family:Lora;font-weight:500;font-size:40px;line-height:1;color:${t.ink}">${i + 1}</div><div><div style="font-family:Onest;font-weight:500;font-size:28px;line-height:1.2;color:${t.ink}">${a}</div><div style="margin-top:6px;font-family:Onest;font-size:24px;line-height:1.3;color:${t.soft}">${b}</div></div></div>`).join('');
const H = 1200;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:560px;top:360px;width:800px;height:800px;border-radius:50%;background:${t.ultraSoft}"></div>
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.ultra}">02 · Как ты сейчас?</div>
  <div style="position:absolute;left:80px;top:162px;width:600px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${t.ink}">Одно касание<br>вместо анкеты</div>
  <div style="position:absolute;left:80px;top:366px;width:400px;font-family:Onest;font-size:28px;line-height:1.5;text-wrap:pretty;color:${t.soft}">Отметь, где ты сейчас, и приложение подскажет, с чего начать.</div>
  ${steps}
  ${phone(f('m-field'), 290, 440, 470, { rot: -1.5, z: 1 })}${phone(f('m-words'), 290, 740, 300, { rot: 0, z: 2 })}${phone(f('m-res1'), 290, 1040, 130, { rot: 1.5, z: 3 })}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '02-mood.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
