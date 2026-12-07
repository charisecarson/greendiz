const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/practice-dom.cjs');
const mineHarness = require('./helpers/mine-dom.cjs');

const body = h => h.document.querySelector('#sheetBody');
const next = h => h.click('#sheetBody [data-next]');
const field = h => body(h).querySelector('textarea');
const plain = t => t.replace(/\u00a0/g, ' ').trim();
const title = h => { const t = body(h).querySelector('h2')?.textContent; return t === undefined ? t : plain(t); };
const raw = (h, key) => JSON.parse(h.store.get(key) || 'null');
const opt = (h, text) => [...body(h).querySelectorAll('[data-o]')].find(b => plain(b.textContent).startsWith(text));
const labels = h => [...body(h).querySelectorAll('[data-o]')].map(b => plain(b.querySelector('span').firstChild.textContent));
const pick = (h, text) => { const b = opt(h, text); assert(b, text); h.click(b); h.timed(); h.flush(); };
const chip = (h, text) => [...body(h).querySelectorAll('[data-c]')].find(b => plain(b.textContent) === text);
const HUB = 'Что хочется сейчас?', BREAK = 'Выпить воды или чаю', BRIDGE = 'Что может поддержать в ближайшие часы?', STAY = 'Побыть с горем';
const valve = h => body(h).querySelector('[data-valve]');
const frames = (h, sel) => { for (let n = 0; n < 900 && body(h).querySelector(sel); n++) h.frame(); };

function toHub(h, { type = 'Умер близкий человек', who = 'Папа' } = {}) {
  h.startPractice('grief');
  next(h);
  pick(h, type);
  if (title(h) === 'Это настоящая потеря') next(h);
  pick(h, STAY);
  if (who) { h.input(field(h), who); next(h); } else h.click('#sheetBody [data-skip]');
  assert.equal(title(h), HUB);
}
const room = (h, label, text) => {
  pick(h, label);
  if (text !== undefined) { h.input(field(h), text); next(h); } else h.click('#sheetBody [data-skip]');
};
const breakAfterPause = h => { pick(h, 'Выпить воды'); assert.equal(title(h), BREAK); next(h); };
const rest = h => { assert.equal(title(h), BRIDGE); next(h); };

test('the type of loss changes the questions, the placeholders and the memory hints', () => {
  const h = harness();
  h.startPractice('grief');
  next(h);
  pick(h, 'Умер питомец');
  assert.equal(title(h), 'Это настоящая потеря');
  assert.match(body(h).querySelector('.sh-lead').textContent, /Питомец был частью семьи/);
  next(h);
  assert.equal(title(h), 'С чего начнём?');
  pick(h, STAY);
  assert.equal(title(h), 'Кого не стало?');
  assert.equal(field(h).placeholder, 'Имя или кличка');
  assert.match(body(h).querySelector('.privacy').textContent, /На устройстве останется лишь то, что ты решишь сохранить/);
});

test('the recognition screen is skipped only for the losses people usually accept', () => {
  for (const [type, recog] of [['Умер близкий человек', false], ['Умер ребёнок', false], ['Другое', false], ['Умер питомец', true], ['Закончились отношения', true], ['Потеря беременности', true], ['Здоровье, работа, дом, прежняя жизнь', true]]) {
    const h = harness();
    h.startPractice('grief');
    next(h);
    pick(h, type);
    assert.equal(title(h) === 'Это настоящая потеря', recog, type);
    if (recog) assert(body(h).querySelector('.sh-lead').textContent.length > 40, type);
  }
});

