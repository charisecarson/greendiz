const fs = require('fs'), path = require('path'), cp = require('child_process');
const B = require('./brand');
const ROOT = path.join(__dirname, '..'), RAW = path.join(ROOT, 'raw'), WORK = path.join(ROOT, 'work'), OUT = path.join(ROOT, 'out', 'behance');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(WORK, 'st'), { recursive: true });
const t = B.THEMES.paper, tn = B.THEMES.night;

function grab(clip, ts, name, dark = false) {
  const out = path.join(WORK, 'st', name + '.png'); if (fs.existsSync(out)) return 'file://' + out;
  const stl = path.join(WORK, dark ? 'st-dark.png' : 'st-light.png');
  cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(ts), '-i', path.join(RAW, clip + '.mp4'), '-loop', '1', '-i', stl, '-filter_complex', '[0:v]split[a][b];[a]crop=iw:2:0:0,scale=iw:54[t];[t][b]vstack[v];[v][1:v]overlay=0:0[w]', '-map', '[w]', '-frames:v', '1', out]);
  return 'file://' + out;
}
const S = {
  cat: grab('breath-cat', 4.0, 'cat'), human: grab('breath-cat', 7.6, 'human'), dand: grab('viz-dandelion', 6.2, 'dand', true), dandL: grab('viz-dandelion', 2.6, 'dandL'),
  moodField: grab('mood', 5.2, 'moodField'), moodWords: grab('mood', 6.6, 'moodWords'), moodShelves: grab('mood', 11.2, 'moodShelves'),
  shelves: grab('shelves', 2.5, 'shelves'), voice: grab('voice', 15.5, 'voice'), voice1: grab('voice', 2.5, 'voice1'), scen: grab('scenarios', 15, 'scen'), scen1: grab('scenarios', 6, 'scen1'),
  needs: grab('needs', 19, 'needs'), needs1: grab('needs', 4, 'needs1'), compass: grab('compass', 21.5, 'compass'), compass1: grab('compass', 8, 'compass1'),
  warm: grab('warmup', 3, 'warm'), warm2: grab('warmup', 12, 'warm2'), fing: grab('fingers', 3.0, 'fing'), settings: grab('breath-settings', 3.6, 'settings'),
};
function gv(clip, ts, name, z = 1) {
  const out = path.join(WORK, 'st', name + '.jpg');
  if (!fs.existsSync(out)) { const w = Math.round(624 / z), h = Math.round(480 / z), x = Math.round((624 - w) / 2), y = Math.round((480 - h) / 2); cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(ts), '-i', path.join(RAW, clip + '.mp4'), '-frames:v', '1', '-vf', `crop=624:480:0:262,crop=${w}:${h}:${x}:${y},scale=624:480:flags=lanczos`, '-q:v', '2', out]); }
  return 'file://' + out;
}
const VT = { circle: ['breath-cat', 4.0, 1], dandelion: ['viz-dandelion', 2.6, 1], spiral: ['viz-spiral', 15.6, 1.0], bubble: ['viz-bubble', 15.6, 1.2], rings: ['viz-rings', 15.6, 1.12], water: ['viz-water', 15.5, 1], rosette: ['viz-rosette', 15.5, 1.12], particles: ['viz-particles', 15.5, 1.05], wave: ['viz-wave', 15.6, 1.0], lungs: ['viz-lungs', 15.5, 1.0] };
const V = n => { const [c, ts, z] = VT[n]; return gv(c, ts, 'tile-' + n, z); };

function phone(src, w, x, y, { rot = 0, z = 1, dark = false } = {}) {
  const bezel = Math.round(w * 0.025), R = Math.round(w * 0.115);
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:${bezel}px;border:3px solid ${dark ? '#F1EEE8' : '#1B1B1B'};border-radius:${R + bezel}px;background:${dark ? '#2A2723' : '#FFFDF9'};box-shadow:0 40px 60px -36px rgba(20,20,20,.5);transform:rotate(${rot}deg);z-index:${z}"><img src="${src}" style="display:block;width:100%;border-radius:${R}px"></div>`;
}
const LOGO = (th, h = 40) => B.LOGO(th, h);
const bg = th => `<div style="position:absolute;inset:0;background:${th.bg}"></div>`;
const kicker = (txt, th) => `<div style="font-family:Onest;font-weight:500;font-size:22px;letter-spacing:.12em;text-transform:uppercase;color:${th.ultra}">${txt}</div>`;
const h2 = (txt, th, sz = 84) => `<div style="margin-top:20px;font-family:Lora;font-weight:500;font-size:${sz}px;line-height:1.04;letter-spacing:-.03em;text-wrap:balance;color:${th.ink}">${txt}</div>`;
const p = (txt, th, w = 520) => `<div style="margin-top:26px;max-width:${w}px;font-family:Onest;font-size:28px;line-height:1.5;text-wrap:pretty;color:${th.soft}">${txt}</div>`;
const cap = (txt, x, y, w, th = t) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;text-align:center;font-family:Onest;font-size:24px;line-height:1.35;color:${th.soft}">${txt}</div>`;
const ph = w => { const b = Math.round(w * 0.025), i = w - 2 * b - 6; return Math.round(i * 1334 / 624) + 2 * b + 6; };
const PH = w => Math.round(w * (1334 / 624)) + 2 * Math.round(w * 0.025) + 6;

