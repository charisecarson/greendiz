const path = require('path'), fs = require('fs'); const B = require('./brand');
const OUT = path.join(__dirname, '..', 'out', 'accounts'); fs.mkdirSync(OUT, { recursive: true });
const load = (disc, ringColor) => { process.env.DISC = disc; process.env.R = '84'; delete require.cache[require.resolve('./sketches2.js')]; const { art } = require('./sketches2.js'); return (d, bg) => art(d, { ring: true, bg, ringColor }); };
const beige = load('#A9B8FF', '#1B1B1B'), blue = load('#7F90FA', '#FFFFFF');
const t = B.THEMES.paper;
const bannerHTML = (W, H, cw, d, dark) => {
  const k = cw / 1150, art = dark ? blue(d, '#2B44D6') : beige(d, '#F4EFE6');
  const col = dark ? '#fff' : '#1B1B1B', acc = dark ? '#C7D0FF' : '#2B44D6';
  const logo = dark ? B.LOGO({ ...t, ink: "#fff", ultra: "#C7D0FF" }, 96 * k) : B.LOGO(t, 96 * k);
  return `<div style="position:absolute;inset:0;background:${dark ? '#2B44D6' : '#F4EFE6'}"></div>
  <div style="position:absolute;left:50%;top:0;width:${cw}px;height:${H}px;margin-left:${-cw / 2}px;display:flex;align-items:center;justify-content:space-between">
    <div>${logo}<div style="margin-top:${46 * k}px;font-family:Lora;font-weight:500;font-size:${92 * k}px;line-height:1;letter-spacing:-.03em;color:${col};white-space:nowrap">Сделай вдох.</div>
    <div style="margin-top:${-2 * k}px;font-family:Caveat;font-weight:500;font-size:${46 * k}px;color:${acc};white-space:nowrap">здесь можно не торопиться</div></div>
    <div>${art}</div></div>`;
};
const avatar = (dark) => `<div style="position:absolute;inset:0;background:${dark ? '#2B44D6' : '#F4EFE6'}"></div><div style="position:absolute;left:90px;top:90px">${dark ? blue(820, '#2B44D6') : beige(820, '#F4EFE6')}</div>`;
const P = (...a) => path.join(OUT, ...a);
const COV = [['vk', 'vk-cover', 1920, 768, 1350], ['pinterest', 'pinterest-cover', 1600, 900, 1260], ['dzen', 'dzen-cover', 1920, 1080, 1500], ['rutube', 'rutube-cover', 2204, 864, 1330]];
(async () => {
  for (const f of fs.readdirSync(OUT)) fs.rmSync(P(f), { recursive: true, force: true });
  for (const pl of ['vk', 'telegram', 'pinterest', 'dzen', 'rutube', 'behance']) fs.mkdirSync(P(pl), { recursive: true });
  for (const pl of ['vk', 'telegram', 'pinterest', 'dzen', 'rutube', 'behance']) {
    await B.shot(avatar(false), 1000, 1000, P(pl, 'avatar-beige.png'));
    await B.shot(avatar(true), 1000, 1000, P(pl, 'avatar-blue.png'));
  }
  for (const [pl, name, W, H, cw] of COV) for (const dark of [false, true])
    await B.shot(bannerHTML(W, H, cw, Math.round(330 * cw / 1150), dark), W, H, P(pl, `${name}-${dark ? 'blue' : 'beige'}-${W}x${H}.png`));
  await B.closeBrowser();
})();