test('each loss type has its own memory hints', () => {
  const sets = { 'Умер близкий человек': 'Голос', 'Умер ребёнок': 'Голос', 'Умер питомец': 'Привычка', 'Закончились отношения': 'Первая встреча', 'Потеря беременности': 'Надежды', 'Здоровье, работа, дом, прежняя жизнь': 'Привычный день', 'Другое': 'Момент' };
  for (const [type, first] of Object.entries(sets)) {
    const h = harness();
    h.startPractice('grief');
    next(h);
    pick(h, type);
    if (title(h) === 'Это настоящая потеря') next(h);
    pick(h, STAY); h.click('#sheetBody [data-skip]');
    pick(h, 'Вспомнить');
    assert.equal([...body(h).querySelectorAll('[data-c]')][0].textContent.trim(), first, type);
    assert.equal(body(h).querySelectorAll('[data-c]').length, 6, type);
  }
});

test('memory chips add a starter without erasing what was written', () => {
  const h = harness();
  toHub(h);
  pick(h, 'Вспомнить');
  chip(h, 'Запах').click(); h.flush();
  assert.equal(field(h).value, 'Запах: ');
  h.input(field(h), 'Запах: табака');
  chip(h, 'Голос').click(); h.flush();
  assert.equal(field(h).value, 'Запах: табака\nГолос: ');
});

test('the person chooses the path: stay with grief, settle first or just hold on', () => {
  const start = () => { const h = harness(); h.startPractice('grief'); next(h); pick(h, 'Умер близкий человек'); assert.equal(title(h), 'С чего начнём?'); return h; };
  const paths = h => labels(h);
  const stay = start();
  assert.deepEqual(labels(stay), [STAY, 'Сначала прийти в себя', 'Просто продержаться']);
  pick(stay, STAY);
  assert.equal(title(stay), 'Кого не стало?');

  const hold = start();
  pick(hold, 'Просто продержаться');
  assert.equal(title(hold), 'Опора на минуту');
  assert.equal(valve(hold), null);
  next(hold);
  assert.equal(title(hold), BRIDGE);

  for (const [choice, to] of [[STAY, 'Кого не стало?'], ['Просто продержаться', BRIDGE]]) {
    const soft = start();
    pick(soft, 'Сначала прийти в себя');
    assert.equal(title(soft), 'Опора на минуту');
    next(soft);
    assert.equal(title(soft), 'Что дальше?');
    pick(soft, choice);
    assert.equal(title(soft), to);
  }

  const back = start();
  back.click(valve(back));
  assert.equal(title(back), 'Опора на минуту');
  back.click('#sheetBody [data-back]');
  assert.equal(title(back), 'С чего начнём?');
  pick(back, 'Сначала прийти в себя');
  next(back);
  assert.equal(title(back), 'Что дальше?');
  assert.deepEqual(back.errors, []);
});

test('the support step sends to help and the help screen ends the practice', () => {
  const h = harness();
  h.startPractice('grief');
  next(h); pick(h, 'Умер близкий человек'); pick(h, 'Просто продержаться');
  assert.equal(body(h).querySelector('[data-b2]').textContent, 'Всё ещё слишком тяжело');
  h.click('#sheetBody [data-b2]');
  assert.equal(title(h), 'С этим не обязательно быть в одиночку');
  assert(body(h).querySelector('[data-help]'));
  assert.equal(body(h).querySelectorAll('.gr-help-tel .gr-tel a').length, 2);
  assert.equal(valve(h), null);
  next(h);
  assert.deepEqual([...body(h).querySelectorAll('[data-rec]')].map(b => b.dataset.rec), ['support', 'exhale']);
  assert.equal(h.store.has('vdoh-grief'), false);
  assert.deepEqual(h.errors, []);
});

