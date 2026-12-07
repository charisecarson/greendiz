import { $, $$, root, store } from '../core/dom.js';
import { clamp01, esc } from '../core/format.js';
import { moodTheme } from '../core/theme.js';
import { vib } from '../core/device.js';
import { loop } from '../core/loop.js';
import { applyPick } from '../catalog/view.js';
import { DIARY_SEED_KEY, dayKey, diaryURL } from '../mine/dates.js';
import { botMsg } from '../tests/chat.js';
import { TESTS } from '../../data/tests.js';
import { MOOD, MOOD_SAY } from '../../data/mood.js';

const moodEl = $('#mood'), moodCanvas = $('#moodCanvas'), moodPt = $('#moodPt'), moodWords = $('#moodWords'), moodOut = $('#moodOut');
const M = { pt: null, committed: false, words: new Set(), long: false, shown: false, dragging: false };
const quadOf = (x, y) => (y < .5 ? 't' : 'b') + (x < .5 ? 'l' : 'r');

(function particles() {
  const ctx = moodCanvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, visible = true;
  const N = 110;
  const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.28, s: Math.random() }));
  const resize = () => {
    const r = moodEl.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    moodCanvas.width = Math.round(W * dpr); moodCanvas.height = Math.round(H * dpr);
  };
  new ResizeObserver(resize).observe(moodEl);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { threshold: 0 }).observe(moodEl);
  const colors = () => {
    if (!moodTheme.colors) { const cs = getComputedStyle(root); moodTheme.colors = { ink: cs.getPropertyValue('--ink').trim(), ultra: cs.getPropertyValue('--ultra').trim() }; }
    return moodTheme.colors;
  };
  loop((dt, now) => {
    if (!visible || !W) return;
    const c = colors();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      const e = 1 - p.y, pl = p.x;
      const speed = .012 + .11 * e * e;
      const jitter = .6 + (1 - pl) * e * 16;
      p.a += (Math.random() - .5) * jitter * dt + (pl > .5 ? Math.sin(now * .4 + p.s * 9) * .6 * dt : 0);
      let vx = Math.cos(p.a) * speed, vy = Math.sin(p.a) * speed;
      vy += (1 - pl) * (1 - e) * .018;
      if (M.pt && M.committed) {
        const dx = M.pt.x - p.x, dy = M.pt.y - p.y, d = Math.hypot(dx, dy);
        if (d < .22 && d > .02) { vx += dx / d * .012; vy += dy / d * .012; }
      }
      p.x += vx * dt; p.y += vy * dt;
      if (p.x < 0) p.x += 1; if (p.x > 1) p.x -= 1; if (p.y < 0) p.y += 1; if (p.y > 1) p.y -= 1;
      const near = M.pt && Math.hypot(M.pt.x - p.x, M.pt.y - p.y) < .2;
      const tw = pl > .5 && e > .5 ? .6 + .6 * Math.abs(Math.sin(now * 3 + p.s * 20)) : 1;
      ctx.globalAlpha = near ? .9 : .32 + .2 * p.s;
      ctx.fillStyle = near ? c.ultra : c.ink;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, (1.3 + p.s * 1.6 + pl * .6) * tw, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
})();

