import { $, $$ } from '../core/dom.js';
import { clamp01 } from '../core/format.js';

export const Players = new Set();
function levelHistory(span) {
  const ts = [], vs = [];
  return {
    push(t, v) {
      ts.push(t); vs.push(v);
      let n = 0;
      while (n < ts.length - 2 && ts[n + 1] < t - span) n++;
      if (n > 8) { ts.splice(0, n); vs.splice(0, n); }
    },
    at(x) {
      const n = ts.length;
      if (!n || x <= ts[0]) return n ? vs[0] : 0;
      for (let i = n - 1; i > 0; i--) {
        if (x >= ts[i - 1]) {
          const a = ts[i - 1], b = ts[i];
          return b === a ? vs[i] : vs[i - 1] + (vs[i] - vs[i - 1]) * (x - a) / (b - a);
        }
      }
      return vs[0];
    }
  };
}
function themeRGB(name, fallback) {
  const v = String(getComputedStyle(document.documentElement).getPropertyValue(name) || '').trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const mixRGB = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cssRGB = c => 'rgb(' + c.map(Math.round).join(',') + ')';
const DANDELION_RAYS = [[0.0,7,0.4,2.1,60.9,11.4,142.2,-11.4,203.1,1,179.9,0.63,9.3],[5.7,6,0.42,2.2,58.3,-2.5,136.1,2.5,194.4,0,172.8,0.57,8.6],[9.4,4,0.38,1.6,51.9,2.3,121.1,-2.3,173.1,0,153.5,0.64,7.8],[15.6,10,0.42,2.2,70.6,-6.9,164.8,6.9,235.5,1,208.2,0.56,10.9],[22.1,11,0.35,1.9,75.0,9.7,175.0,-9.7,250.0,0,225.4,0.64,9.8],[27.8,3,0.42,1.5,45.8,-2.8,106.9,2.8,152.7,1,130.8,0.68,8.8],[31.8,7,0.39,1.6,61.1,7.6,142.6,-7.6,203.7,0,183.0,0.56,8.3],[36.9,8,0.38,1.9,64.0,-1.2,149.4,1.2,213.4,1,186.5,0.66,10.7],[42.1,9,0.4,2.4,68.5,-5.6,159.9,5.6,228.5,1,205.7,0.57,9.1],[48.1,8,0.38,2.5,64.4,-4.2,150.4,4.2,214.8,0,194.5,0.64,8.1],[52.6,10,0.38,2.1,73.0,-7.5,170.4,7.5,243.4,1,217.2,0.68,10.5],[57.5,6,0.35,2.1,57.1,7.5,133.3,-7.5,190.5,0,171.9,0.57,7.4],[63.8,8,0.44,2.2,63.7,3.3,148.6,-3.3,212.3,0,186.3,0.62,10.4],[67.3,8,0.44,1.6,64.9,7.3,151.4,-7.3,216.2,1,191.7,0.65,9.8],[75.9,5,0.38,2.2,54.0,7.5,126.1,-7.5,180.1,1,156.0,0.59,9.6],[80.0,6,0.36,1.8,59.6,6.9,139.1,-6.9,198.8,1,175.7,0.63,9.2],[84.3,3,0.43,1.5,47.6,6.4,111.0,-6.4,158.6,0,136.6,0.68,8.8],[90.3,8,0.34,2.0,66.4,-0.1,155.0,0.1,221.4,1,196.7,0.67,9.9],[93.7,2,0.4,2.4,42.8,4.7,99.8,-4.7,142.6,0,120.1,0.7,9.0],[98.9,3,0.38,2.1,47.2,-2.1,110.2,2.1,157.4,1,137.2,0.56,8.1],[105.7,4,0.41,1.9,51.7,-2.4,120.6,2.4,172.3,0,152.6,0.61,7.9],[112.9,4,0.36,1.8,52.7,5.2,122.9,-5.2,175.6,0,155.5,0.65,8.0],[114.6,2,0.42,2.4,45.8,-8.9,107.0,8.9,152.8,1,136.2,0.64,6.7],[123.0,9,0.35,2.3,67.5,-14.8,157.4,14.8,224.8,1,198.4,0.57,10.6],[126.5,2,0.4,2.1,43.5,5.1,101.6,-5.1,145.1,0,123.3,0.66,8.7],[131.9,9,0.36,2.2,68.7,-13.3,160.4,13.3,229.1,1,206.9,0.63,8.9],[139.4,10,0.43,2.1,71.5,-16.9,166.9,16.9,238.5,0,213.2,0.59,10.1],[144.7,3,0.39,2.6,45.6,10.4,106.4,-10.4,152.0,1,129.9,0.62,8.8],[148.0,2,0.35,2.5,44.2,-9.7,103.2,9.7,147.5,0,130.9,0.64,6.6],[152.5,10,0.42,1.6,73.9,-9.0,172.5,9.0,246.5,0,223.9,0.61,9.0],[157.5,5,0.43,2.0,55.8,2.4,130.2,-2.4,186.1,0,167.7,0.6,7.3],[164.4,7,0.39,1.8,61.7,14.7,144.0,-14.7,205.7,0,185.0,0.61,8.3],[168.0,4,0.34,2.3,50.1,-10.9,117.0,10.9,167.1,1,146.0,0.58,8.4],[174.5,9,0.4,1.9,69.0,6.5,161.0,-6.5,230.0,0,204.8,0.69,10.1],[179.4,9,0.35,2.3,67.2,0.8,156.9,-0.8,224.1,1,203.3,0.69,8.3],[186.8,2,0.38,2.1,45.3,5.1,105.8,-5.1,151.1,0,128.9,0.69,8.9],[190.4,4,0.41,1.6,49.9,5.4,116.4,-5.4,166.3,0,147.7,0.57,7.4],[195.6,9,0.43,1.6,68.3,8.8,159.4,-8.8,227.8,1,204.1,0.58,9.5],[199.4,11,0.41,1.9,74.0,-8.2,172.8,8.2,246.8,0,222.9,0.66,9.6],[206.9,11,0.42,1.9,74.7,1.9,174.2,-1.9,248.9,1,222.5,0.68,10.6],[210.3,7,0.41,1.7,61.6,0.9,143.8,-0.9,205.4,0,183.3,0.59,8.8],[216.3,2,0.38,2.1,43.6,-9.3,101.7,9.3,145.3,0,123.5,0.58,8.7],[220.7,1,0.43,2.5,41.9,-1.8,97.8,1.8,139.6,1,121.9,0.6,7.1],[228.1,0,0.4,2.3,38.2,6.0,89.1,-6.0,127.3,0,110.4,0.69,6.8],[233.4,3,0.35,2.4,47.5,-7.2,110.8,7.2,158.2,1,141.9,0.57,6.5],[236.6,10,0.34,1.5,70.5,-4.9,164.4,4.9,234.9,1,208.2,0.67,10.7],[243.4,0,0.34,2.1,38.3,-2.5,89.4,2.5,127.7,1,113.2,0.68,5.8],[250.3,4,0.35,1.5,50.7,-9.3,118.3,9.3,169.0,0,150.0,0.66,7.6],[255.1,5,0.39,2.2,56.0,-5.6,130.7,5.6,186.7,0,162.7,0.65,9.6],[259.0,8,0.38,2.6,66.7,-2.8,155.5,2.8,222.2,1,198.7,0.65,9.4],[263.1,8,0.4,2.4,64.8,-9.6,151.1,9.6,215.9,0,195.4,0.58,8.2],[271.7,6,0.36,2.5,57.1,-14.8,133.2,14.8,190.3,1,169.9,0.63,8.2],[276.6,10,0.43,2.1,72.4,-3.9,168.9,3.9,241.2,1,218.6,0.6,9.1],[279.1,1,0.35,2.2,40.1,-4.3,93.5,4.3,133.5,0,117.1,0.59,6.6],[286.0,8,0.43,2.0,63.9,-10.5,149.1,10.5,213.1,1,188.0,0.65,10.0],[290.5,3,0.37,2.2,46.7,-8.4,108.9,8.4,155.6,1,135.2,0.59,8.2],[295.5,0,0.35,2.1,38.9,-3.7,90.9,3.7,129.8,1,114.9,0.7,6.0],[302.6,9,0.41,2.5,67.2,-2.9,156.7,2.9,223.9,1,201.6,0.66,8.9],[305.8,4,0.37,2.5,50.1,-11.5,116.8,11.5,166.8,0,143.5,0.59,9.3],[310.5,3,0.34,2.3,46.4,4.4,108.3,-4.4,154.7,0,135.4,0.63,7.7],[316.6,10,0.41,1.9,73.1,-14.9,170.5,14.9,243.6,1,214.4,0.63,11.7],[324.1,11,0.37,2.5,74.4,-4.3,173.6,4.3,248.1,0,225.6,0.62,9.0],[326.9,8,0.38,2.0,64.6,13.8,150.7,-13.8,215.3,0,191.5,0.57,9.5],[332.6,8,0.37,1.6,63.2,-7.6,147.4,7.6,210.6,1,185.4,0.68,10.1],[340.3,4,0.38,1.9,52.4,-2.8,122.2,2.8,174.5,0,154.5,0.57,8.0],[343.5,4,0.36,2.1,49.5,-12.9,115.6,12.9,165.1,1,141.7,0.55,9.4],[350.6,8,0.42,1.6,66.6,-17.6,155.4,17.6,222.0,1,200.9,0.56,8.4],[352.9,10,0.42,2.2,73.2,5.7,170.9,-5.7,244.1,0,215.7,0.59,11.4]];
const SPIRAL = (() => {
  const pts = [], len = [0];
  for (let i = 0; i <= 216; i++) {
    const th = 18.51 * i / 216, r = 2.4 + 6.89 * th, a = th - 1.236;
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
    if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, len, d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') };
})();
const WAVE_D = 'M0 15Q70 0 140 15T280 15T420 15T560 15V30H0Z';
export const BREATH_VIEWS = {
  dandelion(host, id) {
    const hist = levelHistory(1.4), lv = new Array(12).fill(0);
    host.innerHTML = `<g transform="translate(120 120) scale(.4)"><defs><path id="bpdl${id}" d="M0 0C1 0 1.4-1 2.5-1A1 1 0 0 1 2.5 1C1.4 1 1 0 0 0Z"/></defs><g class="dn-spin">${DANDELION_RAYS.map(r =>
      `<g transform="rotate(${r[0]})"><path class="dn-stem" d="M0 0C${r[4]} ${r[5]} ${r[6]} ${r[7]} ${r[8]} 0"/><g class="dn-tip${r[9] ? ' b' : ''}"><use href="#bpdl${id}" transform="scale(${r[12]})"/></g></g>`).join('')}</g><circle class="dn-hub" r="15"/></g>`;
    const spin = $('.dn-spin', host), hub = $('.dn-hub', host), stems = $$('.dn-stem', host), tips = $$('.dn-tip', host);
    return {
      fps: 30,
      draw(level, now, elapsed) {
        hist.push(now, level);
        for (let b = 0; b < 12; b++) lv[b] = hist.at(now - b * .1);
        spin.setAttribute('transform', 'rotate(' + (elapsed * 2.4 % 360).toFixed(2) + ')');
        for (let i = 0; i < DANDELION_RAYS.length; i++) {
          const r = DANDELION_RAYS[i], p = lv[r[1]], k = r[2] + (1 - r[2]) * p;
          stems[i].setAttribute('transform', 'scale(' + k.toFixed(3) + ')');
          stems[i].setAttribute('stroke-width', (r[3] / k).toFixed(2));
          tips[i].setAttribute('transform', 'translate(' + (r[10] * k).toFixed(1) + ' 0) scale(' + (r[11] + (1 - r[11]) * p).toFixed(3) + ')');
        }
        hub.setAttribute('r', (15 * (.8 + .45 * level)).toFixed(2));
      }
    };
  },
  spiral(host, id) {
    host.innerHTML = `<g transform="translate(120 120) scale(.8)"><defs><linearGradient id="bpsg${id}" gradientUnits="userSpaceOnUse" x1="-130" y1="0" x2="130" y2="0"><stop class="sp-a" offset="0"/><stop class="sp-b" offset="1"/></linearGradient></defs><g class="sp-rot"><path class="sp-track" d="${SPIRAL.d}"/><path class="sp-draw" pathLength="100" stroke-dasharray="100" stroke="url(#bpsg${id})" d="${SPIRAL.d}"/><circle class="sp-dot" r="8"/></g><circle class="sp-core" r="6"/></g>`;
    const rot = $('.sp-rot', host), draw = $('.sp-draw', host), dot = $('.sp-dot', host), core = $('.sp-core', host);
    const total = SPIRAL.len[SPIRAL.len.length - 1];
    return {
      draw(level) {
        const at = level * total;
        let lo = 0, hi = SPIRAL.len.length - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (SPIRAL.len[mid] <= at) lo = mid; else hi = mid; }
        const seg = SPIRAL.len[hi] - SPIRAL.len[lo] || 1, k = clamp01((at - SPIRAL.len[lo]) / seg);
        const x = SPIRAL.pts[lo][0] + (SPIRAL.pts[hi][0] - SPIRAL.pts[lo][0]) * k, y = SPIRAL.pts[lo][1] + (SPIRAL.pts[hi][1] - SPIRAL.pts[lo][1]) * k;
        rot.setAttribute('transform', 'rotate(' + (-45 * (1 - level)).toFixed(2) + ')');
        draw.setAttribute('stroke-dashoffset', (100 * (1 - level)).toFixed(2));
        dot.setAttribute('cx', x.toFixed(2));
        dot.setAttribute('cy', y.toFixed(2));
        core.setAttribute('r', (6 * (.8 + .7 * level)).toFixed(2));
      }
    };
  },
  bubble(host) {
    host.innerHTML = '<div class="bb-wrap"><div class="bb-main"><div class="bb-body"></div><div class="bb-film"></div></div><div class="bb-h1"></div><div class="bb-h2"></div></div>';
    const wrap = $('.bb-wrap', host);
    return { draw(level) { wrap.style.transform = 'scale(' + (.5 + .5 * level).toFixed(4) + ')'; } };
  },
  rings(host) {
    const R = [144, 116, 88, 60, 32], SO = [.2, .28, .38, .5, .65], FO = [.03, .04, .06, .08, .11];
    const hist = levelHistory(.8);
    host.innerHTML = `<g transform="translate(120 120) scale(.8)">${R.map((r, i) => `<circle class="rg" r="${r}" stroke-opacity="${SO[i]}" fill-opacity="${FO[i]}"/>`).join('')}<circle class="rg-halo" r="16"/><circle class="rg-dot" r="8"/></g>`;
    const rings = $$('.rg', host), halo = $('.rg-halo', host), dot = $('.rg-dot', host);
    return {
      draw(level, now) {
        hist.push(now, level);
        for (let i = 0; i < R.length; i++) {
          const p = hist.at(now - .12 * i), s = .5 + .5 * p;
          rings[i].setAttribute('r', (R[i] * s).toFixed(2));
          rings[i].setAttribute('stroke-width', (2 * s).toFixed(2));
          rings[i].setAttribute('opacity', (.55 + .45 * p).toFixed(3));
        }
        const d = 8 * (.8 + .7 * level);
        dot.setAttribute('r', d.toFixed(2));
        halo.setAttribute('r', (d * 2.3).toFixed(2));
      }
    };
  },
  water(host, id) {
    host.innerHTML = `<g transform="translate(120 120) scale(.8)"><defs><clipPath id="bpwc${id}"><circle r="138.5"/></clipPath></defs><circle class="wt-glass" r="140"/><g clip-path="url(#bpwc${id})"><g class="wt-lay wt-b" opacity=".38"><path class="wt-w" transform="translate(0 -28)" d="${WAVE_D}"/><rect class="wt-r" x="0" y="0" width="560" height="280"/></g><g class="wt-lay wt-f" opacity=".88"><path class="wt-w" transform="translate(0 -28)" d="${WAVE_D}"/><rect class="wt-r" x="0" y="0" width="560" height="280"/></g></g><circle class="wt-rim" r="140"/></g>`;
    const back = $('.wt-b', host), front = $('.wt-f', host);
    return {
      draw(level, now) {
        const yb = -140 + 280 * (.74 - .58 * level), yf = -140 + 280 * (.78 - .56 * level);
        back.setAttribute('transform', 'translate(' + (-140 - 280 + (now / 7 % 1) * 280).toFixed(1) + ' ' + yb.toFixed(1) + ')');
        front.setAttribute('transform', 'translate(' + (-140 - (now / 5 % 1) * 280).toFixed(1) + ' ' + yf.toFixed(1) + ')');
      }
    };
  },
  rosette(host) {
    host.innerHTML = '<g transform="translate(120 120) scale(.8)"><g class="rs-g">' + [0, 1, 2, 3, 4, 5].map(() => '<circle class="rs-c" r="52"/>').join('') + '</g></g>';
    const g = $('.rs-g', host), cs = $$('.rs-c', host);
    return {
      draw(level) {
        g.setAttribute('transform', 'rotate(' + (-15 + 30 * level).toFixed(2) + ')');
        const s = .8 + .2 * level, d = 65 * level;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          cs[i].setAttribute('cx', (d * Math.sin(a)).toFixed(2));
          cs[i].setAttribute('cy', (-d * Math.cos(a)).toFixed(2));
          cs[i].setAttribute('r', (65 * s).toFixed(2));
        }
      }
    };
  },
  particles(cv) {
    const ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return null;
    const TAU = Math.PI * 2, GOLD = Math.PI * (3 - Math.sqrt(5)), N = 240, R = 142.5, hist = levelHistory(1);
    const groups = Array.from({ length: 8 }, () => []);
    for (let i = 0; i < N; i++) {
      const u = Math.sqrt((i + .5) / N);
      groups[Math.min(7, Math.floor(u * 8))].push({ u, a: i * GOLD, lag: Math.round(u * 15) });
    }
    const lv = new Array(16).fill(0);
    let size = 0, colors = [], frames = 0;
    const paint = () => {
      const ultra = themeRGB('--ultra', [43, 68, 214]), ink = themeRGB('--ink', [27, 27, 27]), paper = themeRGB('--paper', [241, 238, 232]);
      colors = groups.map((_, i) => { const t = i / 7; return cssRGB(t < .55 ? mixRGB(mixRGB(ultra, ink, .4), ultra, t / .55) : mixRGB(ultra, paper, (t - .55) / .45 * .55)); });
    };
    const fit = () => {
      const w = cv.clientWidth || 300, px = Math.round(w * Math.min(window.devicePixelRatio || 1, 2));
      if (px !== size) { size = cv.width = cv.height = px; }
    };
    fit(); paint();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    if (ro) ro.observe(cv);
    return {
      fps: 30,
      draw(level, now, elapsed) {
        if (!size) return;
        if (++frames % 90 === 0) paint();
        hist.push(now, level);
        for (let b = 0; b < 16; b++) lv[b] = hist.at(now - b / 15 * .8);
        const sc = size / 300;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, size, size);
        ctx.setTransform(sc, 0, 0, sc, size / 2, size / 2);
        const spin = elapsed * .05;
        for (let g = 0; g < groups.length; g++) {
          ctx.beginPath();
          for (const d of groups[g]) {
            const p = lv[d.lag], r = R * d.u * (.46 + .54 * p), a = d.a + .3 * p + spin;
            const rad = R * (.01 + .016 * d.u) * (.85 + .3 * p), x = Math.cos(a) * r, y = Math.sin(a) * r;
            ctx.moveTo(x + rad, y);
            ctx.arc(x, y, rad, 0, TAU);
          }
          ctx.fillStyle = colors[g];
          ctx.fill();
        }
      },
      destroy() { if (ro) ro.disconnect(); }
    };
  }
};