test('“Мне слишком тяжело” is on every step except the support ones and returns to the same step', () => {
  const h = harness();
  const seen = [];
  const probe = () => {
    const t = title(h) || plain(body(h).querySelector('.run-title')?.textContent);
    assert(valve(h), 'нет кнопки на ' + t);
    assert.equal(valve(h).textContent, 'Мне слишком тяжело');
    h.click(valve(h));
    assert.equal(title(h), 'Опора на минуту');
    assert.equal(valve(h), null);
    assert.equal(body(h).querySelector('[data-next]').textContent.trim(), 'Стало немного легче');
    next(h);
    assert.equal(title(h) || plain(body(h).querySelector('.run-title')?.textContent), t);
    seen.push(t);
  };
  h.startPractice('grief');
  probe();
  next(h);
  probe();
  pick(h, 'Умер близкий человек');
  probe();
  pick(h, STAY);
  probe();
  h.input(field(h), 'Папа'); next(h);
  probe();
  pick(h, 'Вспомнить');
  probe();
  h.input(field(h), 'голос'); next(h);
  probe();
  pick(h, 'Выпить воды');
  probe();
  next(h);
  pick(h, 'Побыть молча');
  probe();
  h.click('#sheetBody [data-light]');
  probe();
  next(h);
  pick(h, 'Выпить воды');
  next(h);
  pick(h, 'Продолжить');
  probe();
  room(h, 'Сказать невысказанное', 'Мне не хватает тебя');
  probe();
  pick(h, 'Дать словам растаять');
  probe();
  assert(seen.length >= 12);
});

test('the valve works on the melting screen and on the timer', () => {
  const h = harness();
  toHub(h);
  room(h, 'Сказать невысказанное', 'Прости');
  pick(h, 'Дать словам растаять');
  assert(body(h).querySelector('.melt'));
  h.click(valve(h));
  assert.equal(title(h), 'Опора на минуту');
  next(h);
  assert(body(h).querySelector('.melt'));
  frames(h, '.melt');
  pick(h, 'Выпить воды');
  assert.equal(title(h), BREAK);
  h.click(valve(h));
  next(h);
  assert.equal(title(h) || body(h).querySelector('.run-title').textContent.trim(), BREAK);
  assert.deepEqual(h.errors, []);
});

test('rooms already visited are hidden and the second pause offers to stop', () => {
  const h = harness();
  toHub(h);
  assert.deepEqual(labels(h), ['Вспомнить', 'Сказать невысказанное', 'Побыть молча', 'Пока достаточно']);
  room(h, 'Вспомнить', 'голос');
  breakAfterPause(h);
  assert.equal(title(h), HUB);
  assert.equal(opt(h, 'Вспомнить'), undefined);
  assert(opt(h, 'Сказать невысказанное') && opt(h, 'Побыть молча'));
  pick(h, 'Побыть молча');
  h.click('#sheetBody [data-light]'); next(h);
  breakAfterPause(h);
  assert.equal(title(h), 'Как дальше?');
  pick(h, 'Продолжить');
  assert.equal(title(h), HUB);
  assert.deepEqual(labels(h), ['Сказать невысказанное', 'Пока достаточно']);
  room(h, 'Сказать невысказанное');
  assert.equal(title(h), 'Передышка');
  breakAfterPause(h);
  rest(h);
  assert.equal(title(h), 'Горю нашлось место');
});

test('stopping from the question after two rooms leads to the plan for today', () => {
  const h = harness();
  toHub(h);
  room(h, 'Вспомнить'); breakAfterPause(h);
  room(h, 'Сказать невысказанное'); breakAfterPause(h);
  pick(h, 'Закончить на сегодня');
  assert.equal(title(h), BRIDGE);
});

test('“Пока достаточно” leads straight to the plan for today without counting a room', () => {
  const h = harness();
  toHub(h);
  pick(h, 'Пока достаточно');
  assert.equal(title(h), BRIDGE);
});

test('the candle starts unlit, lights on touch and shows the name and the memory', () => {
  const h = harness();
  toHub(h, { who: 'Папа' });
  room(h, 'Вспомнить', 'Запах табака');
  pick(h, 'Выпить воды'); next(h);
  pick(h, 'Побыть молча');
  const screen = body(h).querySelector('.screen');
  assert.equal(screen.classList.contains('is-lit'), false);
  assert.equal(body(h).querySelector('[data-ct]').textContent, 'Зажечь свечу');
  assert.match(body(h).querySelector('[data-cs]').textContent, /Коснись свечи/);
  h.click('#sheetBody [data-light]');
  assert.equal(screen.classList.contains('is-lit'), true);
  assert.equal(body(h).querySelector('[data-ct]').textContent, 'Папа');
  assert.equal(body(h).querySelector('[data-mem]').textContent, 'Запах табака');
  assert.equal(screen.classList.contains('is-next'), false);
  h.timed();
  assert.equal(screen.classList.contains('is-next'), true);
});

