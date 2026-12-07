const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.join(__dirname, '../../site');
const source = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const version = Number(source.match(/vdoh-v(\d+)/)[1]);
const FILES = JSON.parse(source.match(/const FILES = (\{[^;]*\});/)[1]);
const ORIGIN = 'https://vdoh.test';
const fileOf = p => path.join(root, p.endsWith('/') ? `${p}index.html` : p);
const TYPES = { html: 'text/html; charset=UTF-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const typeOf = p => TYPES[(p.endsWith('/') ? 'x.html' : p).split('.').pop()] || 'application/octet-stream';
const hash = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);

function worker({ src = source, serve = {}, failJs = false, stores = new Map() } = {}) {
  const events = {}, requested = [], messages = [];
  let skip = false, online = true, reg = { installing: null, waiting: null };
  const key = req => new URL(typeof req === 'string' ? req : req.url, ORIGIN).href;
  const bare = href => { const u = new URL(href); return u.origin + u.pathname; };
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        async put(req, res) { store.set(key(req), res); },
        async match(req, opts = {}) {
          if (opts.ignoreSearch) { for (const [k, v] of store) if (bare(k) === bare(key(req))) return v.clone(); return undefined; }
          return store.get(key(req))?.clone();
        },
        async keys() { return [...store.keys()].map(url => ({ url })); },
        async delete(req) { return store.delete(key(req)); }
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); }
  };
  const fetch = async req => {
    const url = new URL(key(req));
    requested.push(url.pathname + url.search);
    if (!online) throw new TypeError('offline');
    const p = url.pathname;
    if (failJs && p.startsWith('/js/')) return new Response('', { status: 500 });
    if (typeof serve[p] === 'number') return new Response('', { status: serve[p] });
    if (serve[p] !== undefined) return new Response(serve[p], { headers: { 'Content-Type': typeOf(p) } });
    const file = fileOf(p);
    if (!fs.existsSync(file)) return new Response('missing', { status: 404 });
    return new Response(fs.readFileSync(file), { headers: { 'Content-Type': typeOf(p) } });
  };
  const client = { postMessage(m) { messages.push({ ...m }); } };
  const context = { URL, Response, Promise, Date, Number, String, Object, Set, Uint8Array, JSON, crypto: globalThis.crypto, caches, fetch, location: { origin: ORIGIN },
    self: { addEventListener(type, fn) { events[type] = fn; }, async skipWaiting() { skip = true; }, clients: { async claim() {}, async matchAll() { return [client]; } }, get registration() { return reg; } } };
  vm.createContext(context); vm.runInContext(src, context);
  const event = async (type, extra = {}) => { let promise; events[type]({ ...extra, waitUntil(p) { promise = p; } }); return promise; };
  const get = async (pathname, mode = 'navigate', headers = {}) => {
    let response;
    events.fetch({ request: { method: 'GET', url: key(pathname), mode, headers: new Headers(headers) }, respondWith(p) { response = p; } });
    return response;
  };
  const store = () => stores.get('vdoh-files');
  const has = p => store().has(`${ORIGIN}${p}?h=${FILES[p][0]}`);
  return { caches, stores, requested, messages, event, get, store, has, sync: () => event('message', { data: { type: 'vdoh-sync' } }),
    offline() { online = false; }, online() { online = true; }, set registration(r) { reg = r; }, get skipped() { return skip; } };
}
const text = async res => (await res).text();
const settle = () => new Promise(r => setImmediate(r));
const SHELL = p => p === '/' || p === '/manifest.json' || /^\/(css|fonts)\//.test(p) || /^\/js\/(app|data|audio|exercises|header)\.js$/.test(p) || /^\/(icon-\d+|apple-touch-icon)\.png$/.test(p);