const boards = [
  ['00-cover', 1616, 1264, `${bg(t)}
    <div style="position:absolute;left:808px;top:640px;width:1500px;height:1500px;margin:-750px;border-radius:50%;background:${t.ultraSoft};opacity:.8"></div>
    <div style="position:absolute;left:80px;top:90px">${LOGO(t, 64)}</div>
    <div style="position:absolute;left:80px;top:230px;width:640px;font-family:Lora;font-weight:500;font-size:150px;line-height:.98;letter-spacing:-.04em;color:${t.ink}">Вдох</div>
    <div style="position:absolute;left:84px;top:410px;width:640px;font-family:Caveat;font-weight:500;font-size:54px;color:${t.ultra};line-height:1.05">здесь можно не торопиться</div>
    <div style="position:absolute;left:84px;top:520px;width:540px;font-family:Onest;font-size:30px;line-height:1.45;color:${t.soft}">Сайт-приложение для саморегуляции: дыхательный виджет, практики и тесты в формате переписки</div>
    ${phone(S.dand, 400, 700, 150, { rot: -4, dark: true, z: 1 })}${phone(S.cat, 440, 1020, 330, { rot: 3, z: 2 })}`],
  ['01-hero', 1400, 1060, `${bg(t)}
    <div style="position:absolute;left:80px;top:80px">${LOGO(t, 48)}</div>
    <div style="position:absolute;left:80px;top:200px;width:620px">${kicker('Кейс · сайт-приложение · PWA', t)}${h2('Поддержка начинается с маленького действия', t, 74)}${p('Практики саморегуляции, тесты в формате переписки и личное пространство для наблюдения за собой. Без регистрации, прямо в браузере и на телефоне.', t, 560)}</div>
    <div style="position:absolute;left:80px;bottom:80px;display:flex;gap:56px;font-family:Lora;font-weight:500;color:${t.ultra}">
      <div><div style="font-size:84px;line-height:1">42</div><div style="font-family:Onest;font-size:22px;color:${t.soft};margin-top:6px">практики</div></div>
      <div><div style="font-size:84px;line-height:1">7</div><div style="font-family:Onest;font-size:22px;color:${t.soft};margin-top:6px">тестов и чекапов</div></div>
      <div><div style="font-size:84px;line-height:1">10</div><div style="font-family:Onest;font-size:22px;color:${t.soft};margin-top:6px">образов дыхания</div></div></div>
    ${phone(S.cat, 360, 708, 70, { rot: -2 })}${phone(S.compass, 360, 948, 226, { rot: 2, z: 2 })}`],
  ['02-breath', 1400, 1247, `${bg(t)}
    <div style="position:absolute;left:80px;top:80px;width:620px;height:555px;display:flex;flex-direction:column;justify-content:space-between"><div>${kicker('01 · Дыхание', t)}${h2('Один ритм.<br>Десять образов.', t, 76)}</div><div style="font-family:Onest;font-size:28px;line-height:1.5;color:${t.soft};text-wrap:pretty">Ритм задаёт практика, а образ выбираешь под настроение. Кот Соломон и человек, спираль, вода, лёгкие и другие формы дышат вместе с тобой. Ритм, звук и вибрация настраиваются.</div></div>
    ${phone(S.cat, 270, 760, 80)}${phone(S.settings, 270, 1050, 80)}
    ${['circle:Круг','dandelion:Одуванчик','spiral:Спираль','bubble:Пузырь','rings:Кольца','water:Вода','rosette:Розетка','particles:Частицы','wave:Волна','lungs:Лёгкие'].map((v, i) => { const [k, n] = v.split(':'); const x = 80 + (i % 5) * 256, y = 715 + Math.floor(i / 5) * 244; return `<div style="position:absolute;left:${x}px;top:${y}px;width:216px"><img src="${V(k)}" style="display:block;width:216px;height:170px;object-fit:cover;border:1px solid ${t.line};border-radius:22px;background:${t.bg}"><div style="margin-top:10px;text-align:center;font-family:Onest;font-size:24px;color:${t.ink}">${n}</div></div>`; }).join('')}`],
  ['03-mood', 1400, 1384, `${bg(t)}
    <div style="position:absolute;left:80px;top:80px;width:880px">${kicker('02 · Состояние', t)}${h2('Одно касание вместо анкеты', t, 76)}${p('Отметь на поле, где ты сейчас: по энергии и приятности. Слова вокруг помогут уточнить, а приложение подберёт практики.', t, 720)}</div>
    ${phone(S.moodField, 360, 80, 500)}${phone(S.moodWords, 360, 520, 500)}${phone(S.moodShelves, 360, 960, 500)}
    ${cap('1 · коснуться поля', 80, 1272, 360)}${cap('2 · выбрать слова', 520, 1272, 360)}${cap('3 · получить практики', 960, 1272, 360)}`],
  ['04-practices', 1400, 1218, `${bg(t)}
    <div style="position:absolute;left:80px;top:80px;width:880px">${kicker('03 · Практики', t)}${h2('От слов к собственному опыту', t, 76)}${p('Короткие практики с понятными шагами. У каждой свой образ и свой финал: оценка до и после, карта потребностей, компас ценностей.', t, 760)}</div>
    ${phone(S.voice, 280, 80, 500)}${phone(S.scen, 280, 400, 500)}${phone(S.needs, 280, 720, 500)}${phone(S.compass, 280, 1040, 500)}
    ${cap('Голос поддержки', 80, 1106, 280)}${cap('Три сценария', 400, 1106, 280)}${cap('Чекап потребностей', 720, 1106, 280)}${cap('Компас ценностей', 1040, 1106, 280)}`],
  ['05-visual', 1400, 1194, `${bg(t)}
    <div style="position:absolute;left:80px;top:80px;width:620px">${kicker('04 · Визуальный язык', t)}${h2('Бумага, графит и один акцент', t, 72)}${p('Тёплый фон, линейная графика и ультрамарин для действия. Заголовки набраны шрифтом Lora, интерфейс&nbsp;— Onest, живые рукописные акценты&nbsp;— Caveat.', t, 560)}</div>
    <div style="position:absolute;left:80px;top:700px;display:flex;gap:40px">
      ${[['#F4EFE6','Бумага'],['#1B1B1B','Графит'],['#2B44D6','Ультрамарин'],['#161614','Ночь']].map(([c, n]) => `<div style="width:140px"><div style="height:200px;border:1px solid ${t.line};border-radius:70px 70px 6px 6px;background:${c}"></div><div style="margin-top:14px;font-family:Onest;font-size:20px;color:${t.ink}">${n}</div><div style="margin-top:2px;font-family:Onest;font-size:16px;color:${t.soft}">${c}</div></div>`).join('')}</div>
    <div style="position:absolute;left:80px;top:1040px;font-family:Lora;font-weight:500;font-size:56px;line-height:1;color:${t.ink}">Aa <span style="font-family:Onest;font-size:48px">Aa</span> <span style="font-family:Caveat;font-size:64px;color:${t.ultra}">Aa</span></div>
    ${phone(S.dandL, 310, 790, 80, { rot: -2 })}${phone(S.dand, 310, 1000, 466, { rot: 2, dark: true })}`],
  ['06-warmup', 1400, 916, `${bg(t)}
    <div style="position:absolute;left:80px;top:80px;width:560px">${kicker('05 · Движение', t)}${h2('Зарядка, в которой кот делает вместе с тобой', t, 66)}${p('Короткая на 10 минут и длинная на 17. Упражнения показывают человек, рядом кот: повторяет их и поднимает настроение.', t, 500)}</div>
    ${phone(S.warm, 300, 630, 90, { rot: -3 })}${phone(S.warm2, 300, 820, 210, { rot: 2 })}${phone(S.fing, 300, 1010, 120, { rot: 3, z: 2 })}`],
  ['07-outro', 1400, 720, `<div style="position:absolute;inset:0;background:${B.THEMES.blue.bg}"></div>
    <div style="position:absolute;left:80px;top:80px;width:820px;font-family:Lora;font-weight:500;font-size:76px;line-height:1.02;letter-spacing:-.03em;text-wrap:balance;color:#fff">Что человек сможет попробовать на вашем сайте?</div>
    <div style="position:absolute;left:84px;top:340px;width:760px;font-family:Onest;font-size:32px;line-height:1.5;color:rgba(255,255,255,.85)"><div>Короткую практику, интерактив или собственную библиотеку практик с тестами.</div><div style="margin-top:12px">Под ваш подход и задачи.</div></div>
    <div style="position:absolute;left:84px;bottom:80px;display:flex;align-items:center;gap:14px;font-family:Onest;font-weight:500;font-size:34px;color:#fff"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg><span style="border-bottom:2px solid #fff;padding-bottom:4px">psy.greendiz.ru</span></div>
    <img src="${B.IMG('warmup/cat-done.svg')}" style="position:absolute;right:14px;top:140px;width:400px">`],
];

(async () => {
  for (const [name, W, H, html] of boards) { await B.shot(html, W, H, path.join(OUT, name + '.png'), { scale: 2 }); console.log('OK', name); }
  await B.closeBrowser();
})().catch(e => { console.error(e); process.exit(1); });