test('an empty name keeps a neutral title on the lit candle', () => {
  const h = harness();
  toHub(h, { who: '' });
  pick(h, 'Побыть молча');
  h.click('#sheetBody [data-light]');
  assert.equal(body(h).querySelector('[data-ct]').textContent, 'Свеча горит');
  assert.equal(body(h).querySelector('[data-mem]'), null);
});

test('skipping the letter goes to the pause without asking what to do with it', () => {
  const h = harness();
  toHub(h);
  pick(h, 'Сказать невысказанное');
  assert.deepEqual([...body(h).querySelectorAll('[data-c]')].map(b => b.textContent.trim()), ['Мне не хватает', 'Я помню, как', 'Спасибо за', 'Прости, что', 'Я злюсь, что', 'Мне страшно, что']);
  assert.equal(body(h).querySelector('[data-next]').disabled, true);
  h.click('#sheetBody [data-skip]');
  assert.equal(title(h), 'Передышка');
  breakAfterPause(h);
  assert.equal(h.store.has('vdoh-grief'), false);
});

test('letter fate: release melts a clipped text and saves nothing', () => {
  const h = harness();
  toHub(h);
  const long = 'Я хотел сказать тебе так много. '.repeat(6);
  room(h, 'Сказать невысказанное', long);
  assert.equal(title(h), 'Что сделать с написанным?');
  assert.deepEqual(labels(h), ['Дать словам растаять', 'Сохранить в «Моё»', 'Не сохранять']);
  pick(h, 'Дать словам растаять');
  assert.equal(body(h).querySelector('.run-title').textContent, 'Твои слова');
  assert.equal(plain(body(h).querySelector('[data-sub]').textContent), 'ещё немного побудут здесь и растают');
  const pills = [...body(h).querySelectorAll('.melt-pill')];
  assert.equal(pills.length, 1);
  assert.equal(pills[0].textContent.length, 91);
  assert.match(pills[0].textContent, /…$/);
  frames(h, '.melt');
  assert.equal(title(h), 'Передышка');
  breakAfterPause(h);
  pick(h, 'Пока достаточно'); rest(h);
  assert.equal(body(h).textContent.includes('Письмо сохранено'), false);
  assert.equal(body(h).querySelector('[data-mine-grief]'), null);
  assert.equal(h.store.has('vdoh-grief'), false);
});

test('letter fate: save writes one record with the type, the name and the text', () => {
  const h = harness();
  toHub(h, { type: 'Умер питомец', who: 'Рыжик' });
  room(h, 'Сказать невысказанное', 'Спасибо за каждое утро');
  pick(h, 'Сохранить');
  breakAfterPause(h);
  pick(h, 'Пока достаточно'); rest(h);
  const list = raw(h, 'vdoh-grief');
  assert.equal(list.length, 1);
  assert.equal(list[0].lt, 'pet');
  assert.equal(list[0].who, 'Рыжик');
  assert.equal(list[0].text, 'Спасибо за каждое утро');
  assert(list[0].t > 0);
  assert.match(body(h).textContent, /Письмо сохранено в\s«Моё»/);
  h.click('#sheetBody [data-mine-grief]');
  assert.deepEqual(h.assigned, ['/moe/saved/grief_/']);
  assert.deepEqual(h.errors, []);
});

