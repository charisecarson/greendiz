const EX_SWAP_BEFORE = 2;
const EX_SWAP_AFTER = 3;
const EX_SWAP_MIN = 9;
const EX_FLIP_MS = 900;
const EX_BREATH_DOT_MIN = 2679;
const EX_BREATH_DOT_MAX = 10662;

function exNormAnim(v) {
  const t = String(v || '').replace(/\s+/g, '').replace(/,/g, '.');
  if (!t) return '';
  const parts = t.split('/').map(p => p === 'r1' ? 'r' : p);
  return parts.every(p => /^r[2-9]?$/.test(p) || (/^\d+(\.\d{1,2})?$/.test(p) && +p >= 0.5 && +p <= 120)) ? parts.join('/') : null;
}

function exReverse(ex) {
  return ex.sides !== 2 && ex.mid === 'в другую сторону' && ex.frames.length > 1;
}

function exFrameMs(ex, k) {
  if (!ex.every) return EX_FLIP_MS;
  const p = ex.every.split('/');
  const v = Number(p[k % p.length]);
  return v >= 0.1 && v <= 10 ? Math.round(v * 1000) : EX_FLIP_MS;
}

function exPeriods(ex) {
  const fr = ex.frames, total = ex.s;
  if (ex.sides === 2) {
    const k2 = fr.findIndex(f => f.side === 2);
    const list = [{ from: 0, to: k2 < 0 ? fr.length : k2, dur: total / 2 }];
    if (k2 >= 0) list.push({ from: k2, to: fr.length, dur: total / 2 });
    return list;
  }
  return [{ from: 0, to: fr.length, dur: total }];
}

function exAnimPlan(ex) {
  const raw = exNormAnim(ex.anim);
  if (!raw || !ex.frames.length || exReverse(ex)) return null;
  const tk = raw.split('/').map(p => p[0] === 'r' ? { w: +(p.slice(1) || 1) } : { t: +p });
  if (tk.length !== ex.frames.length) return null;
  const segs = [];
  for (const pd of exPeriods(ex)) {
    const st = tk.slice(pd.from, pd.to);
    const fixed = st.reduce((n, x) => n + (x.t || 0), 0);
    const wsum = st.reduce((n, x) => n + (x.w || 0), 0);
    const nr = st.filter(x => x.w).length;
    if (wsum) {
      const rest = pd.dur - fixed;
      if (rest < 0.5 * nr) return null;
      st.forEach((x, i) => segs.push({ k: pd.from + i, ms: Math.round((x.t !== undefined ? x.t : rest * x.w / wsum) * 1000) }));
    } else {
      let t = 0, i = 0;
      while (t < pd.dur - 0.001) {
        const x = st[i % st.length], d = Math.min(x.t, pd.dur - t);
        segs.push({ k: pd.from + (i % st.length), ms: Math.round(d * 1000) });
        t += d; i++;
      }
    }
  }
  return { segs, total: segs.reduce((n, x) => n + x.ms, 0) };
}

function exLegacyPlan(ex) {
  const cyc = ex.frames.map((f, i) => ({ k: i, ms: exFrameMs(ex, i) }));
  const target = ex.s * 1000, segs = [];
  if (exReverse(ex)) {
    const n = cyc.length, fwd = cyc.map(c => c.k), back = [0].concat(fwd.slice(1).reverse());
    [[fwd, target / 2], [back, target / 2]].forEach(([ord, dur]) => {
      let t = 0, i = 0;
      while (t < dur - 0.5) { const k = ord[i % n], ms = Math.min(exFrameMs(ex, k), dur - t); segs.push({ k, ms }); t += ms; i++; }
    });
    return { segs, total: target };
  }
  let t = 0, i = 0;
  while (t < target - 0.5) { const c = cyc[i % cyc.length], ms = Math.min(c.ms, target - t); segs.push({ k: c.k, ms }); t += ms; i++; }
  return { segs, total: target };
}

export function exPlan(ex) {
  return exAnimPlan(ex) || exLegacyPlan(ex);
}

function exSegAt(plan, ms) {
  if (!plan.total || !plan.segs.length) return 0;
  let t = ((ms % plan.total) + plan.total) % plan.total;
  for (let i = 0; i < plan.segs.length; i++) { if (t < plan.segs[i].ms) return i; t -= plan.segs[i].ms; }
  return plan.segs.length - 1;
}

export function exFrameAt(plan, ms) {
  return plan.segs.length ? plan.segs[exSegAt(plan, ms)].k : 0;
}

export function exHint(ex) {
  const res = { on: false, from: 0, to: 0, what: ex.what || 'сторону' };
  if (ex.mid === 'нет' || ex.hint === 0) return res;
  const half = ex.s / 2;
  if (half < EX_SWAP_MIN) return res;
  res.on = true; res.from = half - EX_SWAP_BEFORE; res.to = half + EX_SWAP_AFTER;
  return res;
}

export function exDesc(text) {
  const out = [];
  let list = null;
  for (const raw of String(text || '').split('\n')) {
    const t = raw.trim();
    if (!t) { list = null; continue; }
    const bullet = /^•\s*(.+)$/.exec(t);
    if (bullet) {
      if (!list) { list = { list: [] }; out.push(list); }
      list.list.push(bullet[1]);
      continue;
    }
    list = null;
    const bold = /^\*\*(.+)\*\*$/.exec(t);
    out.push(bold ? { head: bold[1] } : { text: t });
  }
  return out;
}

function exBreathAt(ex, sec) {
  if (!ex.breath) return 0;
  const inh = ex.breath[0], cycle = inh + ex.breath[1];
  const ph = ((sec % cycle) + cycle) % cycle;
  const x = ph < inh ? ph / inh : 1 - (ph - inh) / ex.breath[1];
  return (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
}

export function exBreathDot(ex, sec) {
  return Math.round(EX_BREATH_DOT_MIN + (EX_BREATH_DOT_MAX - EX_BREATH_DOT_MIN) * exBreathAt(ex, sec));
}
