const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/app-dom.cjs');

const settle = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const signal = (h, prompt, userChoice = Promise.resolve({ outcome: 'dismissed' })) => {
  const event = new h.context.window.Event('beforeinstallprompt', { cancelable: true });
  event.prompt = prompt;
  event.userChoice = userChoice;
  h.context.window.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
};
const toast = h => h.document.querySelector('#toast').textContent;

test('install buttons invoke the native prompt immediately and only once while a choice is pending', async () => {
  const h = harness();
  let calls = 0, choose;
  const choice = new Promise(resolve => { choose = resolve; });
  signal(h, () => { calls++; return Promise.resolve(); }, choice);
  h.click('.js-install');
  assert.equal(calls, 1);
  assert.equal(toast(h), '');
  h.document.querySelectorAll('.js-install')[1].click();
  assert.equal(calls, 1);
  assert.equal(toast(h), '');
  choose({ outcome: 'dismissed' });
  await settle();
  assert.equal(toast(h), '');
  h.click('.js-install');
  assert.equal(calls, 1);
  assert.match(toast(h), /Открой меню браузера/);
});

test('a new native prompt is retained if it arrives while the previous choice is pending', async () => {
  const h = harness();
  let choose, second = 0;
  signal(h, () => Promise.resolve(), new Promise(resolve => { choose = resolve; }));
  h.click('.js-install');
  signal(h, () => { second++; return Promise.resolve(); });
  choose({ outcome: 'dismissed' });
  await settle();
  h.click('.js-install');
  assert.equal(second, 1);
  await settle();
  assert.equal(toast(h), '');
});

test('native prompt failures show the existing manual instructions without an unhandled rejection', async () => {
  for (const prompt of [() => { throw Error('blocked'); }, () => Promise.reject(Error('blocked'))]) {
    const h = harness();
    signal(h, prompt);
    h.click('.js-install');
    await settle();
    assert.match(toast(h), /Открой меню браузера/);
    assert.equal(h.errors.length, 0);
  }
});

test('without a native prompt the button keeps the platform-specific instructions', () => {
  const h = harness();
  h.context.navigator.userAgent = 'iPhone';
  h.click('.js-install');
  assert.match(toast(h), /В Safari нажми/);
  h.context.navigator.userAgent = 'Android';
  h.click('.js-install');
  assert.match(toast(h), /Открой меню браузера/);
});

test('already running as an app does not open a native prompt or installation instructions', () => {
  for (const ios of [false, true]) {
    const h = harness();
    let calls = 0;
    signal(h, () => { calls++; return Promise.resolve(); });
    if (ios) h.context.navigator.standalone = true;
    else h.context.matchMedia = q => ({ matches: q === '(display-mode: standalone)' });
    h.click('.js-install');
    assert.equal(calls, 0);
    assert.equal(toast(h), '«Вдох» уже открыт как приложение.');
  }
});

test('appinstalled clears the deferred event and reports successful installation', () => {
  const h = harness();
  let calls = 0;
  signal(h, () => { calls++; return Promise.resolve(); });
  h.context.window.dispatchEvent(new h.context.window.Event('appinstalled'));
  assert.equal(toast(h), '«Вдох» установлен. Его можно открыть с главного экрана.');
  h.click('.js-install');
  assert.equal(calls, 0);
});

const note = h => h.document.querySelector('.install-note');

test('install note appears once after the delay when a native prompt is available', () => {
  const h = harness();
  assert.equal(note(h), null);
  signal(h, () => Promise.resolve());
  h.timed();
  assert.ok(note(h));
  assert.equal(note(h).querySelector('p').textContent, 'Установи «Вдох» как приложение: он будет под рукой, когда понадобится. Даже без интернета.');
  assert.deepEqual([...note(h).querySelectorAll('button')].map(b => b.textContent), ['Установить', 'Не сейчас']);
  h.frame(); h.frame();
  assert.ok(note(h).classList.contains('show'));
  h.click('.install-note .toast-btn');
  h.timed();
  assert.equal(note(h), null);
  assert.equal(h.context.localStorage.getItem('vdoh-install-seen'), '1');
});

test('install note button starts the native prompt and remembers the choice', () => {
  const h = harness();
  let calls = 0;
  signal(h, () => { calls++; return Promise.resolve(); });
  h.timed();
  h.click('.install-note .install-go');
  assert.equal(calls, 1);
  assert.equal(h.context.localStorage.getItem('vdoh-install-seen'), '1');
});

test('install note stays hidden when seen, running as app, without a prompt, or off the main page', () => {
  const seen = harness({ storage: { 'vdoh-install-seen': '1' } });
  signal(seen, () => Promise.resolve());
  seen.timed();
  assert.equal(note(seen), null);

  const bare = harness();
  bare.timed();
  assert.equal(note(bare), null);

  const app = harness();
  app.context.matchMedia = q => ({ matches: q === '(display-mode: standalone)' });
  signal(app, () => Promise.resolve());
  app.timed();
  assert.equal(note(app), null);

  const page = harness({ url: 'https://vdoh.test/praktiki/dlinnyj-vydoh/' });
  signal(page, () => Promise.resolve());
  page.timed();
  assert.equal(note(page), null);
});

test('install note on iOS shows without a native prompt and explains installation', () => {
  const h = harness();
  h.context.navigator.userAgent = 'iPhone';
  h.timed();
  assert.ok(note(h));
  h.click('.install-note .install-go');
  assert.match(toast(h), /Поделиться/);
  assert.equal(h.context.localStorage.getItem('vdoh-install-seen'), '1');
});

test('crisis block keeps the heading and lead visible and folds the rest under «Подробнее»', () => {
  const h = harness();
  const more = h.document.querySelector('#help > details.crisis-more');
  assert.ok(more);
  assert.equal(more.hasAttribute('open'), false);
  assert.equal(more.querySelector('summary').textContent, 'Подробнее');
  assert.equal(more.querySelectorAll('.contacts a').length, 6);
  assert.match(h.document.querySelector('#help > p').textContent, /звони 112\.$/);
  assert.equal([...h.document.querySelectorAll('#help > *')].filter(e => !['H2', 'P', 'DETAILS'].includes(e.tagName)).length, 0);
});

test('every way to the help block opens the folded part', () => {
  const menu = harness();
  menu.click('.menu-foot a[href="#help"]');
  assert.equal(menu.document.querySelector('#helpMore').open, true);

  const hash = harness({ url: 'https://vdoh.test/#help' });
  hash.context.window.dispatchEvent(new hash.context.window.Event('hashchange'));
  assert.equal(hash.document.querySelector('#helpMore').open, true);
});