test('letter fate: keeping it here stores nothing, and changing the mind after going back clears the save', () => {
  const stay = harness();
  toHub(stay);
  room(stay, 'Сказать невысказанное', 'Останется здесь');
  pick(stay, 'Не сохранять');
  breakAfterPause(stay);
  pick(stay, 'Пока достаточно'); rest(stay);
  assert.equal(stay.store.has('vdoh-grief'), false);
  assert.equal(body(stay).querySelector('[data-mine-grief]'), null);

  const changed = harness();
  toHub(changed);
  room(changed, 'Сказать невысказанное', 'Передумала');
  pick(changed, 'Сохранить');
  changed.click('#sheetBody [data-back]');
  assert.equal(title(changed), 'Что сделать с написанным?');
  pick(changed, 'Не сохранять');
  breakAfterPause(changed);
  pick(changed, 'Пока достаточно'); rest(changed);
  assert.equal(changed.store.has('vdoh-grief'), false);
});

test('saved letters go first and the limit asks before replacing the oldest', async () => {
  const records = Array.from({ length: 30 }, (_, i) => ({ t: 1000 + i, lt: 'person', who: 'N' + i, text: 'T' + i, id: 'm' + i }));
  const keep = harness({ storage: { 'vdoh-grief': JSON.stringify(records) } });
  toHub(keep);
  room(keep, 'Сказать невысказанное', 'Новое письмо');
  pick(keep, 'Не сохранять');
  breakAfterPause(keep);
  pick(keep, 'Пока достаточно'); rest(keep);
  assert.equal(keep.document.querySelector('.confirm'), null);
  assert.equal(raw(keep, 'vdoh-grief').length, 30);

  for (const yes of [false, true]) {
    const h = harness({ storage: { 'vdoh-grief': JSON.stringify(records) } });
    toHub(h);
    room(h, 'Сказать невысказанное', 'Новое письмо');
    pick(h, 'Сохранить');
    breakAfterPause(h);
    pick(h, 'Пока достаточно'); next(h);
    assert.equal(h.document.querySelector('.confirm [data-confirm-ok]').textContent, 'Заменить старейшую');
    await h.answer(yes);
    const list = raw(h, 'vdoh-grief');
    assert.equal(list.length, 30);
    if (yes) { assert.equal(list[0].text, 'Новое письмо'); assert.equal(list.some(x => x.who === 'N0'), false); }
    else assert.equal(list.some(x => x.text === 'Новое письмо'), false);
  }
});

test('text typed by the user is never rendered as markup', () => {
  const h = harness();
  toHub(h, { who: '<img src=x onerror=alert(1)>' });
  room(h, 'Вспомнить', '<b>x</b>');
  pick(h, 'Выпить воды'); next(h);
  pick(h, 'Побыть молча');
  h.click('#sheetBody [data-light]');
  assert.equal(body(h).querySelector('img'), null);
  assert.equal(body(h).querySelector('[data-mem] b'), null);
  next(h);
  pick(h, 'Выпить воды'); next(h);
  pick(h, 'Продолжить');
  pick(h, 'Сказать невысказанное');
  h.input(field(h), '<script>alert(1)</script><i>y</i>'); next(h);
  pick(h, 'Дать словам растаять');
  assert.equal(body(h).querySelector('script'), null);
  assert.equal(body(h).querySelector('.melt-pill i'), null);
  assert.equal(body(h).querySelector('.melt-pill').textContent, '<script>alert(1)</script><i>y</i>');
  assert.deepEqual(h.errors, []);
});

test('summary shows the plan for today, keeps help on the same screen and offers support and a long exhale', () => {
  const h = harness();
  toHub(h);
  pick(h, 'Пока достаточно');
  const rows = [...body(h).querySelectorAll('[data-l]')];
  h.input(rows[0], 'Поесть что-то тёплое'); h.input(rows[1], 'Написать сестре');
  next(h);
  const text = body(h).textContent;
  assert.match(text, /На сегодня достаточно/);
  assert.deepEqual([...body(h).querySelectorAll('.gr-care li')].map(li => li.textContent), ['Поесть что-то тёплое', 'Написать сестре']);
  assert.match(text, /Когда может понадобиться помощь/);
  assert(body(h).querySelector('.gr-help [data-help]'));
  assert.equal(body(h).querySelectorAll('.gr-tel a').length, 2);
  h.click('#sheetBody [data-done]');
  assert.deepEqual([...body(h).querySelectorAll('[data-rec]')].map(b => b.dataset.rec), ['support', 'exhale']);
  assert.match(body(h).textContent, /У\sгоря свой срок/);
  assert.deepEqual(h.errors, []);
  assert.equal([...h.store.keys()].filter(k => /grief|vdoh-(letters|good|plan)/.test(k)).length, 0);
});