test('the manifest lists every published file with its real hash and size, and nothing that is not deployed', () => {
  const rules = fs.readFileSync(path.join(__dirname, '../deploy.filter'), 'utf8');
  for (const [p, [h, size]] of Object.entries(FILES)) {
    const buf = fs.readFileSync(fileOf(p));
    assert.equal(hash(buf), h, p);
    assert.equal(buf.length, size, p);
    assert.ok(!rules.includes(`- ${p}\n`), p);
  }
  for (const p of ['/', '/js/app.js', '/js/sos-page.js', '/js/breath-page.js', '/css/style.css', '/manifest.json', '/icon-512.png', '/esli-nakrylo/', '/praktiki/dlinnyj-vydoh/', '/moe/', '/fonts/onest-cyrillic-400-normal.woff2', '/img/warmup/cat-done.svg', '/audio/rain-2.mp3']) assert.ok(FILES[p], p);
  for (const f of fs.readdirSync(path.join(root, 'img/exercises'))) assert.ok(FILES[`/img/exercises/${f}`], f);
  for (const f of fs.readdirSync(path.join(root, 'audio'))) assert.ok(FILES[`/audio/${f}`], f);
  for (const gone of ['entry', 'practice-page', 'start-screen', 'exercise-engine']) assert.equal(FILES[`/js/${gone}.js`], undefined, gone);
  assert.ok(!Object.keys(FILES).some(p => p.startsWith('/img/og') || p === '/sw.js' || p.endsWith('.html')));
});

test('install is light: only the home shell, fonts and icons; pages, pictures and sounds wait', async () => {
  const w = worker(); await w.event('install');
  assert.equal(w.skipped, true);
  for (const p of Object.keys(FILES)) assert.equal(w.has(p), SHELL(p), p);
  const shell = Object.keys(FILES).filter(SHELL);
  assert.ok(shell.reduce((n, p) => n + FILES[p][1], 0) < 1.2 * 1048576);
  assert.deepEqual([...w.stores.keys()], ['vdoh-files']);
  w.offline();
  assert.equal(await text(w.get('/index.html')), fs.readFileSync(fileOf('/'), 'utf8'));
  assert.equal((await w.get(`/js/app.js?v=${version}`, 'cors')).headers.get('Content-Type'), 'text/javascript');
});

test('a browser tab keeps the pages and pictures it visited', async () => {
  const w = worker(); await w.event('install'); await w.event('activate');
  await w.get('/praktiki/dlinnyj-vydoh/');
  await w.get(`/js/breath-page.js?v=${version}`, 'cors');
  await w.get('/img/focus/cat-sit.svg', 'no-cors');
  w.offline();
  assert.equal(await text(w.get('/praktiki/dlinnyj-vydoh/')), fs.readFileSync(fileOf('/praktiki/dlinnyj-vydoh/'), 'utf8'));
  assert.equal(await text(w.get(`/js/breath-page.js?v=${version}`, 'cors')), fs.readFileSync(fileOf('/js/breath-page.js'), 'utf8'));
  assert.equal(await text(w.get('/img/focus/cat-sit.svg', 'no-cors')), fs.readFileSync(fileOf('/img/focus/cat-sit.svg'), 'utf8'));
  assert.equal(await text(w.get('/praktiki/rastyazhka/')), fs.readFileSync(fileOf('/'), 'utf8'));
});

test('failed required core download does not activate a partial new version', async () => {
  const w = worker({ failJs: true });
  await assert.rejects(w.event('install'));
  assert.equal(w.skipped, false);
});

test('a file that differs from the manifest only in transfer details is still stored', async () => {
  const crlf = fs.readFileSync(fileOf('/manifest.json'), 'utf8').replace(/\n/g, '\r\n');
  const w = worker({ serve: { '/manifest.json': crlf } }); await w.event('install');
  assert.equal(w.skipped, true);
  assert.ok(w.has('/manifest.json'));
  w.offline();
  assert.equal(await text(w.get('/manifest.json', 'cors')), crlf);
});

