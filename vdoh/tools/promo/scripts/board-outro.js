const fs = require('fs'), path = require('path');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'out', 'behance');
fs.mkdirSync(OUT, { recursive: true });
const t = B.THEMES.blue;
const link = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>';
const H = 1180;
const html = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <img src="${B.IMG('warmup/cat-done.svg')}" style="position:absolute;left:860px;top:130px;width:460px">
  <div style="position:absolute;left:80px;top:120px;font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:#fff">08 · Дальше</div>
  <div style="position:absolute;left:80px;top:162px;width:700px;font-family:Lora;font-weight:500;font-size:72px;line-height:1.04;letter-spacing:-.03em;text-wrap:balance;color:#fff">Что человек сможет попробовать на вашем сайте?</div>
  <div style="position:absolute;left:80px;top:470px;width:640px;font-family:Onest;font-size:30px;line-height:1.5;text-wrap:pretty;color:rgba(255,255,255,.88)">Короткую практику, интерактив или собственную библиотеку практик с тестами. Под ваш подход и задачи.</div>
  <div style="position:absolute;left:80px;top:700px;width:620px;box-sizing:border-box;padding:30px 36px;border-radius:24px;background:#fff;color:${B.THEMES.paper.ink}">
    <div style="font-family:Onest;font-size:22px;line-height:1.3;color:${B.THEMES.paper.soft}">Сайты для психологов</div>
    <div style="margin-top:8px;display:flex;align-items:center;gap:14px;font-family:Onest;font-weight:500;font-size:42px;line-height:1.1;color:${B.THEMES.paper.ultra}">${link}psy.greendiz.ru</div>
  </div>
  <div style="position:absolute;left:740px;top:700px;width:580px;box-sizing:border-box;padding:30px 36px;border-radius:24px;border:2px solid rgba(255,255,255,.6);color:#fff">
    <div style="font-family:Onest;font-size:22px;line-height:1.3;color:rgba(255,255,255,.8)">Приложение «Вдох с котом»</div>
    <div style="margin-top:8px;font-family:Onest;font-weight:500;font-size:42px;line-height:1.1">vdoh-s-kotom.ru</div>
  </div>
  <div style="position:absolute;left:80px;top:930px;width:1240px;height:1px;background:rgba(255,255,255,.3)"></div>
  <div style="position:absolute;left:80px;top:970px;width:600px;text-wrap:balance;font-family:Onest;font-size:24px;line-height:1.5;color:rgba(255,255,255,.9)"><div style="font-weight:500;color:#fff">Анастасия Гриндиз</div>Концепция, контент, UX/UI-дизайн, иллюстрации, разработка. Разработка в паре с ИИ-ассистентом Claude.</div>
  <div style="position:absolute;left:740px;top:970px;width:580px;text-wrap:balance;font-family:Onest;font-size:24px;line-height:1.5;color:rgba(255,255,255,.9)"><div style="font-weight:500;color:#fff">Материалы</div>Иконки: Lucide (лицензия ISC). Звуки природы: открытые архивы под лицензиями CC0 и общественного достояния.</div>`;
(async () => { await B.shot(html, 1400, H, path.join(OUT, process.argv[2] || '08-outro.png'), { scale: 2 }); await B.closeBrowser(); console.log('OK'); })();
