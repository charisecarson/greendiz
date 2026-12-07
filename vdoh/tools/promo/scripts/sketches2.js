const fs = require('fs'), path = require('path'); const B = require('./brand');
const W = path.join(__dirname, '..', 'work'), OUT = path.join(__dirname, '..', 'out');
const t = B.THEMES.paper; const DISC = process.env.DISC || '#8C9BFF';
let cat0 = fs.readFileSync(path.join(W, 'widget-cat.svg.html'), 'utf8').replace(/<circle cx="120" cy="120" r="112"[^>]*>/, '').replace(/(<circle cx="120" cy="120" r=")68.5(")/, '$1' + (process.env.R || 98) + '$2').replace('rgb(43, 68, 214)', DISC);
// круг как в старой обложке: клип r=111 совпадает с краем круга, диск крупный
const art = (d, { ring = true, bg = '#F4EFE6', ringColor = '#1B1B1B' } = {}) => {
  const s = d * 240 / 222, off = -(s - d) / 2;
  return `<div style="position:relative;width:${d}px;height:${d}px">${ring ? `<svg viewBox="0 0 240 240" style="position:absolute;left:${off}px;top:${off}px;width:${s}px;height:${s}px;z-index:2;overflow:visible"><circle cx="120" cy="120" r="111" fill="none" stroke="${ringColor}" stroke-width="${process.env.RW || 1.9}" stroke-dasharray="${process.env.RD || '5 7.5'}" opacity=".85"/></svg>` : ''}
  <div style="position:absolute;inset:0;border-radius:50%;overflow:hidden;background:${bg}"><div style="position:absolute;left:${off}px;top:${off}px;width:${s}px;height:${s}px">${cat0.replace('<svg ', `<svg style="width:${s}px;height:${s}px;display:block" `)}</div></div></div>`;
};
module.exports = { art };
if (require.main === module) (async () => {
  const banner = `<div style="position:absolute;inset:0;background:#F4EFE6"></div>
  <div style="position:absolute;left:150px;top:0;width:1300px;height:900px;display:flex;align-items:center;justify-content:space-between">
    <div><div>${B.LOGO(t, 96)}</div>
      <div style="margin-top:44px;font-family:Lora;font-weight:500;font-size:116px;line-height:1;letter-spacing:-.03em;color:#1B1B1B;white-space:nowrap">Сделай вдох.</div>
      <div style="margin-top:14px;font-family:Caveat;font-weight:500;font-size:62px;color:#2B44D6;white-space:nowrap">здесь можно не торопиться</div></div>
    <div style="margin-right:30px">${art(500)}</div></div>`;
  const avatar = `<div style="position:absolute;inset:0;background:#F4EFE6"></div><div style="position:absolute;left:90px;top:90px">${art(820, { ring: true })}</div>`;
  const avatarBlue = `<div style="position:absolute;inset:0;background:#2B44D6"></div><div style="position:absolute;left:90px;top:90px">${art(820, { ring: true, bg: '#2B44D6', ringColor: '#fff' })}</div>`;
  await B.shot(banner, 1600, 900, path.join(W, 'sk2-banner.png'));
  await B.shot(avatar, 1000, 1000, path.join(W, 'sk2-avatar.png'));
  await B.shot(avatarBlue, 1000, 1000, path.join(W, 'sk2-avatarB.png'));
  await B.shot(`<div style="position:absolute;inset:0;background:#999"></div><img src="file://${W}/sk2-banner.png" style="position:absolute;left:20px;top:20px;width:1280px"><img src="file://${W}/sk2-avatar.png" style="position:absolute;left:1340px;top:20px;width:420px;border-radius:50%"><img src="file://${W}/sk2-avatarB.png" style="position:absolute;left:1340px;top:470px;width:420px;border-radius:50%">`, 1800, 920, path.join(OUT, 'sketch-accounts-2.png'));
  await B.closeBrowser();
})();