test('uncached known nested page falls back to the root shell; unknown URL never does', async () => {
  const w = worker(); await w.event('install'); await w.event('activate');
  w.offline();
  assert.equal(await text(w.get('/praktiki/dlinnyj-vydoh/')), fs.readFileSync(fileOf('/'), 'utf8'));
  assert.equal(await text(w.get('/moe/diary/2026-11-16/')), fs.readFileSync(fileOf('/'), 'utf8'));
  w.online(); await w.get('/moe/'); w.offline();
  assert.equal(await text(w.get('/moe/diary/2026-11-16/')), fs.readFileSync(fileOf('/moe/'), 'utf8'));
  assert.equal((await w.get('/missing/')).type, 'error');
});

test('a server 404 stays 404 instead of becoming the home page', async () => {
  const w = worker(); await w.event('install');
  assert.equal((await w.get('/missing/')).status, 404);
});

test('versioned assets come from the cache for the current version and never fall forward to an older copy', async () => {
  const w = worker(); await w.event('install'); await w.event('activate'); await w.sync(); w.offline();
  const before = w.requested.length;
  assert.equal(await text(w.get(`/js/app.js?v=${version}`, 'cors')), fs.readFileSync(fileOf('/js/app.js'), 'utf8'));
  assert.equal(await text(w.get(`/img/exercises/x1.svg?v=${version}`, 'no-cors')), fs.readFileSync(fileOf('/img/exercises/x1.svg'), 'utf8'));
  await assert.rejects(w.get(`/js/app.js?v=${version + 1}`, 'cors'), /offline/);
  assert.equal(w.requested.length, before + 1);
});

test('only known files with a full answer are stored from the network', async () => {
  const w = worker({ serve: { '/stati/': 500 } }); await w.event('install');
  await w.get('/praktiki/');
  await w.get('/stati/');
  await w.get('/missing/');
  assert.ok(w.has('/praktiki/'));
  assert.ok(!w.has('/stati/'));
  assert.ok(![...w.store().keys()].some(k => k.includes('/missing/')));
});

test('audio is cached on first full use in the same store and is served offline', async () => {
  const w = worker(); await w.event('install'); await w.event('activate');
  assert.ok(!w.has('/audio/rain-2.mp3'));
  const full = fs.readFileSync(fileOf('/audio/rain-2.mp3'));
  assert.equal((await (await w.get('/audio/rain-2.mp3', 'cors')).arrayBuffer()).byteLength, full.length);
  await settle();
  assert.ok(w.has('/audio/rain-2.mp3'));
  w.offline();
  assert.equal((await (await w.get('/audio/rain-2.mp3', 'cors')).arrayBuffer()).byteLength, full.length);
  await w.event('activate');
  assert.ok(w.has('/audio/rain-2.mp3'));
});

test('cached audio answers range requests with 206 and exact bytes', async () => {
  const w = worker(); await w.event('install'); await w.sync(); w.offline();
  const full = fs.readFileSync(fileOf('/audio/sea-2.mp3')), size = full.length;
  const part = async range => w.get('/audio/sea-2.mp3', 'no-cors', { Range: range });
  let r = await part('bytes=0-1');
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('Content-Range'), `bytes 0-1/${size}`);
  assert.equal(r.headers.get('Content-Length'), '2');
  assert.equal(r.headers.get('Content-Type'), 'audio/mpeg');
  assert.deepEqual(Buffer.from(await r.arrayBuffer()), full.subarray(0, 2));
  r = await part('bytes=100-');
  assert.equal(r.headers.get('Content-Range'), `bytes 100-${size - 1}/${size}`);
  assert.equal((await r.arrayBuffer()).byteLength, size - 100);
  r = await part('bytes=-10');
  assert.deepEqual(Buffer.from(await r.arrayBuffer()), full.subarray(size - 10));
  r = await part(`bytes=${size - 5}-${size + 50}`);
  assert.equal(r.headers.get('Content-Range'), `bytes ${size - 5}-${size - 1}/${size}`);
  r = await part(`bytes=${size}-`);
  assert.equal(r.status, 416);
  assert.equal(r.headers.get('Content-Range'), `bytes */${size}`);
  r = await w.get('/audio/sea-2.mp3', 'no-cors');
  assert.equal(r.status, 200);
  assert.equal((await r.arrayBuffer()).byteLength, size);
});

