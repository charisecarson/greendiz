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
const cap = (x, name, txt) => `<div style="position:absolute;left:${x}px;top:1240px;width:320px"><div style="font-family:Lora;font-weight:500;font-size:32px;line-height:1.1;letter-spacing:-.02em;color:${t.ink}">${name}</div><div style="margin-top:12px;font-family:Onest;font-size:23px;line-height:1.45;text-wrap:pretty;color:${t.soft}">${txt}</div></div>`;
const H = 1520;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:446px;top:480px;width:508px;height:508px;border-radius:50%;background:${t.ultraSoft}"></div>
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.ultra}">06 · Тесты</div>
  <div style="position:absolute;left:80px;top:162px;width:760px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${t.ink}">Тест как<br>разговор</div>
  <div style="position:absolute;left:860px;top:130px;display:flex;gap:28px;align-items:flex-start;width:460px"><div style="font-family:Lora;font-weight:500;font-size:150px;line-height:1;letter-spacing:-.04em;color:${t.ink}">7</div><div style="padding-top:14px;font-family:Onest;font-size:26px;line-height:1.45;text-wrap:pretty;color:${t.soft}">тестов и чекапов: пять на последние недели и два на «прямо сейчас»</div></div>
  ${phone(f('t-start'), 280, 80, 560, { rot: -1.5 })}${phone(f('t-chat'), 360, 506, 400, { z: 2 })}${phone(f('t-res1'), 280, 1012, 560, { rot: 1.5 })}
  ${cap(80, 'Короткий тест', 'Около двух минут. Ответы остаются на устройстве.')}${cap(506, 'Вопросы в чате', 'Кот задаёт по одному вопросу, ответ выбираешь касанием.')}${cap(1012, 'Итог и практики', 'Число, уровень и короткие практики на этот случай.')}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '06-tests.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