function placePoint(x, y) {
  M.pt = { x: clamp01(x), y: clamp01(y) };
  moodEl.classList.add('picked');
  moodPt.style.transform = '';
  moodPt.style.left = (M.pt.x * 100) + '%';
  moodPt.style.top = (M.pt.y * 100) + '%';
  const q = quadOf(M.pt.x, M.pt.y);
  $$('.mood-q', moodEl).forEach(el => el.classList.toggle('on', el.classList.contains(q)));
}
function spawnWords() {
  const q = quadOf(M.pt.x, M.pt.y);
  M.words = new Set([...M.words].filter(w => MOOD[q].words.some(x => x[0] === w)));
  const list = MOOD[q].words;
  moodWords.innerHTML = list.map((w, k) => `<button class="word" type="button" data-w="${esc(w[0])}" aria-pressed="${M.words.has(w[0])}" style="--r:${(Math.random() * 14 - 7).toFixed(1)}deg;--k:${k}">${esc(w[0])}</button>`).join('');

  const W = moodEl.clientWidth, H = moodEl.clientHeight, px = M.pt.x * W, py = M.pt.y * H;
  const taken = [{ x: px - 22, y: py - 22, w: 44, h: 44 }];
  $$('.mood-q', moodEl).forEach(l => taken.push({ x: l.offsetLeft - 4, y: l.offsetTop - 4, w: l.offsetWidth + 8, h: l.offsetHeight + 8 }));
  const hit = r => taken.some(t => r.x < t.x + t.w + 6 && r.x + r.w + 6 > t.x && r.y < t.y + t.h + 5 && r.y + r.h + 5 > t.y);
  $$('.word', moodWords).forEach(b => {
    const w = b.offsetWidth + 4, h = b.offsetHeight + 4;
    let spot = null;
    const a0 = Math.random() * 6.283;
    for (let r = 34; r < Math.max(W, H) && !spot; r += 10) {
      for (let i = 0; i < 28; i++) {
        const a = a0 + i / 28 * 6.283;
        const cx = px + Math.cos(a) * r * 1.25, cy = py + Math.sin(a) * r * .8;
        const rect = { x: cx - w / 2, y: cy - h / 2, w, h };
        if (rect.x < 8 || rect.y < 8 || rect.x + w > W - 8 || rect.y + h > H - 8) continue;
        if (!hit(rect)) { spot = rect; break; }
      }
    }
    if (!spot) { b.remove(); return; }
    taken.push(spot);
    b.style.left = (spot.x + spot.w / 2) + 'px';
    b.style.top = (spot.y + spot.h / 2) + 'px';
  });
  requestAnimationFrame(() => requestAnimationFrame(() => $$('.word', moodWords).forEach(b => b.classList.add('in'))));
}
moodWords.addEventListener('pointerdown', e => { if (e.target.closest('.word')) e.stopPropagation(); });
moodWords.addEventListener('click', e => {
  const b = e.target.closest('.word'); if (!b) return;
  const w = b.dataset.w, on = !M.words.has(w);
  if (on) M.words.add(w); else M.words.delete(w);
  b.setAttribute('aria-pressed', String(on));
  if (on) vib(10);
  hideWordTip(true);
  renderMoodOut();
});

const posFromEvent = e => { const r = moodEl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
moodEl.addEventListener('pointerdown', e => {
  if (e.target.closest('.word')) return;
  M.dragging = true;
  try { moodEl.setPointerCapture(e.pointerId); } catch (x) {}
  moodWords.innerHTML = '';
  placePoint(...posFromEvent(e));
});
moodEl.addEventListener('pointermove', e => { if (M.dragging) placePoint(...posFromEvent(e)); });
const commit = () => {
  if (!M.pt) return;
  M.committed = true;
  vib(18);
  spawnWords();
  renderMoodOut();
  setTimeout(showWordTip, 700);
};
moodEl.addEventListener('pointerup', () => { if (!M.dragging) return; M.dragging = false; commit(); });

const wordTip = $('#wordTip');
const showWordTip = () => {
  if (store.get('vdoh-tip-words') === '1' || !wordTip) return;
  wordTip.hidden = false; wordTip.classList.remove('in'); void wordTip.offsetWidth; wordTip.classList.add('in');
};
const hideWordTip = remember => { if (!wordTip || wordTip.hidden) return; wordTip.hidden = true; if (remember) store.set('vdoh-tip-words', '1'); };
if (wordTip) $('[data-tip-ok]', wordTip).addEventListener('click', () => hideWordTip(true));
moodEl.addEventListener('pointercancel', () => { M.dragging = false; });
moodEl.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-.06, 0], ArrowRight: [.06, 0], ArrowUp: [0, -.06], ArrowDown: [0, .06] }[e.key];
  if (d) { e.preventDefault(); const p = M.pt || { x: .5, y: .5 }; moodWords.innerHTML = ''; placePoint(p.x + d[0], p.y + d[1]); }
  if ((e.key === 'Enter' || e.key === ' ') && M.pt) { e.preventDefault(); commit(); }
});