test('a range request for uncached audio goes to the network and is not stored', async () => {
  const w = worker(); await w.event('install');
  await w.get('/audio/birds-2.mp3', 'no-cors', { Range: 'bytes=0-' });
  await settle();
  assert.ok(!w.has('/audio/birds-2.mp3'));
});

test('the installed app downloads everything on request and reports progress in bytes', async () => {
  const w = worker(); await w.event('install'); await w.event('activate');
  const all = Object.values(FILES).reduce((s, [, n]) => s + n, 0);
  w.messages.length = 0;
  const before = w.requested.length;
  await Promise.all([w.sync(), w.sync()]);
  for (const p of Object.keys(FILES)) assert.ok(w.has(p), p);
  assert.deepEqual(w.requested.slice(before).sort(), Object.keys(FILES).filter(p => !SHELL(p)).sort());
  assert.ok(w.messages.every(m => m.type === 'vdoh-sync' && m.all === all && m.have <= all));
  assert.ok(w.messages.every((m, i) => i === 0 || m.have >= w.messages[i - 1].have));
  assert.equal(w.messages[0].state, 'run');
  assert.deepEqual(w.messages.at(-1), { type: 'vdoh-sync', state: 'done', have: all, all });
  w.messages.length = 0;
  const again = w.requested.length;
  await w.sync();
  assert.equal(w.requested.length, again);
  assert.equal(w.messages.at(-1).state, 'done');
  w.offline();
  assert.equal((await (await w.get('/audio/train-2.mp3', 'cors')).arrayBuffer()).byteLength, FILES['/audio/train-2.mp3'][1]);
});

test('a lost connection stops the download and the next request resumes it', async () => {
  const w = worker(); await w.event('install'); await w.event('activate');
  w.offline();
  await w.sync();
  assert.equal(w.messages.at(-1).state, 'offline');
  assert.ok(w.messages.at(-1).have < w.messages.at(-1).all);
  w.online();
  await w.sync();
  assert.equal(w.messages.at(-1).state, 'done');
});

test('a file the server fails to give is reported and retried next time', async () => {
  const w = worker({ serve: { '/audio/river-2.mp3': 500 } }); await w.event('install'); await w.event('activate');
  await w.sync();
  assert.equal(w.messages.at(-1).state, 'partial');
  assert.ok(!w.has('/audio/river-2.mp3'));
  assert.ok(w.has('/audio/sea-2.mp3'));
});

test('an update downloads only changed files, prunes stale ones and keeps the previous version for open pages', async () => {
  const stores = new Map();
  const a = worker({ stores }); await a.event('install'); await a.event('activate'); await a.sync();
  const changed = 'console.log("next")';
  const nextFiles = { ...FILES, '/js/sos-page.js': [hash(Buffer.from(changed)), changed.length], '/js/header.js': [hash(Buffer.from(changed)), changed.length] };
  delete nextFiles['/img/focus/cat-sleep.svg'];
  const nextSource = source.replace(`vdoh-v${version}`, `vdoh-v${version + 1}`).replace(/const FILES = \{[^;]*\};/, `const FILES = ${JSON.stringify(nextFiles)};`);
  const b = worker({ stores, src: nextSource, serve: { '/js/sos-page.js': changed, '/js/header.js': changed } });
  await b.event('install');
  assert.deepEqual(b.requested, ['/js/header.js']);
  await b.event('activate');
  await b.sync();
  assert.deepEqual(b.requested, ['/js/header.js', '/js/sos-page.js']);
  const keys = [...stores.get('vdoh-files').keys()];
  assert.ok(keys.includes(`${ORIGIN}/js/sos-page.js?h=${FILES['/js/sos-page.js'][0]}`));
  assert.ok(keys.includes(`${ORIGIN}/js/sos-page.js?h=${nextFiles['/js/sos-page.js'][0]}`));
  assert.ok(keys.includes(`${ORIGIN}/img/focus/cat-sleep.svg?h=${FILES['/img/focus/cat-sleep.svg'][0]}`));
  b.offline();
  assert.equal(await text(b.get(`/js/sos-page.js?v=${version + 1}`, 'cors')), changed);
  assert.equal(await text(b.get(`/js/sos-page.js?v=${version}`, 'cors')), fs.readFileSync(fileOf('/js/sos-page.js'), 'utf8'));
  const third = source.replace(`vdoh-v${version}`, `vdoh-v${version + 2}`).replace(/const FILES = \{[^;]*\};/, `const FILES = ${JSON.stringify(nextFiles)};`);
  const c = worker({ stores, src: third });
  await c.event('install'); await c.event('activate');
  const left = [...stores.get('vdoh-files').keys()];
  assert.ok(!left.includes(`${ORIGIN}/js/sos-page.js?h=${FILES['/js/sos-page.js'][0]}`));
  assert.ok(!left.includes(`${ORIGIN}/img/focus/cat-sleep.svg?h=${FILES['/img/focus/cat-sleep.svg'][0]}`));
  assert.equal(c.requested.length, 0);
});

