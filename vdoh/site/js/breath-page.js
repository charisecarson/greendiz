(() => {
  // app/core/dom.js
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => [...r.querySelectorAll(s)];
  var root = document.documentElement;
  var store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
      }
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {
      }
    }
  };
  var OBSOLETE_KEYS = ["vdoh-movement-sessions", "vdoh-movement-debug"];
  try {
    OBSOLETE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch (e) {
  }

  // app/core/ui.js
  var toastEl = $("#toast");
  var toastTimer;
  function toast(msg, action) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("has-action", !!action);
    if (action) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "toast-btn";
      b.textContent = action.label;
      b.addEventListener("click", () => {
        clearTimeout(toastTimer);
        toastEl.classList.remove("show");
        action.run();
      });
      toastEl.appendChild(b);
    }
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), action ? 6e3 : 4200);
  }

  // app/core/format.js
  var clamp01 = (x) => Math.min(1, Math.max(0, x));
  var ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var fmtTime = (s) => {
    s = Math.max(0, Math.ceil(s));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };

  // app/breath/views.js
  var Players = /* @__PURE__ */ new Set();
  function levelHistory(span) {
    const ts = [], vs = [];
    return {
      push(t, v) {
        ts.push(t);
        vs.push(v);
        let n = 0;
        while (n < ts.length - 2 && ts[n + 1] < t - span) n++;
        if (n > 8) {
          ts.splice(0, n);
          vs.splice(0, n);
        }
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
  function themeRGB(name2, fallback) {
    const v = String(getComputedStyle(document.documentElement).getPropertyValue(name2) || "").trim();
    const m = /^#([0-9a-f]{6})$/i.exec(v);
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return [n >> 16, n >> 8 & 255, n & 255];
  }
  var mixRGB = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  var cssRGB = (c) => "rgb(" + c.map(Math.round).join(",") + ")";
  var DANDELION_RAYS = [[0, 7, 0.4, 2.1, 60.9, 11.4, 142.2, -11.4, 203.1, 1, 179.9, 0.63, 9.3], [5.7, 6, 0.42, 2.2, 58.3, -2.5, 136.1, 2.5, 194.4, 0, 172.8, 0.57, 8.6], [9.4, 4, 0.38, 1.6, 51.9, 2.3, 121.1, -2.3, 173.1, 0, 153.5, 0.64, 7.8], [15.6, 10, 0.42, 2.2, 70.6, -6.9, 164.8, 6.9, 235.5, 1, 208.2, 0.56, 10.9], [22.1, 11, 0.35, 1.9, 75, 9.7, 175, -9.7, 250, 0, 225.4, 0.64, 9.8], [27.8, 3, 0.42, 1.5, 45.8, -2.8, 106.9, 2.8, 152.7, 1, 130.8, 0.68, 8.8], [31.8, 7, 0.39, 1.6, 61.1, 7.6, 142.6, -7.6, 203.7, 0, 183, 0.56, 8.3], [36.9, 8, 0.38, 1.9, 64, -1.2, 149.4, 1.2, 213.4, 1, 186.5, 0.66, 10.7], [42.1, 9, 0.4, 2.4, 68.5, -5.6, 159.9, 5.6, 228.5, 1, 205.7, 0.57, 9.1], [48.1, 8, 0.38, 2.5, 64.4, -4.2, 150.4, 4.2, 214.8, 0, 194.5, 0.64, 8.1], [52.6, 10, 0.38, 2.1, 73, -7.5, 170.4, 7.5, 243.4, 1, 217.2, 0.68, 10.5], [57.5, 6, 0.35, 2.1, 57.1, 7.5, 133.3, -7.5, 190.5, 0, 171.9, 0.57, 7.4], [63.8, 8, 0.44, 2.2, 63.7, 3.3, 148.6, -3.3, 212.3, 0, 186.3, 0.62, 10.4], [67.3, 8, 0.44, 1.6, 64.9, 7.3, 151.4, -7.3, 216.2, 1, 191.7, 0.65, 9.8], [75.9, 5, 0.38, 2.2, 54, 7.5, 126.1, -7.5, 180.1, 1, 156, 0.59, 9.6], [80, 6, 0.36, 1.8, 59.6, 6.9, 139.1, -6.9, 198.8, 1, 175.7, 0.63, 9.2], [84.3, 3, 0.43, 1.5, 47.6, 6.4, 111, -6.4, 158.6, 0, 136.6, 0.68, 8.8], [90.3, 8, 0.34, 2, 66.4, -0.1, 155, 0.1, 221.4, 1, 196.7, 0.67, 9.9], [93.7, 2, 0.4, 2.4, 42.8, 4.7, 99.8, -4.7, 142.6, 0, 120.1, 0.7, 9], [98.9, 3, 0.38, 2.1, 47.2, -2.1, 110.2, 2.1, 157.4, 1, 137.2, 0.56, 8.1], [105.7, 4, 0.41, 1.9, 51.7, -2.4, 120.6, 2.4, 172.3, 0, 152.6, 0.61, 7.9], [112.9, 4, 0.36, 1.8, 52.7, 5.2, 122.9, -5.2, 175.6, 0, 155.5, 0.65, 8], [114.6, 2, 0.42, 2.4, 45.8, -8.9, 107, 8.9, 152.8, 1, 136.2, 0.64, 6.7], [123, 9, 0.35, 2.3, 67.5, -14.8, 157.4, 14.8, 224.8, 1, 198.4, 0.57, 10.6], [126.5, 2, 0.4, 2.1, 43.5, 5.1, 101.6, -5.1, 145.1, 0, 123.3, 0.66, 8.7], [131.9, 9, 0.36, 2.2, 68.7, -13.3, 160.4, 13.3, 229.1, 1, 206.9, 0.63, 8.9], [139.4, 10, 0.43, 2.1, 71.5, -16.9, 166.9, 16.9, 238.5, 0, 213.2, 0.59, 10.1], [144.7, 3, 0.39, 2.6, 45.6, 10.4, 106.4, -10.4, 152, 1, 129.9, 0.62, 8.8], [148, 2, 0.35, 2.5, 44.2, -9.7, 103.2, 9.7, 147.5, 0, 130.9, 0.64, 6.6], [152.5, 10, 0.42, 1.6, 73.9, -9, 172.5, 9, 246.5, 0, 223.9, 0.61, 9], [157.5, 5, 0.43, 2, 55.8, 2.4, 130.2, -2.4, 186.1, 0, 167.7, 0.6, 7.3], [164.4, 7, 0.39, 1.8, 61.7, 14.7, 144, -14.7, 205.7, 0, 185, 0.61, 8.3], [168, 4, 0.34, 2.3, 50.1, -10.9, 117, 10.9, 167.1, 1, 146, 0.58, 8.4], [174.5, 9, 0.4, 1.9, 69, 6.5, 161, -6.5, 230, 0, 204.8, 0.69, 10.1], [179.4, 9, 0.35, 2.3, 67.2, 0.8, 156.9, -0.8, 224.1, 1, 203.3, 0.69, 8.3], [186.8, 2, 0.38, 2.1, 45.3, 5.1, 105.8, -5.1, 151.1, 0, 128.9, 0.69, 8.9], [190.4, 4, 0.41, 1.6, 49.9, 5.4, 116.4, -5.4, 166.3, 0, 147.7, 0.57, 7.4], [195.6, 9, 0.43, 1.6, 68.3, 8.8, 159.4, -8.8, 227.8, 1, 204.1, 0.58, 9.5], [199.4, 11, 0.41, 1.9, 74, -8.2, 172.8, 8.2, 246.8, 0, 222.9, 0.66, 9.6], [206.9, 11, 0.42, 1.9, 74.7, 1.9, 174.2, -1.9, 248.9, 1, 222.5, 0.68, 10.6], [210.3, 7, 0.41, 1.7, 61.6, 0.9, 143.8, -0.9, 205.4, 0, 183.3, 0.59, 8.8], [216.3, 2, 0.38, 2.1, 43.6, -9.3, 101.7, 9.3, 145.3, 0, 123.5, 0.58, 8.7], [220.7, 1, 0.43, 2.5, 41.9, -1.8, 97.8, 1.8, 139.6, 1, 121.9, 0.6, 7.1], [228.1, 0, 0.4, 2.3, 38.2, 6, 89.1, -6, 127.3, 0, 110.4, 0.69, 6.8], [233.4, 3, 0.35, 2.4, 47.5, -7.2, 110.8, 7.2, 158.2, 1, 141.9, 0.57, 6.5], [236.6, 10, 0.34, 1.5, 70.5, -4.9, 164.4, 4.9, 234.9, 1, 208.2, 0.67, 10.7], [243.4, 0, 0.34, 2.1, 38.3, -2.5, 89.4, 2.5, 127.7, 1, 113.2, 0.68, 5.8], [250.3, 4, 0.35, 1.5, 50.7, -9.3, 118.3, 9.3, 169, 0, 150, 0.66, 7.6], [255.1, 5, 0.39, 2.2, 56, -5.6, 130.7, 5.6, 186.7, 0, 162.7, 0.65, 9.6], [259, 8, 0.38, 2.6, 66.7, -2.8, 155.5, 2.8, 222.2, 1, 198.7, 0.65, 9.4], [263.1, 8, 0.4, 2.4, 64.8, -9.6, 151.1, 9.6, 215.9, 0, 195.4, 0.58, 8.2], [271.7, 6, 0.36, 2.5, 57.1, -14.8, 133.2, 14.8, 190.3, 1, 169.9, 0.63, 8.2], [276.6, 10, 0.43, 2.1, 72.4, -3.9, 168.9, 3.9, 241.2, 1, 218.6, 0.6, 9.1], [279.1, 1, 0.35, 2.2, 40.1, -4.3, 93.5, 4.3, 133.5, 0, 117.1, 0.59, 6.6], [286, 8, 0.43, 2, 63.9, -10.5, 149.1, 10.5, 213.1, 1, 188, 0.65, 10], [290.5, 3, 0.37, 2.2, 46.7, -8.4, 108.9, 8.4, 155.6, 1, 135.2, 0.59, 8.2], [295.5, 0, 0.35, 2.1, 38.9, -3.7, 90.9, 3.7, 129.8, 1, 114.9, 0.7, 6], [302.6, 9, 0.41, 2.5, 67.2, -2.9, 156.7, 2.9, 223.9, 1, 201.6, 0.66, 8.9], [305.8, 4, 0.37, 2.5, 50.1, -11.5, 116.8, 11.5, 166.8, 0, 143.5, 0.59, 9.3], [310.5, 3, 0.34, 2.3, 46.4, 4.4, 108.3, -4.4, 154.7, 0, 135.4, 0.63, 7.7], [316.6, 10, 0.41, 1.9, 73.1, -14.9, 170.5, 14.9, 243.6, 1, 214.4, 0.63, 11.7], [324.1, 11, 0.37, 2.5, 74.4, -4.3, 173.6, 4.3, 248.1, 0, 225.6, 0.62, 9], [326.9, 8, 0.38, 2, 64.6, 13.8, 150.7, -13.8, 215.3, 0, 191.5, 0.57, 9.5], [332.6, 8, 0.37, 1.6, 63.2, -7.6, 147.4, 7.6, 210.6, 1, 185.4, 0.68, 10.1], [340.3, 4, 0.38, 1.9, 52.4, -2.8, 122.2, 2.8, 174.5, 0, 154.5, 0.57, 8], [343.5, 4, 0.36, 2.1, 49.5, -12.9, 115.6, 12.9, 165.1, 1, 141.7, 0.55, 9.4], [350.6, 8, 0.42, 1.6, 66.6, -17.6, 155.4, 17.6, 222, 1, 200.9, 0.56, 8.4], [352.9, 10, 0.42, 2.2, 73.2, 5.7, 170.9, -5.7, 244.1, 0, 215.7, 0.59, 11.4]];
  var SPIRAL = (() => {
    const pts = [], len = [0];
    for (let i = 0; i <= 216; i++) {
      const th = 18.51 * i / 216, r = 2.4 + 6.89 * th, a = th - 1.236;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
      if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { pts, len, d: "M" + pts.map((p2) => p2[0].toFixed(1) + " " + p2[1].toFixed(1)).join("L") };
  })();
  var WAVE_D = "M0 15Q70 0 140 15T280 15T420 15T560 15V30H0Z";
  var BREATH_VIEWS = {
    dandelion(host, id) {
      const hist = levelHistory(1.4), lv = new Array(12).fill(0);
      host.innerHTML = `<g transform="translate(120 120) scale(.4)"><defs><path id="bpdl${id}" d="M0 0C1 0 1.4-1 2.5-1A1 1 0 0 1 2.5 1C1.4 1 1 0 0 0Z"/></defs><g class="dn-spin">${DANDELION_RAYS.map((r) => `<g transform="rotate(${r[0]})"><path class="dn-stem" d="M0 0C${r[4]} ${r[5]} ${r[6]} ${r[7]} ${r[8]} 0"/><g class="dn-tip${r[9] ? " b" : ""}"><use href="#bpdl${id}" transform="scale(${r[12]})"/></g></g>`).join("")}</g><circle class="dn-hub" r="15"/></g>`;
      const spin = $(".dn-spin", host), hub = $(".dn-hub", host), stems = $$(".dn-stem", host), tips = $$(".dn-tip", host);
      return {
        fps: 30,
        draw(level, now, elapsed) {
          hist.push(now, level);
          for (let b = 0; b < 12; b++) lv[b] = hist.at(now - b * 0.1);
          spin.setAttribute("transform", "rotate(" + (elapsed * 2.4 % 360).toFixed(2) + ")");
          for (let i = 0; i < DANDELION_RAYS.length; i++) {
            const r = DANDELION_RAYS[i], p2 = lv[r[1]], k = r[2] + (1 - r[2]) * p2;
            stems[i].setAttribute("transform", "scale(" + k.toFixed(3) + ")");
            stems[i].setAttribute("stroke-width", (r[3] / k).toFixed(2));
            tips[i].setAttribute("transform", "translate(" + (r[10] * k).toFixed(1) + " 0) scale(" + (r[11] + (1 - r[11]) * p2).toFixed(3) + ")");
          }
          hub.setAttribute("r", (15 * (0.8 + 0.45 * level)).toFixed(2));
        }
      };
    },
    spiral(host, id) {
      host.innerHTML = `<g transform="translate(120 120) scale(.8)"><defs><linearGradient id="bpsg${id}" gradientUnits="userSpaceOnUse" x1="-130" y1="0" x2="130" y2="0"><stop class="sp-a" offset="0"/><stop class="sp-b" offset="1"/></linearGradient></defs><g class="sp-rot"><path class="sp-track" d="${SPIRAL.d}"/><path class="sp-draw" pathLength="100" stroke-dasharray="100" stroke="url(#bpsg${id})" d="${SPIRAL.d}"/><circle class="sp-dot" r="8"/></g><circle class="sp-core" r="6"/></g>`;
      const rot = $(".sp-rot", host), draw = $(".sp-draw", host), dot = $(".sp-dot", host), core = $(".sp-core", host);
      const total = SPIRAL.len[SPIRAL.len.length - 1];
      return {
        draw(level) {
          const at = level * total;
          let lo = 0, hi = SPIRAL.len.length - 1;
          while (hi - lo > 1) {
            const mid = lo + hi >> 1;
            if (SPIRAL.len[mid] <= at) lo = mid;
            else hi = mid;
          }
          const seg = SPIRAL.len[hi] - SPIRAL.len[lo] || 1, k = clamp01((at - SPIRAL.len[lo]) / seg);
          const x = SPIRAL.pts[lo][0] + (SPIRAL.pts[hi][0] - SPIRAL.pts[lo][0]) * k, y = SPIRAL.pts[lo][1] + (SPIRAL.pts[hi][1] - SPIRAL.pts[lo][1]) * k;
          rot.setAttribute("transform", "rotate(" + (-45 * (1 - level)).toFixed(2) + ")");
          draw.setAttribute("stroke-dashoffset", (100 * (1 - level)).toFixed(2));
          dot.setAttribute("cx", x.toFixed(2));
          dot.setAttribute("cy", y.toFixed(2));
          core.setAttribute("r", (6 * (0.8 + 0.7 * level)).toFixed(2));
        }
      };
    },
    bubble(host) {
      host.innerHTML = '<div class="bb-wrap"><div class="bb-main"><div class="bb-body"></div><div class="bb-film"></div></div><div class="bb-h1"></div><div class="bb-h2"></div></div>';
      const wrap = $(".bb-wrap", host);
      return { draw(level) {
        wrap.style.transform = "scale(" + (0.5 + 0.5 * level).toFixed(4) + ")";
      } };
    },
    rings(host) {
      const R = [144, 116, 88, 60, 32], SO = [0.2, 0.28, 0.38, 0.5, 0.65], FO = [0.03, 0.04, 0.06, 0.08, 0.11];
      const hist = levelHistory(0.8);
      host.innerHTML = `<g transform="translate(120 120) scale(.8)">${R.map((r, i) => `<circle class="rg" r="${r}" stroke-opacity="${SO[i]}" fill-opacity="${FO[i]}"/>`).join("")}<circle class="rg-halo" r="16"/><circle class="rg-dot" r="8"/></g>`;
      const rings = $$(".rg", host), halo = $(".rg-halo", host), dot = $(".rg-dot", host);
      return {
        draw(level, now) {
          hist.push(now, level);
          for (let i = 0; i < R.length; i++) {
            const p2 = hist.at(now - 0.12 * i), s = 0.5 + 0.5 * p2;
            rings[i].setAttribute("r", (R[i] * s).toFixed(2));
            rings[i].setAttribute("stroke-width", (2 * s).toFixed(2));
            rings[i].setAttribute("opacity", (0.55 + 0.45 * p2).toFixed(3));
          }
          const d = 8 * (0.8 + 0.7 * level);
          dot.setAttribute("r", d.toFixed(2));
          halo.setAttribute("r", (d * 2.3).toFixed(2));
        }
      };
    },
    water(host, id) {
      host.innerHTML = `<g transform="translate(120 120) scale(.8)"><defs><clipPath id="bpwc${id}"><circle r="138.5"/></clipPath></defs><circle class="wt-glass" r="140"/><g clip-path="url(#bpwc${id})"><g class="wt-lay wt-b" opacity=".38"><path class="wt-w" transform="translate(0 -28)" d="${WAVE_D}"/><rect class="wt-r" x="0" y="0" width="560" height="280"/></g><g class="wt-lay wt-f" opacity=".88"><path class="wt-w" transform="translate(0 -28)" d="${WAVE_D}"/><rect class="wt-r" x="0" y="0" width="560" height="280"/></g></g><circle class="wt-rim" r="140"/></g>`;
      const back = $(".wt-b", host), front = $(".wt-f", host);
      return {
        draw(level, now) {
          const yb = -140 + 280 * (0.74 - 0.58 * level), yf = -140 + 280 * (0.78 - 0.56 * level);
          back.setAttribute("transform", "translate(" + (-140 - 280 + now / 7 % 1 * 280).toFixed(1) + " " + yb.toFixed(1) + ")");
          front.setAttribute("transform", "translate(" + (-140 - now / 5 % 1 * 280).toFixed(1) + " " + yf.toFixed(1) + ")");
        }
      };
    },
    rosette(host) {
      host.innerHTML = '<g transform="translate(120 120) scale(.8)"><g class="rs-g">' + [0, 1, 2, 3, 4, 5].map(() => '<circle class="rs-c" r="52"/>').join("") + "</g></g>";
      const g = $(".rs-g", host), cs = $$(".rs-c", host);
      return {
        draw(level) {
          g.setAttribute("transform", "rotate(" + (-15 + 30 * level).toFixed(2) + ")");
          const s = 0.8 + 0.2 * level, d = 65 * level;
          for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            cs[i].setAttribute("cx", (d * Math.sin(a)).toFixed(2));
            cs[i].setAttribute("cy", (-d * Math.cos(a)).toFixed(2));
            cs[i].setAttribute("r", (65 * s).toFixed(2));
          }
        }
      };
    },
    particles(cv) {
      const ctx = cv.getContext && cv.getContext("2d");
      if (!ctx) return null;
      const TAU = Math.PI * 2, GOLD = Math.PI * (3 - Math.sqrt(5)), N = 240, R = 142.5, hist = levelHistory(1);
      const groups = Array.from({ length: 8 }, () => []);
      for (let i = 0; i < N; i++) {
        const u = Math.sqrt((i + 0.5) / N);
        groups[Math.min(7, Math.floor(u * 8))].push({ u, a: i * GOLD, lag: Math.round(u * 15) });
      }
      const lv = new Array(16).fill(0);
      let size = 0, colors = [], frames = 0;
      const paint = () => {
        const ultra = themeRGB("--ultra", [43, 68, 214]), ink = themeRGB("--ink", [27, 27, 27]), paper = themeRGB("--paper", [241, 238, 232]);
        colors = groups.map((_, i) => {
          const t = i / 7;
          return cssRGB(t < 0.55 ? mixRGB(mixRGB(ultra, ink, 0.4), ultra, t / 0.55) : mixRGB(ultra, paper, (t - 0.55) / 0.45 * 0.55));
        });
      };
      const fit = () => {
        const w = cv.clientWidth || 300, px = Math.round(w * Math.min(window.devicePixelRatio || 1, 2));
        if (px !== size) {
          size = cv.width = cv.height = px;
        }
      };
      fit();
      paint();
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
      if (ro) ro.observe(cv);
      return {
        fps: 30,
        draw(level, now, elapsed) {
          if (!size) return;
          if (++frames % 90 === 0) paint();
          hist.push(now, level);
          for (let b = 0; b < 16; b++) lv[b] = hist.at(now - b / 15 * 0.8);
          const sc = size / 300;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, size, size);
          ctx.setTransform(sc, 0, 0, sc, size / 2, size / 2);
          const spin = elapsed * 0.05;
          for (let g = 0; g < groups.length; g++) {
            ctx.beginPath();
            for (const d of groups[g]) {
              const p2 = lv[d.lag], r = R * d.u * (0.46 + 0.54 * p2), a = d.a + 0.3 * p2 + spin;
              const rad = R * (0.01 + 0.016 * d.u) * (0.85 + 0.3 * p2), x = Math.cos(a) * r, y = Math.sin(a) * r;
              ctx.moveTo(x + rad, y);
              ctx.arc(x, y, rad, 0, TAU);
            }
            ctx.fillStyle = colors[g];
            ctx.fill();
          }
        },
        destroy() {
          if (ro) ro.disconnect();
        }
      };
    }
  };

  // data/breath.js
  var BREATH = {
    long: {
      name: "Длинный выдох",
      count: "4-6",
      min: 2,
      desc: "Снижает напряжение",
      start: "Положи руку на живот",
      seq: [["in", 4, 1], ["out", 6, 0]],
      hint: { in: "живот наполняется", out: "живот сдувается" }
    },
    box: {
      name: "Квадрат",
      count: "4-4-4-4",
      min: 3,
      desc: "Возвращает фокус",
      start: "Выпрями спину. Расслабься.",
      seq: [["in", 4, 1], ["hold", 4, 1], ["out", 4, 0], ["rest", 4, 0]],
      hint: { in: "спокойно", hold: "не напрягайся, просто жди", out: "напряжение уходит", rest: "не напрягайся, просто жди" }
    },
    relax: {
      name: "Релакс",
      count: "4-7-8",
      cycles: 4,
      desc: "Помогает уснуть",
      start: "Выпрями спину. Расслабься.",
      seq: [["in", 4, 1], ["hold", 7, 1], ["out", 8, 0]],
      hint: { in: "медленно и бесшумно", hold: "не напрягайся, просто жди", out: "как будто дуешь" }
    },
    mood: {
      name: "Поднять настроение",
      count: "3+1-6",
      min: 5,
      desc: "Поднимает настроение",
      start: "Выпрями спину. Расслабься.",
      seq: [["in", 3, 0.75], ["in2", 1, 1], ["out", 6, 0]],
      hint: { in: "живот наполняется", in2: "живот наполняется", out: "медленно и спокойно" }
    },
    even: {
      name: "Расслабиться",
      count: "5-5",
      min: 5,
      desc: "Расслабляет",
      start: "Положи руку на живот",
      seq: [["in", 5, 1], ["out", 5, 0]],
      hint: { in: "живот наполняется", out: "живот сдувается" }
    },
    quick: {
      name: "Взбодриться",
      count: "3-3",
      min: 2,
      desc: "Бодрит",
      start: "Положи руку на живот",
      seq: [["in", 3, 1], ["out", 3, 0]],
      hint: { in: "живот наполняется", out: "живот сдувается" }
    },
    sigh: {
      name: "Двойной вдох",
      count: "2-1-7",
      min: 1,
      desc: "Снижает тревожность",
      start: "Выпрями спину. Расслабься.",
      seq: [["in", 1.6, 0.65], ["in2", 1, 1], ["out", 6.5, 0]],
      hint: { in: "живот наполняется", in2: "живот наполняется", out: "медленно и спокойно" }
    }
  };
  var BREATH_VIEW_KEYS = ["circle", "dandelion", "spiral", "bubble", "rings", "water", "rosette", "particles", "wave", "lungs"];
  var BREATH_GOALS = [["mood", "Поднять настроение"], ["long", "Успокоиться"], ["even", "Расслабиться"], ["relax", "Уснуть"], ["box", "Сфокусироваться"], ["quick", "Взбодриться"]];
  var PHASE_LABEL = { in: "Вдох носом", in2: "Ещё вдох", hold: "Задержка", out: "Выдох ртом", rest: "Задержка" };

  // audio.js
  var AudioKit = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, out = null, noiseBuf = null;
    function ensure() {
      if (!AC) return null;
      if (!ctx) {
        try {
          ctx = new AC();
        } catch (e) {
          return null;
        }
        out = ctx.createDynamicsCompressor();
        out.threshold.value = -20;
        out.knee.value = 18;
        out.ratio.value = 4;
        out.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {
      });
      return ctx;
    }
    function noise() {
      if (noiseBuf) return noiseBuf;
      const len = ctx.sampleRate * 4;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
      return noiseBuf;
    }
    function panner(p2) {
      if (ctx.createStereoPanner) {
        const n = ctx.createStereoPanner();
        n.pan.value = p2;
        return n;
      }
      return ctx.createGain();
    }
    function envelope(g, t, peak, attack, dur) {
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    }
    function fadeBus(bus, to, sec) {
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(to, t + sec);
    }
    function chime(freq = 523.25, { gain = 0.12, dur = 2.2, pan = 0, delay = 0 } = {}) {
      if (!ensure()) return;
      const t = ctx.currentTime + 0.01 + delay;
      const g = ctx.createGain();
      envelope(g, t, gain, 0.012, dur);
      const p2 = panner(pan);
      g.connect(p2);
      p2.connect(out);
      [[1, 1], [2.01, 0.2], [3.98, 0.05]].forEach(([m, a]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq * m;
        og.gain.value = a;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + dur + 0.05);
      });
    }
    function tone(freq, { gain = 0.05, dur = 1.5 } = {}) {
      if (!ensure()) return;
      const t = ctx.currentTime + 0.01;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.25);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    function tap(pan = 0) {
      if (!ensure()) return;
      const t = ctx.currentTime + 5e-3;
      const g = ctx.createGain(), p2 = panner(pan);
      envelope(g, t, 0.3, 6e-3, 0.26);
      g.connect(p2);
      p2.connect(out);
      [[330, 165, 1], [990, 700, 0.18]].forEach(([f1, f2, a]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f1, t);
        o.frequency.exponentialRampToValueAtTime(f2, t + 0.16);
        og.gain.value = a;
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + 0.3);
      });
    }
    function relaxSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.8, 2);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 600;
      lp.Q.value = 0.4;
      lp.connect(bus);
      const sources = [];
      [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i % 2 ? "sine" : "triangle";
        o.frequency.value = f;
        o.detune.value = (Math.random() - 0.5) * 10;
        g.gain.value = 0.06 / (1 + i * 0.4);
        o.connect(g);
        g.connect(lp);
        o.start();
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 0.04 + Math.random() * 0.08;
        lg.gain.value = 0.022 / (1 + i * 0.4);
        lfo.connect(lg);
        lg.connect(g.gain);
        lfo.start();
        sources.push(o, lfo);
      });
      const n = ctx.createBufferSource();
      n.buffer = noise();
      n.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 500;
      bp.Q.value = 0.7;
      const ng = ctx.createGain();
      ng.gain.value = 0.04;
      n.connect(bp);
      bp.connect(ng);
      ng.connect(bus);
      n.start();
      sources.push(n);
      return {
        setBreath(l) {
          const t = ctx.currentTime;
          lp.frequency.setTargetAtTime(420 + l * 900, t, 0.25);
          bp.frequency.setTargetAtTime(340 + l * 520, t, 0.3);
          ng.gain.setTargetAtTime(0.04 + l * 0.16, t, 0.25);
        },
        stop() {
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            sources.forEach((s) => {
              try {
                s.stop();
              } catch (e) {
              }
            });
            bus.disconnect();
          }, 950);
        }
      };
    }
    function birdsSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.8, 1.5);
      let alive = true, timer = null;
      function chirp() {
        if (!alive) return;
        const t = ctx.currentTime + 0.02;
        const base = 2500 + Math.random() * 2300;
        const notes = 2 + Math.floor(Math.random() * 4);
        const g0 = ctx.createGain(), p2 = panner((Math.random() * 2 - 1) * 0.8);
        g0.gain.value = 0.035 + Math.random() * 0.05;
        g0.connect(p2);
        p2.connect(bus);
        let st = t;
        for (let i = 0; i < notes; i++) {
          const d = 0.05 + Math.random() * 0.07;
          const f1 = base * (0.9 + Math.random() * 0.25), f2 = f1 * (Math.random() < 0.5 ? 1.35 : 0.72);
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(f1, st);
          o.frequency.exponentialRampToValueAtTime(f2, st + d);
          envelope(g, st, 1, 0.01, d);
          o.connect(g);
          g.connect(g0);
          o.start(st);
          o.stop(st + d + 0.02);
          st += d + 0.03 + Math.random() * 0.06;
        }
        timer = setTimeout(chirp, 700 + Math.random() * 2600);
      }
      timer = setTimeout(chirp, 500);
      return {
        setBreath(l) {
          bus.gain.setTargetAtTime(0.6 + l * 0.3, ctx.currentTime, 0.3);
        },
        stop() {
          alive = false;
          clearTimeout(timer);
          fadeBus(bus, 0, 0.7);
          setTimeout(() => {
            bus.disconnect();
          }, 850);
        }
      };
    }
    let whiteBuf = null;
    function white() {
      if (whiteBuf) return whiteBuf;
      const len = ctx.sampleRate * 3;
      whiteBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = whiteBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return whiteBuf;
    }
    function loopSrc(buf) {
      const n = ctx.createBufferSource();
      n.buffer = buf;
      n.loop = true;
      n.start();
      return n;
    }
    function filt(type, f, q) {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      if (q) b.Q.value = q;
      return b;
    }
    function chain(...nodes) {
      for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
      return nodes[nodes.length - 1];
    }
    function rainSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.9, 2);
      const n = loopSrc(white()), g = ctx.createGain();
      g.gain.value = 0.07;
      chain(n, filt("highpass", 900), filt("lowpass", 5200), g, bus);
      const drops = setInterval(() => {
        if (Math.random() < 0.35) return;
        const t = ctx.currentTime, s = ctx.createBufferSource();
        s.buffer = white();
        const bp = filt("bandpass", 1800 + Math.random() * 3500, 6), dg = ctx.createGain(), p2 = panner(Math.random() * 1.6 - 0.8);
        envelope(dg, t, 0.05 + Math.random() * 0.05, 3e-3, 0.05);
        chain(s, bp, dg, p2, bus);
        s.start(t, Math.random() * 2, 0.08);
      }, 55);
      return {
        setBreath(l) {
          g.gain.setTargetAtTime(0.06 + l * 0.03, ctx.currentTime, 0.4);
        },
        stop() {
          clearInterval(drops);
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            try {
              n.stop();
            } catch (e) {
            }
            bus.disconnect();
          }, 950);
        }
      };
    }
    function forestSynth(dest = out) {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(dest);
      fadeBus(bus, 0.9, 2.5);
      const w = ctx.createBufferSource();
      w.buffer = noise();
      w.loop = true;
      w.start();
      const wl = filt("lowpass", 520, 0.5), wg = ctx.createGain();
      wg.gain.value = 0.16;
      chain(w, wl, wg, bus);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07;
      lg.gain.value = 180;
      lfo.connect(lg);
      lg.connect(wl.frequency);
      lfo.start();
      const r = loopSrc(white()), rg = ctx.createGain();
      rg.gain.value = 0.012;
      chain(r, filt("bandpass", 3200, 0.8), rg, bus);
      const rl = ctx.createOscillator(), rlg = ctx.createGain();
      rl.frequency.value = 0.23;
      rlg.gain.value = 0.01;
      rl.connect(rlg);
      rlg.connect(rg.gain);
      rl.start();
      const chirp = () => {
        const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), p2 = panner(Math.random() * 1.4 - 0.7);
        const f = 2400 + Math.random() * 1400;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.07);
        envelope(g, t, 0.012, 0.01, 0.12);
        chain(o, g, p2, bus);
        o.start(t);
        o.stop(t + 0.2);
      };
      const birdsT = setInterval(() => {
        if (Math.random() < 0.3) {
          chirp();
          setTimeout(chirp, 140);
        }
      }, 2600);
      return {
        setBreath(l) {
          wg.gain.setTargetAtTime(0.12 + l * 0.08, ctx.currentTime, 0.5);
        },
        stop() {
          clearInterval(birdsT);
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            [w, r, lfo, rl].forEach((s) => {
              try {
                s.stop();
              } catch (e) {
              }
            });
            bus.disconnect();
          }, 950);
        }
      };
    }
    const FILES = { birds: "/audio/birds-2.mp3", relax: "/audio/relax-4.mp3", rain: "/audio/rain-2.mp3", forest: "/audio/forest-2.mp3", storm: "/audio/storm-2.mp3", sea: "/audio/sea-2.mp3", river: "/audio/river-2.mp3", train: "/audio/train-2.mp3" };
    let slot = null;
    function load(key) {
      if (slot && slot.key === key) return slot.promise;
      const promise = fetch(FILES[key]).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }).then((b) => new Promise((ok, no) => {
        const p2 = ctx.decodeAudioData(b, ok, no);
        if (p2 && p2.catch) p2.catch(no);
      }));
      slot = { key, promise };
      promise.catch(() => {
        if (slot && slot.promise === promise) slot = null;
      });
      return promise;
    }
    function sampled(key, synth, vol = 1) {
      const bus = ctx.createGain(), mod = ctx.createGain(), level = ctx.createGain();
      bus.gain.value = 0;
      mod.gain.value = 0.8;
      level.gain.value = vol;
      bus.connect(mod);
      mod.connect(level);
      level.connect(out);
      let src = null, inner = null, alive = true;
      load(key).then((buf) => {
        if (!alive) return;
        src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(bus);
        src.start();
        fadeBus(bus, 1, 1.8);
      }).catch(() => {
        if (alive) inner = synth(level);
      });
      return {
        setBreath(l) {
          if (inner) inner.setBreath(l);
          else mod.gain.setTargetAtTime(0.7 + l * 0.25, ctx.currentTime, 0.4);
        },
        setVolume(v) {
          level.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
        },
        stop() {
          alive = false;
          if (inner) inner.stop();
          fadeBus(bus, 0, 0.8);
          setTimeout(() => {
            try {
              if (src) src.stop();
            } catch (e) {
            }
            bus.disconnect();
            mod.disconnect();
            level.disconnect();
          }, 950);
        }
      };
    }
    const relax = (vol) => sampled("relax", relaxSynth, vol);
    const birds = (vol) => sampled("birds", birdsSynth, vol);
    const rain = (vol) => sampled("rain", rainSynth, vol);
    const forest = (vol) => sampled("forest", forestSynth, vol);
    let held = false, holdSeq = 0;
    const hold = (on) => {
      holdSeq++;
      held = !!on;
      if (!held && ctx && document.hidden) ctx.suspend().catch(() => {
      });
    };
    const holdLater = (ms) => {
      const seq = holdSeq, t = setTimeout(() => {
        if (seq === holdSeq) hold(false);
      }, ms);
      if (t && t.unref) t.unref();
    };
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) {
        if (!held) ctx.suspend().catch(() => {
        });
      } else ctx.resume().catch(() => {
      });
    });
    function breath2() {
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(out);
      fadeBus(bus, 1, 0.8);
      const n = loopSrc(white()), bp = filt("bandpass", 800, 0.9), g = ctx.createGain();
      g.gain.value = 0;
      chain(n, bp, filt("lowpass", 2600), g, bus);
      let prev = null, pt = 0, flow = 0;
      return {
        setBreath(l) {
          const t = ctx.currentTime;
          if (prev !== null && t > pt) {
            const rate = (l - prev) / (t - pt);
            flow += (Math.min(1, Math.abs(rate) * 1.4) - flow) * 0.35;
            bp.frequency.setTargetAtTime(rate > 0 ? 1100 + l * 500 : 650 + l * 300, t, 0.15);
            g.gain.setTargetAtTime(flow * 0.32, t, 0.12);
          }
          prev = l;
          pt = t;
        },
        stop() {
          fadeBus(bus, 0, 0.5);
          setTimeout(() => {
            try {
              n.stop();
            } catch (e) {
            }
            bus.disconnect();
          }, 650);
        }
      };
    }
    const SHAPES = { white: { hp: 40, lp: 5e3, g: 0.149 }, pink: { hp: 30, lp: 5e3, g: 0.422 }, brown: { hp: 25, lp: 1500, g: 0.431 } };
    function fillNoise(d, kind) {
      let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === "white") d[i] = w;
        else if (kind === "brown") {
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.5;
        } else {
          b0 = 0.99765 * b0 + w * 0.099;
          b1 = 0.963 * b1 + w * 0.2965;
          b2 = 0.57 * b2 + w * 1.0527;
          d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11;
        }
      }
    }
    function shaped(kind, c = ctx) {
      const shape = SHAPES[kind] || SHAPES.pink, sr = c.sampleRate, len = Math.round(sr * 30), xf = Math.round(sr * 3), warm = Math.round(sr);
      const buf = c.createBuffer(2, len, sr), x = new Float32Array(warm + len + xf);
      for (let ch = 0; ch < 2; ch++) {
        fillNoise(x, kind);
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = x[warm + i];
        for (let i = 0; i < xf; i++) {
          const a = Math.PI / 2 * i / xf;
          d[i] = x[warm + i] * Math.sin(a) + x[warm + len + i] * Math.cos(a);
        }
      }
      const src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf;
      src.loop = true;
      hp.type = "highpass";
      hp.frequency.value = shape.hp;
      hp.Q.value = Math.SQRT1_2;
      lp.type = "lowpass";
      lp.frequency.value = shape.lp;
      lp.Q.value = Math.SQRT1_2;
      g.gain.value = shape.g;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(g);
      return { src, out: g };
    }
    const sample = (key) => ctx && FILES[key] ? load(key) : Promise.reject(new Error("no audio"));
    return { ensure, hold, holdLater, sample, shaped, chime, tone, tap, relax, birds, rain, forest, breath: breath2, get ok() {
      return !!AC;
    } };
  })();

  // app/core/device.js
  var Settings = {
    viz: BREATH_VIEW_KEYS.includes(store.get("vdoh-viz")) ? store.get("vdoh-viz") : "circle",
    snd: ["birds", "relax", "rain", "forest", "breath"].includes(store.get("vdoh-snd")) ? store.get("vdoh-snd") : "birds",
    char: store.get("vdoh-char") === "girl" ? "girl" : "cat",
    vib: store.get("vdoh-vib") !== "0",
    set(k, v) {
      this[k] = v;
      store.set("vdoh-" + k, typeof v === "boolean" ? v ? "1" : "0" : v);
      Players.forEach((p2) => p2.sync());
    }
  };
  var canVibrate = "vibrate" in navigator;
  var vib = (ms) => {
    if (Settings.vib && canVibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try {
      navigator.vibrate(ms);
    } catch (e) {
    }
  };
  var Wake = {
    want: false,
    lock: null,
    pending: false,
    async on() {
      this.want = true;
      if (this.lock || this.pending || document.hidden || !navigator.wakeLock) return;
      this.pending = true;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (!this.want) {
          lock.release().catch(() => {
          });
          return;
        }
        this.lock = lock;
        lock.addEventListener("release", () => {
          if (this.lock === lock) this.lock = null;
        });
      } catch (e) {
      } finally {
        this.pending = false;
      }
    },
    off() {
      this.want = false;
      if (this.lock) {
        const lock = this.lock;
        this.lock = null;
        lock.release().catch(() => {
        });
      }
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Wake.want) Wake.on();
  });
  var Snd = {
    on: store.get("vdoh-psound") !== "0",
    listener: null,
    set(v) {
      this.on = v;
      if (v && !AudioKit.ensure()) {
        this.on = false;
        toast("Звук недоступен в этом браузере.");
      }
      store.set("vdoh-psound", this.on ? "1" : "0");
      Players.forEach((p2) => p2.globalSound(this.on));
      syncGlobalSound();
      if (this.listener) this.listener(this.on);
    }
  };
  var globalSound = $("#globalSound");
  function syncGlobalSound() {
    if (!globalSound) return;
    globalSound.setAttribute("aria-pressed", String(Snd.on));
    globalSound.setAttribute("aria-label", Snd.on ? "Выключить звук" : "Включить звук");
  }
  if (globalSound) globalSound.addEventListener("click", () => Snd.set(!Snd.on));
  syncGlobalSound();
  function setLabel(el, txt) {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    el.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" });
  }

  // app/core/icons.js
  var ICON = {
    pause: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5.8v12.4l10.2-6.2z" fill="currentColor"/></svg>',
    prev: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    sound: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="ico-mute"><path d="M4.6 10v4h3l4.2 3.6V6.4L7.6 10z"/><path d="M15.6 10l4 4M19.6 10l-4 4"/></g><g class="ico-sound"><path d="M4.6 10v4h3l4.2 3.6V6.4L7.6 10z"/><path d="M15.2 9.8a3.2 3.2 0 0 1 0 4.4M17.8 7.6a6.4 6.4 0 0 1 0 8.8"/></g></svg>',
    sliders: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 8.5h8.6M17.4 8.5H20M4 15.5h2.6M11.4 15.5H20"/><circle cx="15" cy="8.5" r="2.4"/><circle cx="9" cy="15.5" r="2.4"/></svg>',
    share: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    upload: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    edit: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  var CHARACTER = `
    <g class="bp-ch" fill="none" stroke="currentColor" stroke-width="2">
      <g transform="translate(-12 -30) scale(1.1)">
        <path class="f" d="M112 132v30h16v-30"/>
        <g class="ch-body">
          <path class="f" d="M34 250c0-44 14-74 44-86 12-5 26-7 42-7s30 2 42 7c30 12 44 42 44 86"/>
          <path d="M100 158c3 9 11 14 20 14s17-5 20-14"/>
          <path d="M58 186c7 3 12 9 14 18M52 202c7 3 12 9 14 18M64 174c6 3 10 8 12 15M182 186c-7 3-12 9-14 18M188 202c-7 3-12 9-14 18M176 174c-6 3-10 8-12 15" stroke-width="1.5"/>
          <path class="f" d="M66 176c-4 20 0 38 14 46 10 6 24 6 36 2"/>
          <path d="M78 228c10 4 24 4 38-2M112 222l4 6M106 224l4 6"/>
        </g>
        <g class="ch-head">
          <path class="k" d="M141 100c11 5 16 17 14 30-1 9-5 17-10 22 2-9 2-17-1-24-2-6-5-10-7-15z"/>
          <ellipse class="tie" cx="142" cy="103" rx="4" ry="5.5" transform="rotate(-25 142 103)"/>
          <path class="f" d="M96 104c0-20 10-33 24-33s24 13 24 33c0 23-11 40-24 40s-24-17-24-40z"/>
          <path class="f" d="M96 110c-6-2-9 3-7 8s6 7 9 5M144 110c6-2 9 3 7 8s-6 7-9 5"/>
          <path class="k" d="M92 118c-9-32 4-56 31-56 27 0 37 24 31 54-1-9-4-15-8-19-3 7-9 10-15 10 3-4 4-8 3-13-7 8-20 12-32 11-3 4-6 8-7 13z"/>
          <path d="M107 112q5 4 10 0M123 112q5 4 10 0" stroke-width="1.8"/>
          <path d="M120 116c-2 6-3 9 0 11" stroke-width="1.6"/>
          <path d="M114 132q6 4 12 0" stroke-width="1.8"/>
          <circle class="b" cx="105" cy="124" r="4.5" stroke="none"/><circle class="b" cx="135" cy="124" r="4.5" stroke="none"/>
        </g>
        <g class="ch-hand">
          <path class="f" d="M114 220c4-8 14-12 26-11 8 1 16 4 20 8 3 3 2 7-2 7l-10-1c4 2 5 5 2 7-10 3-24 2-32-1-4-2-5-6-4-9z"/>
          <path d="M138 212c6 1 12 3 16 6M136 218c6 1 11 2 14 4" stroke-width="1.4"/>
        </g>
      </g>
    </g>`;
  var CHARACTER_CAT = `
<g class="bp-ch bp-cat" fill="none" stroke="currentColor" stroke-width="2">
<g class="ch-body">
<path class="k" stroke="none" d="M22 210L34 182C48 166 68 156 90 150L96 126H144L150 150C172 156 192 166 206 182L218 210V242H22Z"/>
<path class="f" stroke="none" d="M94 126H146C148 150 142 196 137 226L136 242H104L103 226C98 196 92 150 94 126Z"/>
</g>
<g class="ch-head">
<path d="M91 145C98 163 142 163 149 145C142 156 98 156 91 145Z" fill="#E6DECF" stroke="none"/>
<g transform="translate(120 85.5) scale(1.45) translate(-120 -105)">
<g transform="translate(120 108) scale(.97) translate(-120 -105)">
<g transform="translate(120 0) scale(1.28 1) translate(-120 0)">
<path d="M90 100L87 71l24 13z" fill="currentColor"/>
<path d="M150 100l3-29-24 13z" fill="currentColor"/>
<path d="M93.500 90l-1.500-8 7.500 5zM146.500 90l1.500-8-7.500 5z" fill="#E3A9A2" stroke="none" opacity=".55"/>
<path d="M87 112c0-22 14-34 33-34s33 12 33 34c0 19-11.500 34.500-33 34.500S87 131 87 112z" fill="currentColor" stroke="none"/>
<path d="M119 93.500H121C121.500 108 122 116 127 121C132 125 141 125 147 121.500C150 119 152 116 153.200 113C153.400 130 143 148.500 120 148.500C97 148.500 86.600 130 86.800 113C88 116 90 119 93 121.500C99 125 108 125 113 121C118 116 118.500 108 119 93.500z" fill="var(--card)" stroke="none"/>
</g>
        <g class="cat-eyes"><ellipse cx="102" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>
<ellipse cx="138" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>
        <ellipse cx="102.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>
<ellipse cx="137.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>
        <path d="M94.600 108.400C94.600 100 109.400 100 109.400 108.400Q102 106.400 94.600 108.400zM130.600 108.400C130.600 100 145.400 100 145.400 108.400Q138 106.400 130.600 108.400z" fill="currentColor" stroke="none"/>
        <circle cx="100.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/>
<circle cx="136.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/></g>
        <path class="cat-shut" d="M96 110.500q6 5 12 0M132 110.500q6 5 12 0" stroke="#E6DECF" stroke-width="1.600"/>
        <path d="M115.500 125h9l-4.500 5z" fill="currentColor" stroke-width="1.400"/>
        <path d="M120 130v3M99.500 133.500q10.500 9 20.500-.500 10.500 9.500 20.500 .500" stroke-width="1.600"/>
      </g>
</g>
</g>
<g class="ch-hand">
</g>
</g>`;
  var TOGGLE_RING = `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><path d="M56.74 15.93A29.5 29.5 0 1 1 48.92 7.84" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M40.43 8.28L48.92 7.84L46.44 -0.29" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  var HEAD_ICON = {
    girl: `<svg viewBox="66 38 112 112" aria-hidden="true">${CHARACTER}</svg>`,
    cat: `<svg viewBox="53.3 21.9 133.4 133.4" aria-hidden="true">${CHARACTER_CAT.replace(/<g class="ch-body">[\s\S]*?<\/g>/, "").replace("translate(120 85.5) scale(1.45)", "translate(120 93.2) scale(1.3)")}</svg>`
  };
  var LUNG = "M108 75 C103 61 96 58 87 65 C64 82 47 109 40 140 C35 160 30 186 34 196 C39 204 55 204 71 198 L94 190 C108 183 114 165 115 146 L115 103 C115 91 111 83 108 75 Z";
  var LUNG_BRANCHES = "M108 103 C94 115 84 137 74 169 M97 118 C85 114 76 114 64 121 M85 138 C71 136 61 142 52 151 M78 157 C88 162 91 174 90 181 M100 114 C91 103 86 91 76 86 M87 102 C77 100 71 104 66 108 M91 128 C103 136 106 150 106 160 M81 146 C70 153 65 166 63 180 M75 113 L71 119 M62 144 L60 152 M88 169 L84 177";

  // app/core/popup.js
  var pop = $("#pop");
  var popScrim = $("#popScrim");
  var popLayer = { push() {
  }, drop(then) {
    if (then) then();
  } };
  var popOnClose = null;
  var popHideTimer = null;
  var CLOSE_ICO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function openPop(title, html, bind, onClose, full = false) {
    clearTimeout(popHideTimer);
    const was = !pop.hidden && pop.classList.contains("open");
    pop.innerHTML = `<div class="pop-grip" aria-hidden="true"></div><div class="pop-head"><h2 id="popTitle">${esc(title)}</h2>
      <button class="icon-btn sm" type="button" data-pop-close aria-label="Закрыть">${CLOSE_ICO}</button></div>${html}`;
    popOnClose = onClose || null;
    pop.classList.toggle("full", !!full);
    pop.classList.remove("picker");
    if (!was) {
      popLayer.push(() => closePop(true));
      pop.hidden = false;
      popScrim.hidden = false;
      root.classList.add("lock");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        pop.classList.add("open");
        popScrim.classList.add("open");
      }));
    }
    $("[data-pop-close]", pop).addEventListener("click", () => closePop());
    if (bind) bind(pop);
    setTimeout(() => {
      const f = $("[data-pop-close]", pop);
      if (f) f.focus({ preventScroll: true });
    }, 60);
  }
  function closePop(fromHistory, then) {
    if (pop.hidden) {
      if (then) then();
      return;
    }
    if (fromHistory !== true) popLayer.drop(then);
    pop.classList.remove("open");
    popScrim.classList.remove("open");
    if (!document.body.classList.contains("menu-open")) root.classList.remove("lock");
    const f = popOnClose;
    popOnClose = null;
    if (f) f();
    popHideTimer = setTimeout(() => {
      pop.hidden = true;
      popScrim.hidden = true;
      pop.innerHTML = "";
    }, 460);
    if (fromHistory === true && then) then();
  }
  popScrim.addEventListener("click", () => closePop());
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pop.hidden && pop.classList.contains("open")) {
      e.stopPropagation();
      closePop();
    }
  }, true);

  // app/practice/done-screen.js
  var FELT = /* @__PURE__ */ new Set(["exhale", "box", "sigh", "ground", "ret"]);
  var FELT_OPTS = [["up", "Легче"], ["same", "Так же"], ["down", "Тяжелее"]];
  var RES_NOTE = {
    up: ["Стало легче", "Запомни, что именно помогло: к этому можно вернуться в другой раз."],
    same: ["Без перемен", "Не каждая практика действует сразу. Можно повторить или выбрать другую — телу иногда нужно больше времени."],
    down: ["Стало заметнее", "Это не провал и не «сделано неправильно». Можно выбрать более мягкую практику или просто побыть с этим минуту."]
  };
  function doneHTML(p2, o = {}) {
    return `
          ${o.cover ? `<div class="cover${p2.ex ? " warm-finish" : " cover-done"}" aria-hidden="true">${o.cover}</div>` : ""}
          <div class="cover-card${p2.nightSteps ? " shuf-end" : ""}">
            ${o.top || ""}
            <h2 class="sh-h" data-focus>${esc(p2.doneTitle || "Готово")}</h2>
            <p class="sh-lead">${esc(o.lead || p2.outro || "Заметь, что изменилось — в теле, в дыхании, в мыслях. Даже небольшая разница считается.")}</p>
            ${o.extra || ""}
            ${FELT.has(p2.id) ? `<div class="felt" data-felt-box>
              <h3 class="mini-h">Как сейчас, по сравнению с началом?</h3>
              <div class="opts" role="group" aria-label="Как сейчас, по сравнению с началом">${FELT_OPTS.map(([k, t]) => `<button class="opt" type="button" data-felt="${k}" aria-pressed="false">${t}</button>`).join("")}</div>
              <p class="felt-note" data-felt-note aria-live="polite"></p>
            </div>` : ""}
            ${o.rating || ""}
            <div class="sh-actions">
              ${o.back || ""}
              ${o.extend ? '<button class="btn btn-primary btn-wide" type="button" data-extend>Ещё две минуты</button>' : ""}
              ${o.home ? '<button class="btn btn-primary btn-wide" type="button" data-home>На главную</button>' : ""}
              <div class="done-pair">
                <button class="btn btn-ghost" type="button" data-again>Повторить</button>
                <button class="btn btn-ghost" type="button" data-fav>${o.fav ? "Уже в избранном" : "В избранное"}</button>
              </div>
            </div>
          </div>`;
  }
  function bindFelt(s) {
    $$("[data-felt]", s).forEach((b) => b.addEventListener("click", () => {
      $$("[data-felt]", s).forEach((x) => {
        x.classList.toggle("sel", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      $("[data-felt-note]", s).textContent = RES_NOTE[b.dataset.felt][1];
    }));
  }
  var doneCover = (title, glyph2) => `<span class="cover-name">${esc(title)}</span><span class="cover-kind">готово</span>${glyph2}`;

  // app/core/loop.js
  var DEBUG = /[?&]debug\b/.test(location.search);
  var lastErr = 0;
  function reportError(e) {
    if (!DEBUG || Date.now() - lastErr < 3e3) return;
    lastErr = Date.now();
    toast("Ошибка: " + (e && e.message ? e.message : e));
  }
  addEventListener("error", (e) => reportError(e.error || e.message));
  addEventListener("unhandledrejection", (e) => reportError(e.reason));
  function loop(fn) {
    let stopped = false, last = performance.now();
    const f = (now) => {
      if (stopped) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1e3));
      last = Math.max(last, now);
      try {
        fn(dt, now / 1e3);
      } catch (e) {
        console.error(e);
        reportError(e);
      }
      if (!stopped) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    return () => {
      stopped = true;
    };
  }
  function phaseAt(seq, total, tau) {
    tau = (tau % total + total) % total;
    let acc = 0;
    for (let i = 0; i < seq.length; i++) {
      const [ph, d, target] = seq[i];
      if (tau < acc + d || i === seq.length - 1) {
        const startLevel = seq[(i - 1 + seq.length) % seq.length][2];
        const k = d <= 0 ? 1 : clamp01((tau - acc) / d);
        return { idx: i, ph, level: startLevel + (target - startLevel) * ease(k), remain: Math.max(0, d - (tau - acc)) };
      }
      acc += d;
    }
    return { idx: 0, ph: seq[0][0], level: 0, remain: seq[0][1] };
  }

  // app/breath/settings.js
  var SND_ICON = {
    birds: ["Птицы", '<path d="M2 15c2.8-6 7-6 10-2 3-4 7.2-4 10 2"/>'],
    relax: ["Релакс", '<path d="M2 9c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 15c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>'],
    rain: ["Дождь", '<path d="M8 4c-2 4-3.4 6-3.4 7.6a3.4 3.4 0 0 0 6.8 0C11.4 10 10 8 8 4zM16.5 10.5c-1.8 3.4-3 5.2-3 6.6a3 3 0 0 0 6 0c0-1.4-1.2-3.2-3-6.6z"/>'],
    forest: ["Лес", '<path d="M8 3l-5 9h3l-3 6h10l-3-6h3zM8 18v3M18 8l-3 6h2l-2 4h6l-2-4h2zM18 18v3"/>'],
    breath: ["Дыхание", '<path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3M3 19h6"/>']
  };
  function openBreathSettings(rhythm) {
    const VIZ = {
      circle: ["Круг", '<circle cx="12" cy="12" r="9" stroke-dasharray="1.6 2.6"/><circle cx="12" cy="12" r="5" fill="currentColor"/>'],
      dandelion: ["Одуванчик", '<path d="M11.7 9.4Q11.9 7.2 11.3 5.1"/><circle cx="11.1" cy="3.8" r="1.00" fill="currentColor" stroke="none"/><path d="M13.2 9.7Q13.6 8.4 14.4 7.4"/><circle cx="15.0" cy="6.4" r="0.85" fill="currentColor" stroke="none"/><path d="M14.3 10.7Q16.4 10.2 17.9 8.7"/><circle cx="19.1" cy="8.1" r="1.00" fill="currentColor" stroke="none"/><path d="M14.6 12.2Q15.8 11.9 17.0 12.4"/><circle cx="18.1" cy="12.5" r="0.85" fill="currentColor" stroke="none"/><path d="M14.0 13.6Q15.4 15.3 17.4 16.3"/><circle cx="18.4" cy="17.2" r="1.00" fill="currentColor" stroke="none"/><path d="M12.8 14.5Q13.6 15.6 13.7 16.9"/><circle cx="14.1" cy="18.0" r="0.85" fill="currentColor" stroke="none"/><path d="M11.4 14.5Q10.5 16.5 10.5 18.6"/><circle cx="10.2" cy="19.9" r="1.00" fill="currentColor" stroke="none"/><path d="M10.1 13.8Q9.5 14.9 8.3 15.4"/><circle cx="7.5" cy="16.2" r="0.85" fill="currentColor" stroke="none"/><path d="M9.4 12.5Q7.3 12.4 5.2 13.2"/><circle cx="3.9" cy="13.4" r="1.00" fill="currentColor" stroke="none"/><path d="M9.6 11.0Q8.3 10.8 7.2 10.0"/><circle cx="6.2" cy="9.5" r="0.85" fill="currentColor" stroke="none"/><path d="M10.5 9.8Q9.8 7.8 8.2 6.4"/><circle cx="7.5" cy="5.3" r="1.00" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/>'],
      spiral: ["Спираль", '<path d="M12.1 11.8 L12.2 11.7 L12.4 11.7 L12.5 11.7 L12.7 11.8 L12.9 11.9 L13.0 12.1 L13.1 12.4 L13.1 12.7 L13.0 13.0 L12.8 13.3 L12.5 13.6 L12.2 13.8 L11.8 13.9 L11.4 13.9 L10.9 13.9 L10.4 13.7 L10.0 13.4 L9.6 12.9 L9.4 12.4 L9.2 11.8 L9.2 11.2 L9.3 10.5 L9.6 9.9 L10.0 9.3 L10.6 8.9 L11.3 8.5 L12.1 8.3 L12.9 8.3 L13.7 8.5 L14.6 8.8 L15.3 9.4 L15.9 10.1 L16.3 11.0 L16.6 11.9 L16.6 12.9 L16.4 14.0 L16.0 15.0 L15.3 15.9 L14.5 16.6 L13.5 17.2 L12.3 17.5 L11.1 17.5 L9.9 17.3 L8.7 16.9 L7.6 16.1 L6.7 15.1 L6.1 14.0 L5.6 12.6 L5.5 11.2 L5.7 9.8 L6.3 8.4 L7.1 7.2 L8.2 6.1 L9.5 5.3 L11.0 4.8 L12.6 4.6 L14.2 4.8 L15.8 5.3 L17.2 6.2 L18.5 7.4 L19.4 8.9 L20.0 10.5 L20.3 12.3 L20.2 14.2 L19.6 15.9 L18.7 17.6 L17.4 19.0 L15.8 20.1 L14.0 20.9 L12.0 21.2"/>'],
      bubble: ["Пузырь", '<circle cx="12" cy="12" r="9"/><path d="M7.5 11a4.7 4.7 0 0 1 3.3-3.8"/>'],
      rings: ["Кольца", '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'],
      water: ["Вода", '<circle cx="12" cy="12" r="9"/><path d="M5 13.2c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 5 0"/>'],
      rosette: ["Розетка", '<circle cx="16.5" cy="12" r="4.5"/><circle cx="14.250" cy="15.9" r="4.5"/><circle cx="9.750" cy="15.9" r="4.5"/><circle cx="7.5" cy="12" r="4.5"/><circle cx="9.750" cy="8.1" r="4.5"/><circle cx="14.250" cy="8.1" r="4.5"/>'],
      particles: ["Частицы", '<circle cx="13.8" cy="12.0" r="0.7" fill="currentColor" stroke="none"/><circle cx="9.8" cy="14.1" r="0.9" fill="currentColor" stroke="none"/><circle cx="12.3" cy="8.1" r="1.0" fill="currentColor" stroke="none"/><circle cx="14.8" cy="15.7" r="1.0" fill="currentColor" stroke="none"/><circle cx="6.8" cy="11.1" r="1.1" fill="currentColor" stroke="none"/><circle cx="16.9" cy="8.9" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.4" cy="18.1" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.9" cy="6.0" r="1.2" fill="currentColor" stroke="none"/><circle cx="18.8" cy="14.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.9" cy="14.9" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.4" cy="4.7" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.5" cy="20.0" r="1.4" fill="currentColor" stroke="none"/><circle cx="4.4" cy="7.6" r="1.4" fill="currentColor" stroke="none"/><circle cx="20.9" cy="10.0" r="1.5" fill="currentColor" stroke="none"/>'],
      wave: ["Волна", '<path d="M2 17c3 0 4-10 7-10s4 10 7 10 3-5 6-5"/>'],
      lungs: ["Лёгкие", '<path d="M11 6C8 5 4 9 4 15c0 4 2 5 4 5 2-1 3-2 3-5zM13 6c3-1 7 3 7 9 0 4-2 5-4 5-2-1-3-2-3-5z"/><path d="M12 2v7"/>']
    };
    openPop(
      "Настройки дыхания",
      `
      ${rhythm.set ? `<div class="pop-block"><span class="pop-label">Что нужно сейчас</span><div class="rhythms">${BREATH_GOALS.map(([k, n]) => `<button class="rhythm" type="button" data-r="${k}" aria-pressed="${k === rhythm.key}"><b>${esc(n)}</b><span>${BREATH[k].count.replaceAll("-", "–")}<em class="rh-time"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${fmtTime(breathSeconds(k))}</em></span></button>`).join("")}</div>
        <p class="pop-note">Дыши мягко, без усилия. От задержек и глубокого вдоха может закружиться голова. При болезнях сердца или лёгких, во время беременности лучше «Успокоиться».</p></div>` : ""}
      <div class="pop-block"><span class="pop-label">Как показывать</span><div class="vizes snds vz">${Object.entries(VIZ).map(([k, [n, ic]]) => `<button class="viz" type="button" data-z="${k}" aria-pressed="${k === Settings.viz}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</button>`).join("")}</div></div>
      <div class="pop-block"><span class="pop-label">Звук</span><div class="vizes snds">${Object.entries(SND_ICON).map(([k, [n, ic]]) => `<button class="viz" type="button" data-s="${k}" aria-pressed="${k === Settings.snd}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${n}</button>`).join("")}</div>
        <p class="pop-note">Звук включается кнопкой с динамиком под визуализацией.</p></div>
      ${canVibrate ? `<div class="pop-block"><label class="switch"><input type="checkbox" data-vib ${Settings.vib ? "checked" : ""}><span class="track" aria-hidden="true"></span>
        <span>Вибрация при смене фаз<small>Можно закрыть глаза</small></span></label></div>` : ""}`,
      (p2) => {
        $$("[data-r]", p2).forEach((b) => b.addEventListener("click", () => {
          $$("[data-r]", p2).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          rhythm.set(b.dataset.r);
          rhythm.key = b.dataset.r;
        }));
        $$("[data-z]", p2).forEach((b) => b.addEventListener("click", () => {
          $$("[data-z]", p2).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          Settings.set("viz", b.dataset.z);
        }));
        $$("[data-s]", p2).forEach((b) => b.addEventListener("click", () => {
          $$("[data-s]", p2).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          Settings.set("snd", b.dataset.s);
        }));
        const v = $("[data-vib]", p2);
        if (v) v.addEventListener("change", () => {
          Settings.set("vib", v.checked);
          if (v.checked) vib(40);
        });
      },
      null,
      true
    );
  }

  // app/breath/player.js
  var playerSeq = 0;
  function breathCycles(key) {
    const b = BREATH[key], total = b.seq.reduce((sum, x) => sum + x[1], 0);
    return b.cycles || Math.max(1, Math.round(b.min * 60 / total));
  }
  var breathSeconds = (key) => breathCycles(key) * BREATH[key].seq.reduce((sum, x) => sum + x[1], 0);
  function BreathPlayer(host, { pattern = "long", hero = false, duration = 0, onDone = null } = {}) {
    const id = ++playerSeq;
    host.innerHTML = `
      <div class="bp">
        <div class="bp-stage">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <defs><clipPath id="bpc${id}"><circle cx="120" cy="120" r="111"/></clipPath></defs>
            <g data-v="circle">
              <circle class="bp-disc" cx="120" cy="120" r="70"/>
              <circle class="bp-guide" cx="120" cy="120" r="112"/>
              <g clip-path="url(#bpc${id})" data-char-host></g>
            </g>
            <g data-v="wave" hidden>
              <path class="bp-wave-base" d="M14 196H226"/>
              <path class="bp-wave-path" d=""/>
              <circle class="bp-wave-dot" r="9" cx="14" cy="196"/>
            </g>
            <g data-v="dandelion" hidden></g>
            <g data-v="spiral" hidden></g>
            <g data-v="rings" hidden></g>
            <g data-v="water" hidden></g>
            <g data-v="rosette" hidden></g>
            <g data-v="lungs" hidden>
              <g class="bp-lungs">
                ${[0, 1].map((side) => `<g${side ? ' transform="translate(240 0) scale(-1 1)"' : ""}>
                  <g class="bp-lung">
                    <defs><clipPath id="bpf${id}-${side}"><rect class="bp-lung-fill-level" x="20" y="58" width="200" height="0"/></clipPath></defs>
                    <path class="bp-lung-bg" d="${LUNG}"/>
                    <path class="bp-lung-branches" d="${LUNG_BRANCHES}"/>
                    <g clip-path="url(#bpf${id}-${side})">
                      <path class="bp-lung-fill" d="${LUNG}"/>
                      <path class="bp-lung-in" d="${LUNG_BRANCHES}"/>
                    </g>
                    <path class="bp-lung-line" d="${LUNG}"/>
                  </g>
                </g>`).join("")}
              </g>
              <path class="bp-airway" d="M115 28 L125 28 L125 82 C125 89 131 94 138 99 L133 109 C126 105 123 102 120 98 C117 102 114 105 107 109 L102 99 C109 94 115 89 115 82 Z"/>
            </g>
          </svg>
          <div class="bp-bubble" data-v="bubble" hidden></div>
          <canvas class="bp-canvas" data-v="particles" hidden></canvas>
          <button class="ch-switch" type="button" data-char aria-label="Показать кота">${TOGGLE_RING}<span class="ch-ico"></span></button>
        </div>
        <div class="bp-text"><span class="bp-phase" aria-live="polite"></span><span class="bp-count" aria-hidden="true"></span><span class="bp-hint"></span></div>
        <div class="bp-controls">
          <span class="bp-cnt" data-cycles aria-hidden="true"></span>
          <button class="icon-btn tog" type="button" data-snd aria-pressed="false" aria-label="Включить звук">${ICON.sound}</button>
          <button class="icon-btn big" type="button" data-play aria-label="Пауза">${ICON.pause}</button>
          <button class="icon-btn" type="button" data-set aria-haspopup="dialog" aria-label="Настройки дыхания">${ICON.sliders}</button>
          <span class="bp-cnt r" data-time aria-hidden="true"></span>
        </div>
        <div class="bp-phases" aria-hidden="true"></div>
        ${onDone ? '<button class="link-btn" type="button" data-finish>Завершить</button>' : ""}
      </div>`;
    const el = $(".bp", host);
    const disc = $(".bp-disc", el), wavePath = $(".bp-wave-path", el), waveDot = $(".bp-wave-dot", el);
    const lungFills = $$(".bp-lung-fill-level", el), lungs = $$(".bp-lung", el);
    let view2 = null, viewKind = "", lastDraw = -1, idle = false;
    const chHost = $("[data-char-host]", el), chSwitch = $("[data-char]", el), chIco = $(".ch-ico", el);
    let chBody = null, chHand = null, chHead = null, chKind = "", eyeTimer = null;
    function applyChar() {
      const kind = Settings.char;
      if (chKind !== kind) {
        clearTimeout(eyeTimer);
        chKind = kind;
        chHost.innerHTML = kind === "cat" ? CHARACTER_CAT : CHARACTER;
        chBody = $(".ch-body", chHost);
        chHand = $(".ch-hand", chHost);
        chHead = $(".ch-head", chHost);
        if (kind === "cat") {
          const cat = $(".bp-cat", chHost);
          eyeTimer = setTimeout(() => cat.classList.add("sleepy"), 1300);
        }
        chIco.innerHTML = HEAD_ICON[kind === "cat" ? "girl" : "cat"];
        chIco.dataset.k = kind === "cat" ? "girl" : "cat";
        chSwitch.setAttribute("aria-label", kind === "cat" ? "Показать человека" : "Показать кота");
        render(st.level, 0);
      }
      chSwitch.hidden = Settings.viz !== "circle";
    }
    chSwitch.addEventListener("click", () => Settings.set("char", Settings.char === "cat" ? "girl" : "cat"));
    const phaseEl = $(".bp-phase", el), countEl = $(".bp-count", el), hintEl = $(".bp-hint", el);
    const playBtn = $("[data-play]", el), sndBtn = $("[data-snd]", el), cyclesEl = $("[data-cycles]", el), timeEl = $("[data-time]", el), phasesEl = $(".bp-phases", el);
    const st = { key: pattern, seq: null, total: 0, t: 0, lead: 2.4, lastIdx: -1, level: 0, running: true, visible: true, elapsed: 0, spin: 0, cycles: 1, limit: 0, done: false, sound: Snd.on, armed: !hero, amb: null };
    let shownCycles = "", shownTime = "", shownFill = [];
    const W = { x0: 14, x1: 226, top: 50, bot: 196 };
    function setPattern(key) {
      st.key = key;
      st.seq = BREATH[key].seq;
      st.total = st.seq.reduce((s, x) => s + x[1], 0);
      st.t = 0;
      st.lead = 2.4;
      st.lastIdx = -1;
      st.elapsed = 0;
      st.cycles = duration ? Math.max(1, Math.round(duration / st.total)) : breathCycles(key);
      st.limit = st.cycles * st.total;
      phasesEl.innerHTML = st.seq.map((x) => `<span style="flex:${x[1]}"><b></b></span>`).join("");
      shownFill = [];
      shownCycles = "";
      shownTime = "";
      let d = "";
      for (let i = 0; i <= 96; i++) {
        const tau = st.total * i / 96, { level } = phaseAt(st.seq, st.total, tau);
        d += (i ? "L" : "M") + (W.x0 + (W.x1 - W.x0) * i / 96).toFixed(1) + " " + (W.bot - (W.bot - W.top) * level).toFixed(1);
      }
      wavePath.setAttribute("d", d);
      setLabel(phaseEl, BREATH[key].start);
      setLabel(hintEl, "");
      countEl.textContent = "";
      paintMeta();
      render(st.level, 0);
      if (st.done) {
        st.done = false;
        if (!st.running) setRunning(true);
      }
    }
    function paintMeta() {
      const cycles = Math.min(st.cycles, Math.floor(st.elapsed / st.total) + 1) + "/" + st.cycles;
      if (cycles !== shownCycles) {
        shownCycles = cycles;
        cyclesEl.textContent = cycles;
      }
      const time = fmtTime(st.limit - st.elapsed);
      if (time !== shownTime) {
        shownTime = time;
        timeEl.textContent = time;
      }
      const within = st.done ? st.total : st.t % st.total;
      let start2 = 0;
      phasesEl.childNodes.forEach((seg, i) => {
        const d = st.seq[i][1], fill = clamp01((within - start2) / d).toFixed(3);
        start2 += d;
        if (shownFill[i] !== fill) {
          shownFill[i] = fill;
          seg.firstChild.style.transform = `scaleX(${fill})`;
        }
      });
    }
    function mountView() {
      if (viewKind === Settings.viz) return;
      if (view2 && view2.destroy) view2.destroy();
      const old = viewKind && BREATH_VIEWS[viewKind] && $(`[data-v="${viewKind}"]`, el);
      if (old) old.replaceChildren();
      viewKind = Settings.viz;
      lastDraw = -1;
      const host2 = $(`[data-v="${viewKind}"]`, el);
      view2 = BREATH_VIEWS[viewKind] && host2 ? BREATH_VIEWS[viewKind](host2, id) : null;
    }
    function sync() {
      applyChar();
      $$("[data-v]", el).forEach((g) => g.toggleAttribute("hidden", g.getAttribute("data-v") !== Settings.viz));
      mountView();
      if (st.amb) {
        st.amb.stop();
        st.amb = null;
      }
      if (st.sound && st.running && st.armed) {
        if (AudioKit.ensure()) st.amb = (AudioKit[Settings.snd] || AudioKit.birds)();
      }
      sndBtn.setAttribute("aria-pressed", String(st.sound));
      sndBtn.setAttribute("aria-label", st.sound ? "Выключить звук" : "Включить звук");
    }
    function setRunning(run2) {
      st.running = run2;
      playBtn.innerHTML = run2 ? ICON.pause : ICON.play;
      playBtn.setAttribute("aria-label", run2 ? "Пауза" : "Продолжить");
      if (run2 && st.done) {
        st.done = false;
        st.t = 0;
        st.elapsed = 0;
        st.lead = 2.4;
        shownFill = [];
      }
      if (!run2) {
        setLabel(phaseEl, "Пауза");
        setLabel(hintEl, "нажми, когда захочется продолжить");
        countEl.textContent = "";
      } else {
        st.lastIdx = -1;
      }
      sync();
    }
    function setSound(on) {
      st.sound = on;
      st.armed = true;
      Snd.set(on);
      if (on && !AudioKit.ensure()) {
        st.sound = false;
        toast("Звук недоступен в этом браузере.");
      }
      sync();
    }
    playBtn.addEventListener("click", () => setRunning(!st.running));
    sndBtn.addEventListener("click", () => setSound(!st.sound));
    $("[data-set]", el).addEventListener("click", () => openBreathSettings({ key: st.key, set: hero ? (k) => {
      setPattern(k);
    } : null }));
    const fin = $("[data-finish]", el);
    if (fin) fin.addEventListener("click", () => onDone && onDone());
    function render(level, now) {
      if (view2) {
        if (view2.fps && lastDraw >= 0 && now - lastDraw < 1 / view2.fps - 4e-3) return;
        lastDraw = now;
        view2.draw(level, now, st.spin);
        return;
      }
      if (Settings.viz === "circle") {
        disc.setAttribute("r", (66 + level * 45).toFixed(1));
        if (chBody) {
          if (chKind === "cat") {
            chBody.setAttribute("transform", `translate(120 242) scale(${(1 + 0.1 * level).toFixed(4)} ${(1 + 0.13 * level).toFixed(4)}) translate(-120 -242)`);
            chHead.setAttribute("transform", "translate(0 2)");
          } else {
            chBody.setAttribute("transform", `translate(0 ${(-4 * level).toFixed(2)})`);
            chHand.setAttribute("transform", `translate(${(1.5 * level).toFixed(2)} ${(-9 * level).toFixed(2)})`);
            chHead.setAttribute("transform", `translate(0 ${(4 - 3 * level).toFixed(2)})`);
          }
        }
      } else if (Settings.viz === "wave") {
        const cyc = st.total ? st.t % st.total / st.total : 0;
        waveDot.setAttribute("cx", (W.x0 + (W.x1 - W.x0) * cyc).toFixed(1));
        waveDot.setAttribute("cy", (W.bot - (W.bot - W.top) * level).toFixed(1));
      } else if (Settings.viz === "lungs") {
        lungFills.forEach((fill) => fill.setAttribute("height", (146 * level).toFixed(2)));
        const sx = 1 + level * 0.22, sy = 1 + level * 0.1;
        lungs.forEach((lung) => lung.setAttribute("transform", `translate(112 105) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-112 -105)`));
      }
    }
    setPattern(pattern);
    sync();
    render(0.3, 0);
    const player = { el, hero, sync, setRunning, setPattern, get running() {
      return st.running;
    }, stop: null };
    Players.add(player);
    const stop = loop((dt, now) => {
      const paused = !st.running || !st.visible;
      if (!paused) {
        if (st.lead > 0) {
          st.lead -= dt;
          st.level += (0 - st.level) * Math.min(1, dt * 1.6);
          if (st.lead <= 0) st.lastIdx = -1;
        } else {
          st.t += dt;
          st.elapsed += dt;
          st.spin += dt;
          const { idx, ph, level, remain } = phaseAt(st.seq, st.total, st.t);
          st.level = level;
          if (idx !== st.lastIdx) {
            st.lastIdx = idx;
            setLabel(phaseEl, PHASE_LABEL[ph]);
            setLabel(hintEl, BREATH[st.key].hint[ph] || "");
            vib(ph === "out" ? 22 : 38);
            if (st.sound && !hero) AudioKit.tone({ in: 392, in2: 440, hold: 330, out: 293.66, rest: 330 }[ph] || 330);
          }
          const c = String(Math.max(1, Math.ceil(remain)));
          if (countEl.textContent !== c) countEl.textContent = c;
        }
        if (st.elapsed >= st.limit) {
          if (onDone) {
            onDone();
            return;
          }
          if (!st.done) {
            st.done = true;
            setRunning(false);
          }
        }
      } else if (!st.running) {
        st.level += (0.3 - st.level) * Math.min(1, dt * 1.2);
      }
      if (st.amb) st.amb.setBreath(st.level);
      const away = !st.visible, still = away || !st.running;
      if (idle !== still) {
        idle = still;
        el.classList.toggle("idle", idle);
      }
      if (!away) {
        paintMeta();
        render(st.level, now);
      }
    });
    let io = null;
    if (hero && "IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => {
        st.visible = e.isIntersecting;
      }), { threshold: 0.15 });
      io.observe(el);
    }
    player.stop = () => {
      if (view2 && view2.destroy) view2.destroy();
      clearTimeout(eyeTimer);
      stop();
      if (io) io.disconnect();
      if (st.amb) {
        st.amb.stop();
        st.amb = null;
      }
      Players.delete(player);
    };
    player.globalSound = (on) => {
      st.sound = on;
      st.armed = true;
      sync();
    };
    player.pauseSound = () => {
      if (st.sound) {
        st.sound = false;
        sync();
      }
    };
    return player;
  }

  // app/runners/breath.js
  function breath(p2, host, done2, resume, stage2) {
    const s = stage2.screen(host, "<div data-player></div>");
    const player = BreathPlayer($("[data-player]", s), { pattern: p2.pattern, duration: p2.seconds || 0, onDone: done2 });
    return () => player.stop();
  }

  // pages/back.js
  var layers = [];
  var after = [];
  var skip = 0;
  function pushBack(name2, close) {
    layers.push({ name: name2, close });
    try {
      history.pushState({ vdohPage: name2, vdohDepth: (+history.state?.vdohDepth || 1) + 1 }, "", location.href);
    } catch (e) {
    }
  }
  function collapseHistory() {
    const state = history.state, depth = +state?.vdohDepth || 0;
    if (depth > 1) {
      history.go(1 - depth);
      return true;
    }
    if (state?.vdohEntry || state?.vdohPage) history.replaceState(null, "", location.href);
    return false;
  }
  function dropBack(name2, then) {
    const i = layers.map((l) => l.name).lastIndexOf(name2);
    if (i < 0) {
      if (then) then();
      return;
    }
    layers.splice(i, 1);
    skip++;
    if (then) after.push(then);
    history.back();
  }
  addEventListener("popstate", () => {
    if (skip) {
      skip--;
      if (!skip) after.splice(0).forEach((f) => f());
      return;
    }
    const top = layers.pop();
    if (top) top.close();
  });

  // pages/practice-lists.js
  var KEYS = { fav: "vdoh-fav", hidden: "vdoh-hidden" };
  var read = (key) => {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(value)) throw new Error("invalid list");
    return value.filter((x) => typeof x === "string");
  };
  function practiceLists(id, onChange, onError) {
    const state = { fav: false, hidden: false, ok: false };
    const sync = () => {
      try {
        state.fav = read(KEYS.fav).includes(id);
        state.hidden = read(KEYS.hidden).includes(id);
        state.ok = true;
      } catch (err) {
        state.ok = false;
      }
      onChange(state);
    };
    const set = (name2, add, done2) => {
      const key = KEYS[name2];
      const commit = () => {
        try {
          const values = read(key), raw = JSON.stringify(add ? [...values.filter((x) => x !== id), id] : values.filter((x) => x !== id));
          localStorage.setItem(key, raw);
          if (localStorage.getItem(key) !== raw) throw Error();
          sync();
          if (done2) done2();
        } catch (err) {
          sync();
          onError();
        }
      };
      if (navigator.locks?.request) return navigator.locks.request(`vdoh-list:${key}`, commit).catch(onError);
      commit();
    };
    addEventListener("storage", sync);
    return { state, sync, set, toggle: (name2, done2) => set(name2, !state[name2], done2) };
  }

  // pages/breath-page.js
  collapseHistory();
  var card = $("[data-practice]");
  var main = card.closest("main");
  var p = { id: card.dataset.practice, title: card.dataset.title, type: "breath", ...JSON.parse(card.dataset.run) };
  var start = $("[data-launch]", card);
  var fav = $("[data-static-fav]", card);
  var hide = $("[data-static-hide]", card);
  var share = $("[data-static-share]", card);
  var status = $("[data-static-status]", card);
  var glyph = $(".cover-hero .glyph", main).outerHTML;
  var intro = [...main.children];
  var stage = document.createElement("div");
  stage.className = "practice-stage";
  stage.hidden = true;
  stage.setAttribute("tabindex", "-1");
  stage.innerHTML = '<div class="practice-name"><span></span></div><div class="practice-body"></div>';
  var name = stage.firstChild;
  var body = stage.lastChild;
  name.firstChild.textContent = p.title;
  main.appendChild(stage);
  var view = "intro";
  var stopRun = null;
  var setRun = (fn) => {
    if (stopRun) {
      const f = stopRun;
      stopRun = null;
      f();
    }
    stopRun = fn || null;
  };
  var HIDDEN_HTML = 'Больше ты не увидишь эту практику в подборках. Вернуть её можно в разделе <a href="/moe/data/">Моё → Управление данными</a>, в списке «Скрытые практики».';
  var message = (text, html) => {
    if (view !== "intro") {
      toast(text);
      return;
    }
    status.hidden = false;
    if (html) status.innerHTML = html;
    else status.textContent = text;
  };
  var SAVE_ERROR = "Не удалось сохранить изменение. Попробуй ещё раз.";
  var lists = practiceLists(p.id, (state) => {
    fav.setAttribute("aria-pressed", String(state.fav));
    fav.setAttribute("aria-label", state.fav ? "Убрать из избранного" : "Добавить в избранное");
    hide.textContent = state.hidden ? "Предлагать снова" : "Не предлагать эту практику";
    fav.disabled = hide.disabled = !state.ok;
    const again = $("[data-fav]", body);
    if (again) {
      again.textContent = state.fav ? "Уже в избранном" : "В избранное";
      again.disabled = state.fav;
    }
  }, () => message(SAVE_ERROR));
  fav.addEventListener("click", () => lists.toggle("fav"));
  hide.addEventListener("click", () => lists.toggle("hidden", () => lists.state.hidden ? message("", HIDDEN_HTML) : message("Снова будем предлагать эту практику.")));
  share.disabled = false;
  share.addEventListener("click", async () => {
    const url = $('link[rel="canonical"]').href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Вдох", text: `${p.title} — практика на «Вдохе».`, url });
      } catch (err) {
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      message("Ссылка скопирована. Её можно вставить в любой мессенджер.");
    } catch (err) {
      message("Скопируй ссылку из адресной строки: " + url);
    }
  });
  lists.sync();
  function show(next) {
    view = next;
    intro.forEach((el) => {
      el.hidden = next !== "intro";
    });
    stage.hidden = next === "intro";
    name.hidden = next !== "run";
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function screen(host, html) {
    host.innerHTML = "";
    const s = document.createElement("div");
    s.className = "screen";
    s.innerHTML = html;
    host.appendChild(s);
    const row = document.createElement("div");
    row.className = "practice-back-row";
    row.innerHTML = `<button class="link-btn" type="button" data-practice-back>${ICON.prev}Назад</button>`;
    row.firstChild.addEventListener("click", () => dropBack("practice", toIntro));
    s.appendChild(row);
    const h = s.querySelector("[data-focus]");
    if (h) h.setAttribute("tabindex", "-1");
    (h || stage).focus({ preventScroll: true });
    return s;
  }
  function toIntro() {
    setRun(null);
    Wake.off();
    body.innerHTML = "";
    show("intro");
    start.focus({ preventScroll: true });
  }
  function run(seconds) {
    if (view === "intro") pushBack("practice", toIntro);
    show("run");
    setRun(breath(seconds ? { ...p, seconds } : p, body, done, false, { screen }));
    Wake.on();
  }
  function done() {
    setRun(null);
    Wake.off();
    show("done");
    if (Snd.on) [392, 523.25, 659.25].forEach((f, k) => AudioKit.chime(f, { delay: k * 0.22, gain: 0.09 }));
    const s = screen(body, doneHTML(p, { cover: doneCover(p.title, glyph), extend: !p.noMore, fav: lists.state.fav }));
    bindFelt(s);
    const more = $("[data-extend]", s);
    if (more) more.addEventListener("click", () => run(120));
    $("[data-again]", s).addEventListener("click", () => run());
    const again = $("[data-fav]", s);
    again.disabled = lists.state.fav;
    again.addEventListener("click", () => lists.set("fav", true));
  }
  popLayer.push = (close) => pushBack("pop", close);
  popLayer.drop = (then) => dropBack("pop", then);
  start.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (Snd.on) AudioKit.ensure();
    run();
  });
})();
