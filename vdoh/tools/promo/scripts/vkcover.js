const path = require('path'); const B = require('./brand'); const t = B.THEMES.paper;
const OUT = path.join(__dirname, '..', 'out', 'accounts', 'vk'); const ST = p => 'file://' + path.join(__dirname, '..', 'work', 'st', p);
const ph = (src, w, x, y, rot) => { const bz = Math.round(w * .025), R = Math.round(w * .115); return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bz}px;border:3px solid #1B1B1B;border-radius:${R + bz}px;background:#FFFDF9;box-shadow:0 30px 50px -34px rgba(20,20,20,.5);transform:rotate(${rot}deg)"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`; };
const html = (dark) => {
  const col = dark ? '#fff' : '#1B1B1B', acc = dark ? '#C7D0FF' : '#2B44D6', soft = dark ? 'rgba(255,255,255,.85)' : '#5E5950';
  const logo = dark ? B.LOGO({ ...t, ink: '#fff', ultra: '#C7D0FF' }, 54) : B.LOGO(t, 54);
  return `<div style="position:absolute;inset:0;background:${dark ? '#2B44D6' : '#F4EFE6'}"></div>
  <div style="position:absolute;left:110px;top:150px;width:700px">
    <div>${logo}</div>
    <div style="margin-top:20px;font-family:Lora;font-weight:500;font-size:80px;line-height:1;letter-spacing:-.03em;color:${col};white-space:nowrap">Сделай вдох.</div>
    <div style="margin-top:-2px;font-family:Caveat;font-weight:500;font-size:42px;color:${acc};white-space:nowrap">здесь можно не торопиться</div></div>
  ${ph(ST('cat.png'), 320, 900, 185, -2)}${ph(ST('needs.png'), 320, 1255, 235, 2)}`;
};
(async () => { await B.shot(html(false), 1920, 768, path.join(OUT, 'vk-cover-beige-1920x768.png')); await B.shot(html(true), 1920, 768, path.join(OUT, 'vk-cover-blue-1920x768.png')); await B.closeBrowser(); })();
