const path = require('path'), fs = require('fs'); const B = require('./brand');
const OUT = path.join(__dirname, '..', 'out', 'accounts'); const ST = p => 'file://' + path.join(__dirname, '..', 'work', 'st', p);
const t = B.THEMES.paper;
const CHIPS = ['Дыхание', 'Тело и движение', 'Сильные эмоции', 'Перед сном', 'Письмо и рисование', 'Тесты и чекапы'];
const ph = (src, w, x, y, rot, dark) => { const bz = Math.round(w * .025), R = Math.round(w * .115); return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bz}px;border:3px solid ${dark ? '#F1EEE8' : '#1B1B1B'};border-radius:${R + bz}px;background:${dark ? '#2A2723' : '#FFFDF9'};box-shadow:0 40px 60px -36px rgba(20,20,20,.5);transform:rotate(${rot}deg)"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`; };
const html = (dark) => {
  const W = 1600, H = 900, col = dark ? '#fff' : '#1B1B1B', acc = dark ? '#C7D0FF' : '#2B44D6', soft = dark ? 'rgba(255,255,255,.85)' : '#5E5950';
  const logo = dark ? B.LOGO({ ...t, ink: '#fff', ultra: '#C7D0FF' }, 70) : B.LOGO(t, 70);
  const chip = c => `<span style="display:inline-block;margin:0 10px 12px 0;padding:8px 17px;border-radius:40px;border:2px solid ${dark ? 'rgba(255,255,255,.4)' : 'rgba(27,27,27,.2)'};font-family:Onest;font-size:23px;color:${dark ? 'rgba(255,255,255,.8)' : '#6E695F'};white-space:nowrap">${c}</span>`;
  return `<div style="position:absolute;inset:0;background:${dark ? '#2B44D6' : '#F4EFE6'};overflow:hidden"></div>
  <div style="position:absolute;left:140px;top:0;width:700px;height:${H}px;display:flex;flex-direction:column;justify-content:center">
    <div>${logo}</div>
    <div style="margin-top:44px;font-family:Lora;font-weight:500;font-size:104px;line-height:1;letter-spacing:-.03em;color:${col};white-space:nowrap">Сделай вдох.</div>
    <div style="margin-top:-2px;font-family:Caveat;font-weight:500;font-size:52px;color:${acc};white-space:nowrap">здесь можно не торопиться</div>
    <div style="margin-top:34px;max-width:600px;font-family:Onest;font-size:29px;line-height:1.42;color:${soft};text-wrap:balance">Бесплатное приложение для саморегуляции и самонаблюдения: короткие практики и тесты состояния</div>
    <div style="margin-top:28px;width:760px">${CHIPS.map(chip).join('')}</div></div>
  ${ph(ST('cat.png'), 290, 880, 100, -2, false)}${ph(ST('needs.png'), 290, 1195, 160, 2, false)}`;
};
const wrap = (dark, W, H, sc) => `<div style="position:absolute;inset:0;background:${dark ? '#2B44D6' : '#F4EFE6'}"></div><div style="position:absolute;left:${(W - 1600 * sc) / 2}px;top:${(H - 900 * sc) / 2}px;width:1600px;height:900px;transform:scale(${sc});transform-origin:0 0">${html(dark)}</div>`;
(async () => {
  const jobs = [['pinterest', 'pinterest-cover', 1600, 900, 1], ['dzen', 'dzen-cover', 1920, 1080, 1.2], ['rutube', 'rutube-cover', 2204, 864, 0.96], ['vk', 'vk-cover', 1920, 768, 0.853]];
  for (const [pl, name, W, H, sc] of jobs) for (const dark of [false, true])
    await B.shot(wrap(dark, W, H, sc), W, H, path.join(OUT, pl, `${name}-${dark ? 'blue' : 'beige'}-${W}x${H}.png`));
  await B.closeBrowser();
})();
