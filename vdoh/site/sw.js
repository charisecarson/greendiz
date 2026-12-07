const VERSION = 'vdoh-v296';
const V = VERSION.replace('vdoh-v', '');
const STORE = 'vdoh-files';
const META = '/__vdoh/meta.json';
const FILES = {"/":["7b19987718c87d68",45348],"/manifest.json":["58884eafbd0f4901",886],"/icon-192.png":["e8ff29b344cd49e9",6590],"/icon-512.png":["6dafdd91d964f558",18556],"/apple-touch-icon.png":["5f053c5b6adb5841",6090],"/css/style.css":["1eb892c932c00fa8",181603],"/js/app.js":["ef1b10c6e7080820",118212],"/js/audio.js":["095061841ebcd0eb",14499],"/js/breath-page.js":["3b17f82fa1dcd2b1",85180],"/js/data.js":["15d10e054ea5b691",218518],"/js/exercises.js":["1122b506b3331c13",55029],"/js/flow-page.js":["b9e174faeb896f54",533908],"/js/header.js":["35bb0649c5b28493",8219],"/js/light-page.js":["716f89010b3aa84a",219508],"/js/mine-page.js":["059916d0a64867f7",237730],"/js/praktiki-page.js":["7d4f4face6936338",116884],"/js/sos-page.js":["db87caf66e794b08",290],"/js/store-page.js":["a8715565db8ba793",195620],"/js/test-page.js":["66db31bc2a217d40",92823],"/js/testy-page.js":["a6167a4fb3a47517",2571],"/fonts/caveat-cyrillic-500-normal.woff2":["ed844cb340f01653",45464],"/fonts/caveat-latin-500-normal.woff2":["edbfb1a768829d4e",50904],"/fonts/lora-cyrillic-400-italic.woff2":["aaeb039ba0ecdbc7",12512],"/fonts/lora-cyrillic-500-normal.woff2":["b1693c55066ecf7c",11916],"/fonts/lora-latin-400-italic.woff2":["723cc14fe86bc9fa",22756],"/fonts/lora-latin-500-normal.woff2":["03bcdff46fdcba05",21900],"/fonts/onest-cyrillic-400-normal.woff2":["51adb4c8c5dc00b8",6680],"/fonts/onest-cyrillic-500-normal.woff2":["a345dcbda6c18991",6868],"/fonts/onest-latin-400-normal.woff2":["93dfb945d217bb54",14748],"/fonts/onest-latin-500-normal.woff2":["83c1e1616618edcb",15348],"/img/exercises/1a-0.svg":["1413853256491801",18857],"/img/exercises/1a-1.svg":["2b84ff38d9cd4c46",18707],"/img/exercises/2-0.svg":["c53f9e872cd6b6cc",30446],"/img/exercises/2-1.svg":["fcb875af89cdedd8",29738],"/img/exercises/3-0.svg":["df72616e1f5e707f",17062],"/img/exercises/3-1.svg":["490b40b0fc591242",17160],"/img/exercises/3-2.svg":["fb110b8a2b42e5f1",17345],"/img/exercises/3-3.svg":["f2a32f8b4f81f8e9",17265],"/img/exercises/3-4.svg":["0ef212a44f92a2cc",16852],"/img/exercises/3-5.svg":["0ac9b4431a8e2259",17103],"/img/exercises/3-6.svg":["32ca22cdb76a3ad5",16777],"/img/exercises/3-7.svg":["28233fdb10785084",17779],"/img/exercises/4a-0.svg":["a7e9229a5f772a39",19090],"/img/exercises/4a-1.svg":["941d207185b47592",20154],"/img/exercises/abd1.svg":["651f1d1412496e5d",15516],"/img/exercises/abd2.svg":["8f2dc4b598c04e87",17047],"/img/exercises/abd3.svg":["b99bb47547f1a104",15513],"/img/exercises/abd4.svg":["7979ca6f2bc530c0",17035],"/img/exercises/ar1.svg":["131af9c116cdbc28",11464],"/img/exercises/bb.svg":["387df631160183ef",4400],"/img/exercises/bcv2.svg":["4ad5fea5f86c01ab",6810],"/img/exercises/bfv2.svg":["a953fafa0f9d5e05",14923],"/img/exercises/bk1.svg":["95163389862e1123",33793],"/img/exercises/bk2.svg":["033283e69e01f8ae",33738],"/img/exercises/br.svg":["0628f1d10fd3c4e2",17692],"/img/exercises/brm.svg":["bfd4e9b97e6eef3d",18091],"/img/exercises/brs.svg":["ff0cc6d6db72db12",9978],"/img/exercises/brsm2.svg":["a3635fa8ee7bf397",10466],"/img/exercises/cbv2.svg":["9f2abe07d5d1898b",5725],"/img/exercises/cc1.svg":["50ad947d9012bc3b",17809],"/img/exercises/cc2.svg":["0011fb1a809dbaff",15196],"/img/exercises/clf1.svg":["4a9f5029dcf3795b",24121],"/img/exercises/clf2.svg":["94a7b4587e3cab1a",24596],"/img/exercises/clfs.svg":["a1662150a2d60a51",19294],"/img/exercises/ct1.svg":["dd3c7ea5cf2899c7",7029],"/img/exercises/ct2.svg":["456bd4802077b796",5967],"/img/exercises/eq1.svg":["662895e00e14da02",18156],"/img/exercises/eq2.svg":["f1e7f38814758d6a",17788],"/img/exercises/f1.svg":["91b8302f20b2866b",25632],"/img/exercises/f2.svg":["3f685068186cdc77",38981],"/img/exercises/f4k1.svg":["20e2ed5d14188e01",23158],"/img/exercises/f4k2.svg":["0e4e63ff1d238111",11837],"/img/exercises/fe1.svg":["056631e13c07d2ab",19940],"/img/exercises/fe2.svg":["e4600aa7eac04dc8",21864],"/img/exercises/ff.svg":["8987ca08c3d84949",13715],"/img/exercises/ff1.svg":["7a576a2858f06d39",18421],"/img/exercises/ftv1.svg":["1c20937cddbc90c7",5774],"/img/exercises/ftv2.svg":["7e79b3521ffa2dcd",5757],"/img/exercises/fwv2.svg":["8f3011adee86fa5c",6664],"/img/exercises/hd1.svg":["3adf3b851c9dfc53",16976],"/img/exercises/hd2.svg":["64dba5d0d6a9ba5a",16907],"/img/exercises/hf1.svg":["49d587b3cffe1317",16040],"/img/exercises/hf2.svg":["14f173ba4b88012d",15056],"/img/exercises/hmk1.svg":["6cd74bd25cc27ce7",15596],"/img/exercises/hmk2.svg":["0b01da3798398057",15604],"/img/exercises/hp1.svg":["f235f07c57814d49",22215],"/img/exercises/hp2.svg":["de30119275ff1375",19928],"/img/exercises/kcv2.svg":["0a1732301d986fb3",8834],"/img/exercises/kev1.svg":["9ff2187014030134",16867],"/img/exercises/kev2.svg":["aa49c0312e67c7c9",18073],"/img/exercises/kev4b.svg":["16e18e4065dd40c9",18072],"/img/exercises/kn1.svg":["94ef026a809cb5c4",23595],"/img/exercises/kn2.svg":["618d0abf6b72eb16",24291],"/img/exercises/kn3.svg":["94ef026a809cb5c4",23595],"/img/exercises/kn4.svg":["8310cb516b61efad",26023],"/img/exercises/lgb1.svg":["eadc1c640922545b",11752],"/img/exercises/lgb2.svg":["b44fffd8245a63c5",13268],"/img/exercises/lgf1.svg":["ffd3668ff0419cf9",11747],"/img/exercises/lgf2.svg":["68f4b4238809c2aa",12634],"/img/exercises/lmk1.svg":["4bbc2f8e2835f99b",9564],"/img/exercises/lmk2.svg":["8c65752181d940f9",6751],"/img/exercises/lu1.svg":["0fa5fff1df077819",15486],"/img/exercises/lu2.svg":["006ac1dd733bac25",15494],"/img/exercises/lv1.svg":["e39f13d31a871772",9454],"/img/exercises/lv3.svg":["051be5f92961000b",6641],"/img/exercises/lvs.svg":["72b702d70becf7fa",10717],"/img/exercises/lx1.svg":["e1830b5c95c0dfe4",8179],"/img/exercises/lx2.svg":["dfef739c4ec50f91",7486],"/img/exercises/lx3.svg":["e1830b5c95c0dfe4",8179],"/img/exercises/lx4.svg":["a6b052dee992eb06",6852],"/img/exercises/mrv1.svg":["ee56027d7ce66add",18602],"/img/exercises/mrv2.svg":["2ab3ed413973761c",20844],"/img/exercises/n1.svg":["06398456f8b0530a",21539],"/img/exercises/n2.svg":["2e5d6b6d18b2abd9",19632],"/img/exercises/nk1.svg":["b99f058303679e92",12507],"/img/exercises/nk2.svg":["05f2902d546fe8c7",12450],"/img/exercises/nk3.svg":["a2c8b7a90f655622",12761],"/img/exercises/nk4.svg":["b2fee64f20194d83",12515],"/img/exercises/ns1.svg":["e3e6782119cf66b6",12851],"/img/exercises/ns2.svg":["3158581aae560c6d",12823],"/img/exercises/rnv1.svg":["9671124ba7881c69",7622],"/img/exercises/rnv2.svg":["085edcb8fe2d3488",6822],"/img/exercises/sh1.svg":["0d2cdb20a25a0bb2",20463],"/img/exercises/sh2.svg":["adf91d824d2073eb",20880],"/img/exercises/shk1.svg":["1b77f66f7236fbd7",18020],"/img/exercises/shk2.svg":["0258af8795b15591",18862],"/img/exercises/shs1.svg":["806ed44aee21f9c3",12272],"/img/exercises/shs2.svg":["01bed8f8557e8ca4",12271],"/img/exercises/sl1.svg":["45f228225701bf8d",18500],"/img/exercises/sl2.svg":["13a4c35dd2fbe660",17837],"/img/exercises/sq3.svg":["c413306ba6dfd8ba",15120],"/img/exercises/sq4.svg":["9e904da1dccc5f38",17005],"/img/exercises/ssv1.svg":["aa8d667e7a3d42cf",10488],"/img/exercises/ssv2.svg":["224f7e69a24e8db2",10449],"/img/exercises/sw1.svg":["dbd6e14cf36154d8",6956],"/img/exercises/sw2.svg":["a3d89df1f1e6b424",7244],"/img/exercises/sw3.svg":["e04e99b003b51e73",7715],"/img/exercises/sw4.svg":["92ec14f847e1528d",7275],"/img/exercises/tcv1.svg":["5fc85171a2d5c22e",27043],"/img/exercises/tcv2.svg":["4756f7c1e1fb7fce",27477],"/img/exercises/tcvs.svg":["ab587aa9ef9c637f",25688],"/img/exercises/tr1.svg":["f5cd82a126bdaa4c",7728],"/img/exercises/tr2.svg":["4950f8f3b4705d07",7758],"/img/exercises/trs1.svg":["c52a163a8ee03b0f",8000],"/img/exercises/trs2.svg":["2c78b8322feefd51",8013],"/img/exercises/trv1.svg":["85e464256196dac6",23471],"/img/exercises/trv2.svg":["c2b7e04261224529",23442],"/img/exercises/tw3.svg":["048aa6156a7764f8",10661],"/img/exercises/tw4.svg":["fad2263c78b638bb",10785],"/img/exercises/twv1.svg":["a48ae0fee8a61eb4",9454],"/img/exercises/twv2.svg":["c7184d0a64bba731",6547],"/img/exercises/ub3.svg":["971fb948159f2a21",17249],"/img/exercises/ub4.svg":["44836b595c67cac2",19087],"/img/exercises/up1.svg":["b048f85534e39dc7",17844],"/img/exercises/up2.svg":["72b0d03069817d39",17066],"/img/exercises/up3.svg":["e6f5108e4fc0c49e",17134],"/img/exercises/wf1.svg":["51391851bba44baa",10153],"/img/exercises/wf2.svg":["1473eb7a2f30513b",11962],"/img/exercises/wp1.svg":["fb9c5ccff226d1d4",6027],"/img/exercises/wp2.svg":["ce9846c78dd29078",6252],"/img/exercises/wr1.svg":["4f24e3a82bcb3248",9105],"/img/exercises/wr2.svg":["89f7f3ad718e2273",10104],"/img/exercises/wrs1.svg":["2721fff27e370d2c",8660],"/img/exercises/wrs2.svg":["14d55cb71e8073de",7923],"/img/exercises/x1.svg":["ffc04f91427a967b",23843],"/img/exercises/x2.svg":["3f50a4d175ea72ef",23792],"/img/focus/cat-sit.svg":["7c49bc41b7fb9456",10501],"/img/focus/cat-sleep.svg":["7ce0147bceab1edc",6186],"/img/focus/cat-stretch.svg":["7503f863793a19bb",9298],"/img/warmup/cat-done.svg":["9445bed5fcd6a13b",31287],"/audio/birds-2.mp3":["9966bce5fe807d30",180596],"/audio/forest-2.mp3":["ae86be8a5e643930",180596],"/audio/rain-2.mp3":["63adc7eaa3c74009",336548],"/audio/relax-4.mp3":["a55f128246d13bac",720621],"/audio/river-2.mp3":["f02a4169007714cd",884493],"/audio/sea-2.mp3":["d59609de30b77497",1440621],"/audio/storm-2.mp3":["07ed6a1af73ad641",1344717],"/audio/train-2.mp3":["781700a6061940dd",1440621],"/moe/":["9d7f1f5e615da6a3",11383],"/moe/diary/":["7c2ee34c88da7117",11403],"/moe/history/":["15b4caee733b4231",11407],"/moe/saved/":["2ec34753cef47b61",11411],"/moe/notes/":["d42e3dc4c6b4400b",11403],"/moe/data/":["bd53187fa3b904f2",11422],"/moe/diary/new/":["9963d37937fabdee",11411],"/moe/diary/history/":["851a039612ef4d0b",11419],"/moe/notes/new/":["394a1c2fc626fb65",11411],"/moe/saved/future_/":["dd53f7aa7c329fdd",11427],"/moe/saved/plan_/":["7e16e3b6f63aefac",11423],"/moe/saved/dump_/":["86d05fe0c0904472",11423],"/moe/saved/order_/":["61757a91e34324af",11425],"/moe/saved/draw_/":["5f187c6852c48c0b",11423],"/moe/saved/thoughts/":["4088e3328cb414ec",11429],"/moe/saved/support_/":["2c6d8742c30f1094",11429],"/moe/saved/timeout_/":["5366d1cd42275813",11429],"/moe/saved/ifthen_/":["8f92820b7096890d",11427],"/moe/saved/decision_/":["79e69972c4f491f1",11431],"/moe/saved/voice/":["6af38c80ff2a5e15",11423],"/moe/saved/letter/":["5abcca6ffa9ab1be",11425],"/moe/saved/grief_/":["602b276b3c010bf5",11425],"/moe/saved/bodymap/":["30cfe94ea755e469",11427],"/moe/saved/values/":["008d49a780cd4f10",11425],"/moe/saved/wave/":["cc44baf7483ac456",11421],"/moe/saved/evening_/":["3b827d3700c805cc",11429],"/moe/saved/tasks/":["0b3b6e86aa9c93ea",11423],"/moe/saved/plan_/edit/":["50c30c1d59ddb289",11433],"/moe/saved/support_/edit/":["c9b6e7e7c57a6064",11439],"/praktiki/":["5983a5fd9502cd20",35851],"/testy/":["3f29f458c0007d85",15082],"/stati/":["a10a42ef4c9ea865",12002],"/o-proekte/":["bb4b505f316c7228",17332],"/praktiki/dlinnyj-vydoh/":["8873257d326143b2",12027],"/praktiki/kvadratnoe-dyhanie/":["6dc530ee0f9af523",12520],"/praktiki/dvojnoj-vdoh/":["4dcb9ea723fd9306",12536],"/praktiki/dyhanie-4-7-8/":["6468ed4ba0a98078",12199],"/praktiki/5-4-3-2-1/":["9d86868007d2fc64",12564],"/praktiki/napryach-i-otpustit/":["2f1d79803bc23a9d",14040],"/praktiki/karta-tela/":["c64c64cea23b22eb",13151],"/praktiki/vygruzit-mysli/":["dfaf9799ff2e8591",13906],"/praktiki/obyatie-babochki/":["2ebfd5520103534d",13487],"/praktiki/vstryahnutsya/":["b3eef98a604aa329",15156],"/praktiki/golos-podderzhki/":["9f3da91eb61ccb1f",13663],"/praktiki/kompas-viny/":["0e627641c4b12c7f",13470],"/praktiki/neotpravlennoe-pismo/":["173f90be302bb9b1",13910],"/praktiki/perezhdat-volnu/":["79f8eada403b1288",13112],"/praktiki/zazemlenie/":["87b5986bb01910f5",13650],"/praktiki/koleso-emocij/":["905ffa323cea7b09",15584],"/praktiki/kompas-cennostej/":["0884e6002fcc62a4",13581],"/praktiki/chekap-potrebnostej/":["120cc19011f7440c",13107],"/praktiki/tyazhest-i-teplo/":["34e5bcad8c5f2686",13215],"/praktiki/banka-s-blestkami/":["54c7634b385d1022",12955],"/praktiki/zvukovoj-kokon/":["217f2a8ecb92c2b6",13026],"/praktiki/listya-na-reke/":["c9c34da19dec04b3",12843],"/praktiki/razbor-mysli/":["7be5a330c09f2e50",13265],"/praktiki/tri-scenariya/":["03e229874e6b7fa3",12834],"/praktiki/krug-vliyaniya/":["bf7a2ae462308fc8",12573],"/praktiki/peretasovka/":["f5675f2d03da4840",13581],"/praktiki/reshenie-problemy/":["165c8e51691bcbb8",13307],"/praktiki/tajm-aut/":["88e681a68ef48463",13085],"/praktiki/poprosit-ili-otkazat/":["3639dbb874c31217",12854],"/praktiki/mesto-dlya-gorya/":["a4c4c93c57d6dacd",15016],"/praktiki/karta-opory/":["21999fcf8d16d6a9",12556],"/praktiki/sdvinutsya-s-mesta/":["95f6f6a8bac3e88b",13680],"/praktiki/fokus-sessiya/":["a948c46e210d4282",13578],"/praktiki/narisovat-sostoyanie/":["d3df420db9568d00",13068],"/praktiki/plan-na-trudnye-dni/":["186283b4628516b1",13321],"/praktiki/ritual-zaversheniya-dnya/":["535a13ac533bc516",13185],"/praktiki/pismo-sebe-v-budushchee/":["8dbee75556bc991c",13125],"/praktiki/repeticiya-reakcii/":["866a06872ca0ea1d",13288],"/praktiki/razobrat-dela/":["2050d3e4e883734e",13030],"/praktiki/vnutrennij-gps/":["bf2f5836a32a1975",12744],"/praktiki/rastyazhka/":["d1f4c500b690e01c",13613],"/praktiki/zaryadka/":["202650a56d985f32",14322],"/testy/blagopoluchie/":["fc1c442e4728e11b",16166],"/testy/depressiya/":["19139e65f94a1983",18123],"/testy/trevoga/":["463137de374eddd8",16199],"/testy/stress/":["587f8a983ad20e44",17181],"/testy/vygoranie/":["673520668932745c",17367],"/stati/psiholog-psihoterapevt-psihiatr/":["385cab2ad2ec55d8",16306],"/stati/kogda-pora-obratitsya/":["dd06a1394103a88c",15820],"/stati/perepady-nastroeniya/":["3e25a7144ee2603b",17905],"/stati/kak-vybrat-specialista/":["9e337085859a7a13",14929],"/stati/pervaya-vstrecha/":["5dc670f749620d60",14234],"/esli-nakrylo/":["efc20cc108428865",10374]};
const PATHS = Object.keys(FILES);
const ROUTES = PATHS.filter(p => p.endsWith('/') && p !== '/');
const CORE = PATHS.filter(p => p === '/' || p.startsWith('/css/') || /^\/js\/(?:app|data|audio|exercises|header)\.js$/.test(p));
const SHELL = PATHS.filter(p => p === '/manifest.json' || p.startsWith('/fonts/') || /^\/(?:icon-\d+|apple-touch-icon)\.png$/.test(p));
const LEGACY = /^vdoh-v\d+$/;
const keyOf = (path, hash) => `${path}?h=${hash}`;
const want = path => keyOf(path, FILES[path][0]);
const short = url => { const u = new URL(url, location.origin); return u.pathname + u.search; };
const hex = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
const typed = (buf, type) => new Response(buf, { headers: { 'Content-Type': type || 'application/octet-stream' } });
const stored = async c => new Set((await c.keys()).map(r => short(r.url)));
const bytes = have => PATHS.reduce((s, p) => s + (have.has(want(p)) ? FILES[p][1] : 0), 0);
const ALL = PATHS.reduce((s, p) => s + FILES[p][1], 0);
let metaMemo = null;
const readMeta = async c => { try { const r = await c.match(META); return r ? await r.json() : null; } catch (err) { return null; } };
const meta = () => metaMemo || (metaMemo = caches.open(STORE).then(readMeta));

