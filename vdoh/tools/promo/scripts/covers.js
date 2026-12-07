const fs = require('fs'), path = require('path');
const B = require('./brand');
const OUT = path.join(__dirname, '..', 'out', 'accounts');
fs.mkdirSync(OUT, { recursive: true });
const catSit = B.CAT('1.svg'), catStretch = B.IMG('focus/cat-stretch.svg'), catSleep = B.IMG('focus/cat-sleep.svg'), catDone = B.IMG('warmup/cat-done.svg');

function art(d, t, img = catSit, ring = true) {
  return `<div style="position:relative;width:${d}px;height:${d}px;flex:none">
    ${ring ? `<div style="position:absolute;inset:${-d * 0.07}px;border-radius:50%;border:${Math.max(2, d * 0.006)}px dashed ${t.ink};opacity:.45"></div>` : ''}
    <div style="position:absolute;inset:0;border-radius:50%;background:${t.ultra};overflow:hidden"><img src="${img}" style="position:absolute;left:50%;bottom:${-d * 0.02}px;width:${d * 0.92}px;transform:translateX(-50%)"></div></div>`;
}

function banner(W, H, cw, themeName, { tag = true, d } = {}) {
  const t = B.THEMES[themeName], u = H / 530, D = d || Math.min(H * 0.74, cw * 0.36);
  return `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:50%;top:0;height:${H}px;width:${cw}px;margin-left:${-cw / 2}px;display:flex;align-items:center;justify-content:space-between">
    <div>
      <div>${B.LOGO(t, 62 * u)}</div>
      <div style="margin-top:${30 * u}px;font-family:Lora;font-weight:500;font-size:${112 * u}px;line-height:1;letter-spacing:-.025em;color:${t.ink}">Сделай вдох.</div>
      <div style="margin-top:${10 * u}px;font-family:Caveat;font-weight:500;font-size:${54 * u}px;color:${t.ultra}">здесь можно не торопиться</div>
      ${tag ? `<div style="margin-top:${22 * u}px;font-family:Onest;font-size:${26 * u}px;line-height:1.35;color:${t.soft}">Практики саморегуляции и тесты состояния.<br>Бесплатно, без регистрации.</div>` : ''}
    </div>
    ${art(D, t)}
  </div>`;
}

function board(title, sub, themeName, img) {
  const t = B.THEMES[themeName], fs = Math.round(Math.min(84, 800 / Math.max(...title.split(' ').map(w => w.length))));
  return `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:0;right:0;top:50%;height:660px;margin-top:-330px;display:flex;align-items:center;justify-content:center;gap:50px;padding:0 60px">
    ${art(360, t, img, true)}
    <div style="max-width:470px"><div style="font-family:Lora;font-weight:500;font-size:${fs}px;line-height:1.02;letter-spacing:-.02em;color:${t.ink}">${title}</div>
    <div style="margin-top:16px;font-family:Caveat;font-weight:500;font-size:46px;color:${t.ultra};line-height:1.1">${sub}</div></div>
  </div>`;
}

(async () => {
  const jobs = [
    ['avatar-vdoh-1000.png', 1000, 1000, `<div style="position:absolute;inset:0;background:#2B44D6"></div><img src="${catDone}" style="position:absolute;left:0;top:0;width:1000px;height:1000px">`],
    ['vk-cover-1590x530.png', 1590, 530, banner(1590, 530, 1180, 'paper')],
    ['pinterest-cover-1600x900.png', 1600, 900, banner(1600, 900, 1320, 'paper', { d: 560 })],
    ['dzen-cover-1920x1080.png', 1920, 1080, banner(1920, 1080, 1560, 'paper', { d: 640 })],
    ['rutube-cover-2204x864.png', 2204, 864, banner(2204, 864, 1500, 'paper', { d: 560 })],
    ['board-dyhanie-1000.png', 1000, 1000, board('Дыхание', 'один образ — один ритм', 'paper', catSit)],
    ['board-telo-1000.png', 1000, 1000, board('Тело и движение', 'потянуться и размяться', 'blue', catStretch)],
    ['board-son-1000.png', 1000, 1000, board('Перед сном', 'мягко замедлиться', 'night', catSleep)],
    ['board-emocii-1000.png', 1000, 1000, board('Сильные эмоции', 'когда накрыло', 'paper', catSit)],
    ['board-samonablyudenie-1000.png', 1000, 1000, board('Самонаблюдение', 'заметить, как ты', 'night', catDone)],
    ['board-testy-1000.png', 1000, 1000, board('Тесты и чекапы', 'понять, что с тобой', 'blue', catSit)],
  ];
  for (const [name, W, H, html] of jobs) { await B.shot(html, W, H, path.join(OUT, name)); console.log('OK', name); }
  await B.closeBrowser();
})().catch(e => { console.error(e); process.exit(1); });
