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
const cap = (x, w, name, txt) => `<div style="position:absolute;left:${x}px;top:1130px;width:${w}px"><div style="font-family:Lora;font-weight:500;font-size:32px;line-height:1.1;letter-spacing:-.02em;color:${t.ink}">${name}</div><div style="margin-top:12px;font-family:Onest;font-size:23px;line-height:1.45;text-wrap:balance;color:${t.soft}">${txt}</div></div>`;
const SW = 230, SX = [504, 784, 1064], SY = 570;
const H = 1350;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:600px;top:490px;width:620px;height:620px;border-radius:50%;background:${t.ultraSoft}"></div>
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.ultra}">07 · Моё</div>
  <div style="position:absolute;left:80px;top:162px;width:1240px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${t.ink}">Записи остаются у тебя</div>
  <div style="position:absolute;left:504px;top:340px;width:720px;font-family:Onest;font-size:28px;line-height:1.5;text-wrap:pretty;color:${t.soft}">Дневник настроения, история тестов и заметки хранятся только на этом устройстве. Данные можно перенести файлом или удалить.</div>
  ${phone(f('mo-hub'), 330, 80, 330, { z: 2 })}
  ${phone(f('mo-diary'), SW, SX[0], SY, { rot: -1.5 })}${phone(f('mo-stats'), SW, SX[1], SY + 24, { rot: 1.5 })}${phone(f('mo-history'), SW, SX[2], SY, { rot: -1.5 })}
  ${cap(80, 330, 'Всё в одном месте', 'Дневник, история, сохранённое и заметки.')}
  ${cap(SX[0], 240, 'Дневник', 'Отметь состояние или напиши пару строк.')}
  ${cap(SX[1], 240, 'Статистика', 'Настроение, силы и сон за неделю или месяц.')}
  ${cap(SX[2], 240, 'История', 'Результаты тестов и сравнение между собой.')}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '07-mine.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