let told = 0;
const tell = async (msg, force) => {
  if (!force && Date.now() - told < 250) return;
  told = Date.now();
  for (const client of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) client.postMessage({ type: 'vdoh-sync', ...msg });
};
async function save(c, path, res, have, exact) {
  if (!FILES[path] || res.status !== 200) return false;
  const buf = await res.arrayBuffer();
  if (exact && await hex(buf) !== FILES[path][0]) return false;
  await c.put(want(path), typed(buf, res.headers.get('Content-Type')));
  if (have) have.add(want(path));
  return true;
}
async function body(res, onBytes) {
  if (!onBytes || !res.body || !res.body.getReader) return res.arrayBuffer();
  const reader = res.body.getReader(), parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); size += value.byteLength; onBytes(value.byteLength);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.byteLength; }
  return all.buffer;
}
async function download(c, path, have, onBytes) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (res.status !== 200) throw Object.assign(new Error(path), { bad: true });
  const buf = await body(res, onBytes);
  await c.put(want(path), typed(buf, res.headers.get('Content-Type')));
  have.add(want(path));
}
async function adopt(c, have) {
  const names = (await caches.keys()).filter(n => LEGACY.test(n) || n === 'vdoh-audio').sort((a, b) => (Number(b.slice(6)) || 0) - (Number(a.slice(6)) || 0));
  if (!names.length) return;
  const olds = await Promise.all(names.map(n => caches.open(n)));
  for (const path of PATHS) {
    if (have.has(want(path))) continue;
    for (const old of olds) {
      try {
        const hit = await old.match(path, { ignoreSearch: true });
        if (hit && await save(c, path, hit, have, true)) break;
      } catch (err) {}
    }
  }
}
async function prune(c, prev) {
  const keep = new Set([META, ...PATHS.map(want), ...Object.entries((prev && prev.files) || {}).map(([p, [h]]) => keyOf(p, h))]);
  for (const r of await c.keys()) if (!keep.has(short(r.url))) await c.delete(r);
}
async function fill(c, have, list, strict) {
  const queue = list.filter(p => !have.has(want(p)));
  let stop = '', failed = 0, got = bytes(have);
  const report = () => tell({ state: 'run', have: Math.min(got, ALL), all: ALL });
  const worker = async () => {
    while (queue.length && !stop) {
      const path = queue.shift();
      let seen = 0;
      try {
        await download(c, path, have, n => { seen += n; got += n; report(); });
        got += FILES[path][1] - seen;
        report();
      } catch (err) {
        got -= seen;
        if (strict) throw err;
        if (err && err.name === 'QuotaExceededError') stop = 'full';
        else if (err && err.bad) failed++;
        else stop = 'offline';
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return stop || (failed ? 'partial' : 'done');
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(STORE);
    const have = await stored(c);
    await adopt(c, have);
    await fill(c, have, CORE, true);
    await fill(c, have, SHELL);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const c = await caches.open(STORE);
    const old = await readMeta(c);
    const prev = old && old.v !== V ? { v: old.v, files: old.files } : (old && old.prev) || null;
    const next = { v: V, files: FILES, prev };
    await c.put(META, new Response(JSON.stringify(next), { headers: { 'Content-Type': 'application/json' } }));
    metaMemo = Promise.resolve(next);
    const names = await caches.keys();
    const legacy = names.filter(n => LEGACY.test(n)).sort((a, b) => Number(b.slice(6)) - Number(a.slice(6)));
    await Promise.all([...(prev ? legacy : legacy.slice(1)), ...names.filter(n => n === 'vdoh-audio')].map(n => caches.delete(n)));
    await prune(c, prev);
    await self.clients.claim();
  })());
});

