const fs = require('fs'), path = require('path');
const C = require('./compose'); const B = require('./brand');
const OUT = path.join(C.OUT, 'services'); fs.mkdirSync(OUT, { recursive: true });
const slides = [
  { key: '1-cover', clip: 'breath-cat', t: 4.0, title: 'Кейс: сайт-приложение «Вдох»', accent: 'для самопомощи', sub: 'Концепция, UX/UI, иллюстрации и разработка' },
  { key: '2-breath', clip: 'viz-dandelion', t: 6.2, theme: 'night', dark: true, title: 'Десять образов дыхания в одном виджете', accent: 'и светлая с тёмной темой', sub: 'Ритм, звук и вибрация настраиваются' },
  { key: '3-mood', clip: 'mood', t: 6.6, title: 'Поле состояния вместо анкеты', accent: 'одно касание', sub: 'Слова уточняют, приложение подбирает практики' },
  { key: '4-voice', clip: 'voice', t: 15.5, title: 'Практики с понятным финалом', accent: 'оценка до и после', sub: 'Результат виден сразу, а не в отчёте' },
  { key: '5-needs', clip: 'needs', t: 19, title: 'Чекап: карта вместо списка', accent: 'и простые шаги', sub: 'Двенадцать вопросов о базовых потребностях' },
];
const videos = [
  { key: 'video-1-breath', clip: 'views-montage', t: 21, speed: 1, status: { at: 15.5 }, title: 'Десять образов дыхания', accent: 'один ритм', sub: 'Виджет для сайта психолога' },
  { key: 'video-2-mood', clip: 'mood', t: 12, speed: 1, title: 'Поле состояния', accent: 'вместо анкеты', sub: 'Подбор практик в два касания' },
  { key: 'video-3-practice', clip: 'voice', t: 17.7, speed: 1.25, title: 'Практика «Голос поддержки»', accent: 'с оценкой до и после', sub: 'Библиотека практик для сайта психолога' },
];
(async () => {
  for (const s of slides) {
    await C.still('post-' + s.key, 'post', s.theme || 'paper', { title: s.title, accent: s.accent, sub: s.sub }, s.clip, s.t, { status: s.dark ? 'dark' : 'light', out: path.join(OUT, `slide-${s.key}.png`) });
    console.log('OK', s.key);
  }
  const t = B.THEMES.blue;
  const cta = `<div style="position:absolute;inset:0;background:${t.bg}"></div>
  <div style="position:absolute;left:72px;top:72px"><svg viewBox="0 0 90 32" style="height:56px"><g fill="none" stroke="#fff" stroke-width="1.6"><circle cx="16" cy="18" r="11" stroke-dasharray="2 3.76"/><path d="M6.67 12.17L7.9 5.6L11.53 7.95M25.33 12.17L24.1 5.6L20.47 7.95" stroke-width="1.8" stroke-linejoin="round"/></g><circle cx="16" cy="18" r="5.8" fill="#fff"/><text x="38" y="18.5" font-family="Lora" font-weight="500" font-size="15" fill="#fff">Вдох</text><text x="38" y="29.6" font-family="Lora" font-weight="500" font-size="9.6" fill="#fff">с котом</text></svg></div>
  <div style="position:absolute;left:72px;top:250px;width:900px;font-family:Lora;font-weight:500;font-size:92px;line-height:1.04;letter-spacing:-.03em;color:#fff">Такую библиотеку практик можно собрать на сайте психолога</div>
  <div style="position:absolute;left:76px;top:760px;width:760px;font-family:Onest;font-size:36px;line-height:1.5;color:rgba(255,255,255,.88)">Короткие практики, тесты и дыхательный виджет под ваш подход и задачи.</div>
  <div style="position:absolute;left:76px;top:990px;font-family:Onest;font-weight:500;font-size:40px;color:#fff;border-bottom:3px solid #fff;padding-bottom:6px">psy.greendiz.ru</div>
  <img src="${B.IMG('warmup/cat-done.svg')}" style="position:absolute;right:50px;bottom:60px;width:420px">`;
  await B.shot(cta, 1080, 1350, path.join(OUT, 'slide-6-cta.png'));
  for (const v of videos) { await C.video('post-' + v.key, 'post', 'paper', { title: v.title, accent: v.accent, sub: v.sub }, v.clip, { t: v.t, speed: v.speed || 1, status: v.status || 'light', out: path.join(OUT, v.key + '.mp4') }); console.log('OK', v.key); }
  await B.closeBrowser();
})().catch(e => { console.error(e); process.exit(1); });