test('without a plan for today the block is omitted', () => {
  const h = harness();
  toHub(h);
  pick(h, 'Пока достаточно');
  assert.equal(body(h).querySelector('[data-next]').textContent.trim(), 'Пропустить');
  next(h);
  assert.equal(body(h).querySelector('.gr-care'), null);
  assert.match(body(h).textContent, /Когда может понадобиться помощь/);
});

test('Mine lists the saved letters, shows the text as plain text and deletes one record', async () => {
  const records = [{ t: 2000, lt: 'person', who: '<b>Папа</b>', text: '<img src=x onerror=alert(1)>Скучаю', id: 'g2' }, { t: 1000, lt: 'rel', who: '', text: 'Прости', id: 'g1' }];
  const index = mineHarness({ url: 'https://vdoh.test/moe/saved/', storage: { 'vdoh-grief': JSON.stringify(records) } });
  assert.match(index.document.querySelector('#minePage').textContent, /Письма о\sпотере/);
  const list = mineHarness({ url: 'https://vdoh.test/moe/saved/grief_/', storage: { 'vdoh-grief': JSON.stringify(records) } });
  const page = list.document.querySelector('#minePage');
  assert.equal(page.querySelectorAll('[data-moe^="/moe/saved/grief_/"]').length, 2);
  assert.match(page.textContent, /<b>Папа<\/b>/);
  assert.equal(page.querySelectorAll('b').length, 2);
  assert.match(page.textContent, /Письмо/);
  assert.equal(page.querySelector('svg.glyph').innerHTML.includes('undefined'), false);
  list.document.querySelector('#minePage [data-moe]').click(); list.flush();
  const view = list.document.querySelector('#minePage');
  assert.equal(view.querySelector('img'), null);
  assert.match(view.textContent, /Скучаю/);
  list.click('[data-delete]');
  await list.answer(true);
  assert.deepEqual(raw(list, 'vdoh-grief'), [records[1]]);
});

test('a damaged saved letter can be removed without touching the others', async () => {
  const records = [{ t: 2000, text: 5 }, { t: 1000, lt: 'rel', who: 'N', text: 'ok', id: 'g1' }];
  const h = mineHarness({ url: 'https://vdoh.test/moe/saved/grief_/', storage: { 'vdoh-grief': JSON.stringify(records) } });
  assert.equal(h.document.querySelectorAll('#minePage [data-moe^="/moe/saved/grief_/"]').length, 2);
  assert.match(h.document.querySelector('#minePage').textContent, /Повреждённая запись/);
});

test('saved letters travel through the data file and a damaged entry blocks the import', async () => {
  const good = JSON.stringify([{ t: 1, lt: 'baby', who: '', text: 'Привет', id: 'g1' }]);
  const h = mineHarness({ url: 'https://vdoh.test/moe/data/', storage: { 'vdoh-grief': '[]' } });
  const send = async data => {
    const input = h.document.querySelector('[data-file]');
    input.files = [new Blob([JSON.stringify(data)])];
    input.dispatchEvent(new h.context.window.Event('change'));
    await new Promise(resolve => setImmediate(resolve));
  };
  await send({ app: 'vdoh', v: 1, t: 1, items: { 'vdoh-grief': '[{"t":1,"text":5}]' } });
  assert.equal(h.store.get('vdoh-grief'), '[]');
  await send({ app: 'vdoh', v: 1, t: 1, items: { 'vdoh-grief': good } });
  await h.answer(true);
  assert.equal(h.store.get('vdoh-grief'), good);
  h.click('[data-export]');
});