function moodWeights() {
  const { x, y } = M.pt;
  const w = { tl: (1 - x) * (1 - y), tr: x * (1 - y), bl: (1 - x) * y, br: x * y };
  const k = Math.min(1, Math.hypot(x - .5, y - .5) * 2.4);
  const feel = {};
  Object.entries(w).forEach(([q, a]) => Object.entries(MOOD[q].feel).forEach(([f, v]) => { feel[f] = (feel[f] || 0) + a * v * (.4 + k); }));
  const q = quadOf(x, y);
  const picked = [];
  M.words.forEach(word => { const hit = MOOD[q].words.find(z => z[0] === word); if (hit && hit[1]) { feel[hit[1]] = (feel[hit[1]] || 0) + 2; picked.push(hit[1]); } });
  return { feel, q, k, picked };
}
function moodSay({ q, k, picked }) {
  if (picked.includes('lonely')) return MOOD_SAY.lonely;
  if (picked.includes('fog')) return MOOD_SAY.fog;
  if (picked.some(f => f === 'thoughts' || f === 'overload')) return MOOD_SAY.head;
  if (k < .3) return MOOD_SAY.mid;
  return MOOD_SAY[{ tl: 'tense', bl: 'low', tr: 'up', br: 'calm' }[q]];
}
function renderMoodOut() {
  if (!M.pt) return;
  const W = moodWeights();
  const say = moodSay(W);
  const sos = M.pt.x < .2 && M.pt.y < .2;
  const longTest = W.q === 'tl' ? 'anxiety' : W.q === 'bl' ? 'depression' : 'stress';
  const topFeel = Object.entries(W.feel).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  moodOut.hidden = false;
  moodOut.classList.toggle('still', M.shown);
  moodOut.innerHTML = `<div class="chat">
      ${botMsg(esc(say.title), false, 'big')}
      ${botMsg(esc(say.phrase), true)}
      ${sos ? botMsg('Если сейчас накрывает очень сильно — начни с этого: <a class="link-btn" href="/esli-nakrylo/">Если накрыло</a>', true) : ''}
    </div>
    <div class="mood-more">
      <button class="btn btn-ghost" type="button" data-all>Показать подходящие практики</button>
      <button class="chip" type="button" data-long aria-pressed="${M.long}">Так уже больше двух недель</button>
      <button class="chip" type="button" data-to-diary>Записать в дневник</button>
    </div>
    ${M.long ? `<div class="chat" style="margin-top:12px">${botMsg(`Когда состояние держится неделями, полезно посмотреть на него внимательнее. Можно пройти тест «${esc(TESTS[longTest].title)}» — он займёт пару минут. И стоит рассказать об этом психологу или психотерапевту: с этим не нужно оставаться один на один.`)}
      <div style="margin-left:42px"><a class="btn btn-ink" href="/testy/${TESTS[longTest].slug}/">Пройти тест</a></div></div>` : ''}`;
  M.shown = true;
  $('[data-all]', moodOut).addEventListener('click', () => applyPick({ feel: topFeel }));
  $('[data-long]', moodOut).addEventListener('click', () => { M.long = !M.long; renderMoodOut(); });
  $('[data-to-diary]', moodOut).addEventListener('click', () => { try { sessionStorage.setItem(DIARY_SEED_KEY, JSON.stringify({ m: Math.max(-3, Math.min(3, Math.round((M.pt.x - .5) * 7))), ownFeeling: [...M.words].join(', ') })); } catch (e) {} location.assign(diaryURL(dayKey()) + 'edit/'); });
}
