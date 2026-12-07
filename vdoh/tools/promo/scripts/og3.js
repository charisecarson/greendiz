const path = require('path'); const B = require('./brand'); const t = B.THEMES.paper;
const ST = p => 'file://' + path.join(__dirname, '..', 'work', 'st', p);
const ph = (src, w, x, y, rot) => { const bz = Math.round(w * .025), R = Math.round(w * .115); return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bz}px;border:3px solid #1B1B1B;border-radius:${R + bz}px;background:#FFFDF9;box-shadow:0 30px 50px -34px rgba(20,20,20,.5);transform:rotate(${rot}deg)"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`; };
const html = `<div style="position:absolute;inset:0;background:#F4EFE6"></div>
<div style="position:absolute;left:72px;top:72px">${B.LOGO(t, 64)}</div>
<div style="position:absolute;left:72px;bottom:72px;width:620px">
  <div style="font-family:Caveat;font-weight:500;font-size:44px;line-height:1;color:#2B44D6">здесь можно не торопиться</div>
  <div style="margin-top:8px;font-family:Lora;font-weight:500;font-size:96px;line-height:1;letter-spacing:-.03em;color:#1B1B1B;white-space:nowrap">Сделай вдох.</div>
  <div style="margin-top:26px;max-width:540px;font-family:Onest;font-size:26px;line-height:1.4;color:#5E5950;text-wrap:balance">Бесплатное приложение для саморегуляции и самонаблюдения: короткие практики и тесты состояния</div></div>
${ph(ST('cat.png'), 250, 700, 70, -2)}${ph(ST('needs.png'), 250, 955, 120, 2)}`;
(async () => { await B.shot(html, 1200, 630, path.join(__dirname, '..', 'out', 'og-new.png')); await B.closeBrowser(); })();