let running = null;
async function sync() {
  const c = await caches.open(STORE);
  const have = await stored(c);
  await adopt(c, have);
  await tell({ state: 'run', have: bytes(have), all: ALL }, true);
  const state = await fill(c, have, PATHS);
  if (!self.registration.installing && !self.registration.waiting) { try { await prune(c, (await meta() || {}).prev); } catch (err) {} }
  await tell({ state, have: bytes(have), all: ALL }, true);
}
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'vdoh-sync') return;
  if (!running) running = sync().catch(() => tell({ state: 'partial', have: 0, all: ALL }, true)).finally(() => { running = null; });
  e.waitUntil(running);
});

const match = async (path, v, url) => {
  let files = FILES;
  if (v && v !== V) { const m = await meta(); files = m && m.prev && m.prev.v === v ? m.prev.files : null; }
  if (files && files[path]) {
    const hit = await (await caches.open(STORE)).match(keyOf(path, files[path][0]));
    if (hit) return hit;
  }
  if (url && v && v !== V && (await caches.keys()).includes(`vdoh-v${v}`)) return (await caches.open(`vdoh-v${v}`)).match(url);
};
const remember = async (path, res) => {
  if (FILES[path] && res.status === 200) { try { await save(await caches.open(STORE), path, res.clone()); } catch (err) {} }
  return res;
};
const offline = async (req, path) => {
  const hit = await match(path);
  if (hit) return hit;
  if (req.mode === 'navigate' && /^\/moe\/(?:[a-zA-Z0-9_-]+\/)*$/.test(path)) {
    return (await match('/moe/')) || (await match('/')) || Response.error();
  }
  if (req.mode === 'navigate' && (path === '/' || ROUTES.includes(path))) {
    return (await match('/')) || Response.error();
  }
  return Response.error();
};
const ranged = async (req, res) => {
  const range = req.headers && req.headers.get('range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (!m[1] && !m[2])) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const start = m[1] ? Number(m[1]) : Math.max(size - Number(m[2]), 0);
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes'
  } });
};
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const path = url.pathname.replace(/\/index\.html$/, '/'), v = url.searchParams.get('v');
  if (path.startsWith('/audio/')) {
    e.respondWith(match(path).then(async hit => hit ? ranged(req, hit) : fetch(req).then(res => req.headers && req.headers.get('range') ? res : remember(path, res))));
    return;
  }
  const fresh = req.mode === 'navigate' || /\.(html|json)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (fresh) {
    e.respondWith(fetch(req).then(res => remember(path, res)).catch(() => offline(req, path)));
    return;
  }
  e.respondWith(match(path, v, url.href).then(hit => hit || fetch(req).then(res => v && v !== V ? res : remember(path, res))));
});
