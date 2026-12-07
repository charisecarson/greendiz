const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/practice-dom.cjs');
const mineHarness = require('./helpers/mine-dom.cjs');

const body = h => h.document.querySelector('#sheetBody');
const text = h => body(h).textContent.replace(/\s+/g, ' ');
const next = h => h.click('#sheetBody [data-next]');
const opt = (h, t) => { const b = [...body(h).querySelectorAll('[data-o]')].find(x => x.textContent.trim().startsWith(t)); assert(b, 'no option ' + t); h.click(`#sheetBody [data-o="${b.dataset.o}"]`); h.timed(); };
const fill = (h, v) => h.input('#sheetBody input.field, #sheetBody textarea.field', v);
const raw = (h, key) => JSON.parse(h.store.get(key) || 'null');
const recs = h => [...body(h).querySelectorAll('[data-rec]')].map(b => b.dataset.rec);

test('the merged practice replaces the tiny one everywhere', () => {
  const h = harness(), ids = h.context.appTest.practices.map(p => p.id);
  assert(ids.includes('start')); assert(!ids.includes('tiny'));
  assert.equal(h.context.appTest.practices.find(p => p.id === 'start').slug, 'sdvinutsya-s-mesta');
});

test('start: first screen offers no strength, a postponed task and too many tasks', () => {
  const h = harness(); h.startPractice('start');
  assert.match(text(h), /Что ближе сейчас\?/);
  assert.equal(body(h).querySelectorAll('[data-o]').length, 3);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('start: no strength route starts with a short preparation, then the countdown, and ends with energy practices', () => {
  const h = harness(); h.startPractice('start');
  opt(h, 'Нет сил');
  assert.match(text(h), /Выбери одно дело/);
  opt(h, 'Умыться');
  assert.match(text(h), /Сейчас будет отсчёт/);
  assert.match(body(h).querySelector('.kind-card').textContent, /Умыться/);
  assert.equal(body(h).querySelector('.mini-ring'), null);
  next(h);
  assert(body(h).querySelector('[data-cd]'));
  assert.match(text(h), /Старт через/);
  next(h);
  assert.match(text(h), /Начинай/);
  assert.match(body(h).querySelector('.kind-card').textContent, /Умыться/);
  next(h);
  assert.match(text(h), /Как дальше\?/);
  opt(h, 'Ещё одно');
  assert.match(text(h), /Выбери одно дело/);
  opt(h, 'Выпить стакан воды'); next(h); next(h); next(h);
  opt(h, 'На сегодня достаточно');
  assert.match(text(h), /Готово/);
  assert.deepEqual(recs(h), ['shake', 'needs']);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('start: own small task is accepted on the no strength route', () => {
  const h = harness(); h.startPractice('start');
  opt(h, 'Нет сил');
  h.click('#sheetBody [data-own]'); h.input('#sheetBody .own-row input', 'Полить цветок'); h.click('#sheetBody [data-own-ok]');
  assert.match(text(h), /Сейчас будет отсчёт/);
  assert.match(body(h).querySelector('.kind-card').textContent, /Полить цветок/);
  assert.equal(h.errors.length, 0, String(h.errors));
});

const task = (h, why) => { h.startPractice('start'); opt(h, 'Есть дело'); fill(h, 'Написать отчёт'); next(h); assert.match(text(h), /Что мешает начать\?/); opt(h, why); };

test('start: do not know where to begin leads to a first step and then the countdown', () => {
  const h = harness(); task(h, 'Не знаю, с чего');
  assert.match(text(h), /С чего можно начать\?/);
  fill(h, 'Открыть файл'); next(h);
  assert.match(text(h), /Сейчас будет отсчёт/);
  assert.match(body(h).querySelector('.kind-card').textContent, /Открыть файл/);
  next(h); assert(body(h).querySelector('[data-cd]'));
  next(h); assert.match(text(h), /Начинай/); assert.match(body(h).querySelector('.kind-card').textContent, /Открыть файл/);
  next(h); assert.match(text(h), /Что дальше\?/);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('start: I understand but keep putting it off prepares the person before the countdown', () => {
  const h = harness(); task(h, 'Всё понимаю');
  assert.match(text(h), /Сейчас будет отсчёт/);
  assert.match(body(h).querySelector('.kind-card').textContent, /Написать отчёт/);
  assert.match(text(h), /Начать отсчёт/);
  assert.equal(body(h).querySelector('[data-cd]'), null);
  next(h);
  assert(body(h).querySelector('[data-cd]'));
  next(h);
  assert.match(text(h), /Начинай/);
  assert.match(body(h).querySelector('.kind-card').textContent, /Написать отчёт/);
  assert.doesNotMatch(text(h), /дело\\. Прямо/);
});

test('start: a heavy task asks why it feels heavy and offers four ways forward', () => {
  const h = harness(); task(h, 'Дело кажется');
  assert.match(text(h), /Почему дело кажется таким тяжёлым\?/);
  assert.equal(body(h).querySelectorAll('[data-o]').length, 4);
});

test('start: a big task is split into parts, one is chosen and started', () => {
  const h = harness(); task(h, 'Дело кажется'); opt(h, 'Оно большое');
  assert.match(text(h), /На какие части делится дело\?/);
  h.input('[data-l="0"]', 'Собрать данные'); h.input('[data-l="1"]', 'Написать вывод'); next(h);
  assert.match(text(h), /С какой части начнёшь\?/);
  assert.match(text(h), /Собрать данные/);
  opt(h, 'Собрать данные');
  assert.match(text(h), /Как начнём\?/); assert.match(text(h), /Шаг: Собрать данные/);
  opt(h, 'Отсчёт');
  assert.match(text(h), /Сейчас будет отсчёт/); assert.match(body(h).querySelector('.kind-card').textContent, /Собрать данные/);
});

test('start: perfectionism leads to a rough draft step', () => {
  const h = harness(); task(h, 'Дело кажется'); opt(h, 'Хочется сделать идеально');
  assert.match(text(h), /Сейчас нужен черновик, а не идеал/);
  next(h);
  assert.match(text(h), /Каким будет самый грубый вариант\?/);
  fill(h, 'Три тезиса'); next(h);
  assert.match(text(h), /Как начнём\?/); assert.match(text(h), /Шаг: Три тезиса/);
});

test('start: fear of failing reframes and then asks for the smallest step', () => {
  const h = harness(); task(h, 'Дело кажется'); opt(h, 'Боюсь');
  assert.match(text(h), /про результат/);
  next(h);
  assert.match(text(h), /С чего можно начать\?/);
});

test('start: a boring task goes to the ten minute timer named after the task', () => {
  const h = harness(); task(h, 'Дело кажется'); opt(h, 'Оно скучное');
  assert.match(text(h), /Неприятное начинать труднее всего/);
  next(h);
  assert.match(text(h), /Написать отчёт/); assert.match(text(h), /Всего десять минут/); assert(body(h).querySelector('.mini-ring'));
  next(h);
  assert.match(text(h), /Что дальше\?/);
  opt(h, 'Ещё десять минут');
  assert.match(text(h), /Всего десять минут/); next(h);
  opt(h, 'Продолжу без таймера');
  assert.match(text(h), /Готово/);
  assert.deepEqual(recs(h), ['focus']);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('start: no strength for the task sends the person to a simple task', () => {
  const h = harness(); task(h, 'Сил на это');
  assert.match(text(h), /Выбери одно дело/);
});

test('start: too many tasks points to sorting them', () => {
  const h = harness(); h.startPractice('start');
  opt(h, 'Дел так много');
  assert.deepEqual(recs(h), ['order', 'dump']);
  h.click('#sheetBody [data-done]');
  assert.match(text(h), /Порядок в делах — тоже начало\./);
  assert.equal(h.errors.length, 0, String(h.errors));
});

const problem = h => {
  h.startPractice('problem');
  assert.match(text(h), /Шаг 1 из 5/);
  fill(h, 'Менять ли работу'); next(h);
  assert.match(text(h), /Можно ли с этим что-то сделать\?/);
  opt(h, 'Да, многое');
  assert.match(text(h), /Шаг 2 из 5/);
  h.input('[data-l="0"]', 'Остаться'); h.input('[data-l="1"]', 'Уйти'); h.input('[data-l="2"]', 'Взять отпуск'); next(h);
};

test('problem: pros and cons open one option at a time and the choice shows them', () => {
  const h = harness(); problem(h);
  assert.match(text(h), /Шаг 3 из 5/);
  const heads = [...body(h).querySelectorAll('[data-pc]')];
  assert.equal(heads.length, 3);
  assert.deepEqual(heads.map(b => b.getAttribute('aria-expanded')), ['true', 'false', 'false']);
  h.input('[data-p="0"]', 'стабильно'); h.input('[data-m="0"]', 'надоело');
  h.click('#sheetBody [data-pc="1"]');
  assert.deepEqual([...body(h).querySelectorAll('[data-pc]')].map(b => b.getAttribute('aria-expanded')), ['false', 'true', 'false']);
  assert(body(h).querySelector('#pcb0').hidden);
  assert(body(h).querySelector('.pc.filled'));
  h.input('[data-p="1"]', 'рост'); next(h);
  assert.match(text(h), /Шаг 4 из 5/);
  assert.match(text(h), /Плюсы: стабильно · Минусы: надоело/);
  assert.match(text(h), /Выбор не навсегда/);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('problem: the first step and date share a screen, the plan puts the step first and saves backup options', async () => {
  const h = harness(); problem(h);
  h.input('[data-p="1"]', 'рост'); h.input('[data-m="1"]', 'риск'); h.input('[data-p="2"]', 'отдых'); next(h);
  assert.match(body(h).querySelector('.voice-quote').textContent, /Менять ли работу/);
  opt(h, 'Уйти');
  assert.match(text(h), /Шаг 5 из 5/);
  assert.match(body(h).querySelector('.voice-quote').textContent, /Уйти/);
  fill(h, 'Обновить резюме');
  h.click('#sheetBody [data-w="1"]');
  assert.equal(body(h).querySelector('[data-w="1"]').getAttribute('aria-pressed'), 'true');
  next(h);
  assert.match(text(h), /Твой план/);
  const first = body(h).querySelector('.dp-step');
  assert.match(first.textContent, /Первый шаг · завтра/); assert.match(first.textContent, /Обновить резюме/);
  assert.equal(body(h).querySelector('.dp').firstElementChild, first);
  assert.match(body(h).querySelector('.dp-rest').textContent, /Менять ли работу/);
  assert.match(body(h).querySelector('.dp-rest').textContent, /Уйти/);
  assert.match(body(h).querySelector('.dp-alts summary').textContent, /ещё 2 варианта/);
  assert.equal(h.store.get('vdoh-decisions'), undefined);
  h.click('#sheetBody [data-save]');
  assert.deepEqual(raw(h, 'vdoh-decisions'), ['Проблема: Менять ли работу\nВариант: Уйти\nПлюсы: рост\nМинусы: риск\nПервый шаг: Обновить резюме\nКогда: Завтра\nЗапасные варианты: Остаться; Взять отпуск (плюсы: отдых)']);
  assert.equal(body(h).querySelector('[data-save]'), null);
  assert.match(text(h), /Сохранено в «Моё»/);
  h.click('#sheetBody [data-done]');
  assert.match(text(h), /План сохранён в «Моё»/);
  assert(body(h).querySelector('[data-mine-plan]'));
  assert.deepEqual(recs(h), ['start', 'focus']);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('problem: own date is accepted and the date is optional', () => {
  const h = harness(); problem(h);
  next(h); opt(h, 'Уйти'); fill(h, 'Позвонить');
  h.click('#sheetBody [data-w="own"]');
  assert.equal(body(h).querySelector('[data-when-own]').hidden, false);
  h.input('[data-when-own]', 'К пятнице');
  next(h);
  assert.match(body(h).querySelector('.dp-step').textContent, /Первый шаг · к пятнице/);
  const g = harness(); problem(g);
  next(g); opt(g, 'Уйти'); fill(g, 'Позвонить'); next(g);
  assert.equal(body(g).querySelector('.dp-step .dp-lab').textContent, 'Первый шаг');
  assert.equal(g.errors.length, 0, String(g.errors));
});

test('problem: leaving the plan without saving asks first and saves nothing', async () => {
  const h = harness(); problem(h);
  next(h); opt(h, 'Уйти'); fill(h, 'Позвонить'); h.click('#sheetBody [data-w="0"]'); next(h);
  h.click('#sheetBody [data-done]');
  await h.answer(true);
  assert.match(text(h), /План не сохранён/);
  assert.equal(h.store.get('vdoh-decisions'), undefined);
});

test('problem: "do the step now" opens the start practice with the step ready', () => {
  const h = harness(); problem(h);
  next(h); opt(h, 'Уйти'); fill(h, 'Обновить резюме'); h.click('#sheetBody [data-w="0"]'); next(h);
  h.click('#sheetBody [data-bridge]'); h.flush();
  assert.deepEqual(h.assigned, ['/praktiki/sdvinutsya-s-mesta/']);
  h.context.appTest.openPractice('start'); h.flush();
  assert.match(text(h), /Как начнём\?/);
  assert.match(text(h), /Шаг: Обновить резюме/);
  opt(h, 'Сразу начну');
  assert.match(text(h), /Начинай/); assert.match(body(h).querySelector('.kind-card').textContent, /Обновить резюме/);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('problem: a problem that cannot be acted on leads to practices for feelings, not a plan', () => {
  const h = harness(); h.startPractice('problem');
  fill(h, 'Болезнь близкого'); next(h);
  opt(h, 'Нет, от меня ничего не зависит');
  assert.match(text(h), /Здесь нужен не план/);
  assert.deepEqual(recs(h), ['circle', 'dump', 'scen']);
  h.click('#sheetBody [data-done]');
  assert.match(text(h), /Не всё нужно решать/);
  assert.equal(h.errors.length, 0, String(h.errors));
});

test('Моё lists saved plans and can remove them', () => {
  const h = mineHarness({ url: 'https://vdoh.test/moe/saved/decision_/', storage: { 'vdoh-decisions': JSON.stringify(['Проблема: Тест\nПервый шаг: Шаг']) } });
  const t = h.document.querySelector('#minePage').textContent;
  assert.match(t, /Проблема: Тест/);
  h.click('[data-remove="0"]');
  assert.deepEqual(raw(h, 'vdoh-decisions'), []);
});

test('finals of sorting practices offer the start practice', () => {
  const h = harness(); h.startPractice('dump'); h.input('#dumpField', 'A\nB'); next(h); h.click('#sheetBody [data-skip]');
  const kind = t => { [...body(h).querySelectorAll('[data-k]')].find(b => b.querySelector('b').textContent === t).click(); h.timed(); };
  kind('Подождать'); kind('Отпустить');
  h.click('#sheetBody [data-done]');
  assert.match(text(h), /Готово/);
  assert.deepEqual(recs(h), ['start']);
});

test('the sorting of tasks ends with a card for the start practice', () => {
  const h = harness(); h.startPractice('order'); h.input('#tsField', 'A\nB'); next(h);
  for (let i = 0; i < 2; i++) { h.click('#sheetBody [data-i="l"]'); h.click('#sheetBody [data-h="n"]'); next(h); }
  for (let i = 0; i < 6 && !/Матрица дел/.test(text(h)); i++) next(h);
  assert.match(text(h), /Матрица дел/);
  h.click('#sheetBody [data-done]');
  assert.match(text(h), /Готово/);
  assert.deepEqual(recs(h), ['start']);
});