test('migration from the old per-version caches reuses matching files without the network', async () => {
  const stores = new Map();
  const legacy = new Map(), audio = new Map();
  const old = version - 1;
  for (const p of Object.keys(FILES)) {
    if (p.startsWith('/audio/')) continue;
    const versioned = /\.(js|css)$/.test(p) || /^\/(img\/exercises|img\/warmup|icon-|apple-touch)/.test(p);
    const body = p === '/js/app.js' ? 'old app' : fs.readFileSync(fileOf(p));
    legacy.set(`${ORIGIN}${p}${versioned ? `?v=${old}` : ''}`, new Response(body, { headers: { 'Content-Type': typeOf(p) } }));
  }
  audio.set(`${ORIGIN}/audio/rain-2.mp3`, new Response(fs.readFileSync(fileOf('/audio/rain-2.mp3')), { headers: { 'Content-Type': 'audio/mpeg' } }));
  stores.set(`vdoh-v${old - 1}`, new Map());
  stores.set(`vdoh-v${old}`, legacy);
  stores.set('vdoh-audio', audio);
  stores.set('other-app', new Map());
  const w = worker({ stores });
  await w.event('install');
  assert.deepEqual(w.requested, ['/js/app.js']);
  assert.ok(w.has('/audio/rain-2.mp3'));
  await w.event('activate');
  assert.deepEqual([...stores.keys()].sort(), ['other-app', `vdoh-v${old}`, 'vdoh-files'].sort());
  w.offline();
  assert.equal(await text(w.get(`/js/app.js?v=${old}`, 'cors')), 'old app');
  assert.equal(await text(w.get(`/js/app.js?v=${version}`, 'cors')), fs.readFileSync(fileOf('/js/app.js'), 'utf8'));
  w.online();
  const before = w.requested.length;
  await w.sync();
  assert.deepEqual(w.requested.slice(before).sort(), Object.keys(FILES).filter(p => p.startsWith('/audio/') && p !== '/audio/rain-2.mp3').sort());
  const next = source.replace(`vdoh-v${version}`, `vdoh-v${version + 1}`);
  const n = worker({ stores, src: next });
  await n.event('install'); await n.event('activate');
  assert.deepEqual([...stores.keys()].sort(), ['other-app', 'vdoh-files']);
});

test('pruning waits while a newer worker is being installed', async () => {
  const w = worker(); await w.event('install'); await w.event('activate');
  w.store().set(`${ORIGIN}/js/app.js?h=fromnewerworker1`, new Response('x'));
  w.registration = { installing: {}, waiting: null };
  await w.sync();
  assert.ok(w.store().has(`${ORIGIN}/js/app.js?h=fromnewerworker1`));
  w.registration = { installing: null, waiting: null };
  await w.sync();
  assert.ok(!w.store().has(`${ORIGIN}/js/app.js?h=fromnewerworker1`));
});
