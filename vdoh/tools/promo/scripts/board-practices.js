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
  ['p-wheel', 'Колесо эмоций', 'От общего «плохо» к точному слову: выбираешь сектор, и чувство получает имя.'],
  ['p-body', 'Карта тела', 'Коснись места, где что&#8209;то ощущается, и выбери слово: сжато, тяжело, горячо.'],
  ['p-compass', 'Компас ценностей', 'Пять областей жизни. Компас рисуется по мере ответов и показывает, куда направить внимание.'],
  ['p-scen', 'Три сценария', 'Худший, лучший и самый вероятный исход на одной схеме: тревога становится планом.'],
];
const PW = 250, CW = 600, ROWY = [440, 1100];
const cells = ITEMS.map(([img, name, txt], i) => {
  const cx = 80 + (i % 2) * (CW + 70), cy = ROWY[Math.floor(i / 2)];
  return `<div style="position:absolute;left:${cx - 31}px;top:${cy + 100}px;width:340px;height:340px;border-radius:50%;background:${t.ultraSoft}"></div>
  ${phone(f(img), PW, cx, cy, { rot: i % 2 ? 1.5 : -1.5 })}
  <div style="position:absolute;left:${cx + 320}px;top:${cy + 160}px;width:280px">
    <div style="font-family:Lora;font-weight:500;font-size:36px;line-height:1.1;letter-spacing:-.02em;color:${t.ink}">${name}</div>
    <div style="margin-top:16px;font-family:Onest;font-size:24px;line-height:1.45;text-wrap:pretty;color:${t.soft}">${txt}</div>
  </div>`;
}).join('');
const H = 1720;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${t.ultra}">03 · Практики</div>
  <div style="position:absolute;left:80px;top:162px;width:700px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;color:${t.ink}">У каждой практики<br>свой интерфейс</div>
  <div style="position:absolute;left:860px;top:176px;width:480px;font-family:Onest;font-size:28px;line-height:1.5;text-wrap:pretty;color:${t.soft}">Не одна анкета на все случаи: колесо, силуэт, компас и схема, каждое под свою задачу.</div>
  ${cells}`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '03-practices.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
