import { clamp01 } from '../core/format.js';

export const PLANT = (() => {
  const r2 = x => +x.toFixed(2);
  const POT = '<path class="pot" d="M34 132h52l-6 32H40z"/><path class="pot" d="M30 126h60v8H30z"/>';
  const bloomAt = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-60 -26)"><circle cx="60" cy="26" r="7"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="60" cy="14" rx="5" ry="9" transform="rotate(${a} 60 26)"/>`).join('')}<circle class="core" cx="60" cy="26" r="5"/></g>`;
  const wrap = inner => `<svg class="plant" viewBox="0 0 120 170" aria-hidden="true">${POT}${inner}</svg>`;
  const flower = (g, fin) => {
    const s = a => clamp01((g - a) * 6);
    return wrap(`${g > .004 ? `<path class="stem" d="M60 126C60 100 56 80 60 30" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:${r2(1 - g)}"/>` : ''}
        <path class="lf" style="transform:scale(${r2(s(.15))})" d="M59 110c-14 0-22-8-24-16 14-2 22 6 24 16z"/>
        <path class="lf" style="transform:scale(${r2(s(.35))})" d="M60 92c12-2 22-10 22-20-12 0-20 8-22 20z"/>
        <path class="lf" style="transform:scale(${r2(s(.55))})" d="M59 70c-12 0-20-8-20-18 12 0 18 8 20 18z"/>
        <path class="lf" style="transform:scale(${r2(s(.75))})" d="M60 54c10-2 16-8 18-16-10 0-16 6-18 16z"/>
        <g class="bloom" style="transform:scale(${fin ? 1 : 0})"><circle cx="60" cy="26" r="7"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="60" cy="14" rx="5" ry="9" transform="rotate(${a} 60 26)"/>`).join('')}<circle class="core" cx="60" cy="26" r="5"/></g>`);
  };
  const cactus = (g, fin) => {
    const h = 80 * clamp01(g / .6), r = Math.min(11, h), top = 126 - h;
    const body = `<path class="gr" d="M49 126V${r2(top + r)}A11 ${r2(r)} 0 0 1 71 ${r2(top + r)}V126z"/>`;
    let ribs = '';
    if (h > 28) {
      ribs += `<path class="rib" d="M55.5 122V${r2(top + r + 3)}M64.5 122V${r2(top + r + 3)}"/>`;
      for (let y = 112, k = 0; y > top + r + 8; y -= 15, k++) ribs += `<path class="spn" d="M${k % 2 ? 51.5 : 69.5} ${y}l${k % 2 ? 2.5 : -2.5} 2.4M${k % 2 ? 58.5 : 61.5} ${y - 7}l${k % 2 ? 2.2 : -2.2} 2.4"/>`;
    }
    const armL = s => s <= 0 ? '' : `<g transform="translate(49 105) scale(${r2(s)}) translate(-49 -105)"><path class="gr0" d="M53 100H38V84A5 5 0 0 0 28 84V105A5 5 0 0 0 33 110H53z"/><path class="ol" d="M49 100H38V84A5 5 0 0 0 28 84V105A5 5 0 0 0 33 110H49"/></g>`;
    const armR = s => s <= 0 ? '' : `<g transform="translate(71 87) scale(${r2(s)}) translate(-71 -87)"><path class="gr0" d="M67 82H82V67A5 5 0 0 1 92 67V87A5 5 0 0 1 87 92H67z"/><path class="ol" d="M71 82H82V67A5 5 0 0 1 92 67V87A5 5 0 0 1 87 92H71"/></g>`;
    const bl = fin ? `<g class="bloom">${bloomAt(60, top - 4, .62)}${bloomAt(33, 78, .34)}${bloomAt(87, 61, .34)}</g>` : '';
    return wrap(`${g > 0 ? body : ''}${armL(g < .52 ? 0 : .3 + .7 * clamp01((g - .52) / .2))}${armR(g < .66 ? 0 : .3 + .7 * clamp01((g - .66) / .2))}${ribs}${bl}`);
  };
  const cloud = (cx, cy, rx, ry, k, off) => {
    const pts = [];
    for (let i = 0; i < k; i++) { const a = off + i / k * Math.PI * 2; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
    for (let i = 1; i <= k; i++) {
      const q = pts[i % k], o = pts[i - 1], c = Math.hypot(q[0] - o[0], q[1] - o[1]);
      d += `A${r2(c * .62)} ${r2(c * .62)} 0 0 1 ${r2(q[0])} ${r2(q[1])}`;
    }
    return d + 'z';
  };
  const CROWNS = [{ c: [38, 60, 18, 14, 7, .3], a: .42, o: [42, 80] }, { c: [82, 56, 17, 13, 7, .9], a: .58, o: [78, 72] }, { c: [60, 38, 23, 17, 8, .2], a: .72, o: [60, 54] }];
  const TRUNK = 'M60 126C60 112 57 100 58 88C59 78 60 66 60 54', BR_L = 'M58.4 100C52 95 46 90 42 82', BR_R = 'M59.2 90C66 86 72 80 78 72';
  const tree = (g, fin) => {
    const tg = clamp01(g / .5), b1 = clamp01((g - .25) / .2), b2 = clamp01((g - .38) / .2);
    const dash = t => `pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:${r2(1 - t)}"`;
    const cl = CROWNS.map(({ c, a, o }) => { const s = clamp01((g - a) * 5); return s <= 0 ? '' : `<path class="gr" style="transform:translate(${o[0]}px,${o[1]}px) scale(${r2(s)}) translate(${-o[0]}px,${-o[1]}px)" d="${cloud(...c)}"/>`; }).join('');
    const dots = fin ? [[30, 56], [46, 66], [90, 50], [76, 60], [50, 32], [68, 42], [60, 26], [36, 48]].map(([x, y]) => `<circle class="bd" cx="${x}" cy="${y}" r="2.6"/>`).join('') : '';
    if (tg < .004) return wrap('');
    return wrap(`<path class="tk0" d="${TRUNK}" ${dash(tg)}/>${b1 > 0 ? `<path class="br0" d="${BR_L}" ${dash(b1)}/>` : ''}${b2 > 0 ? `<path class="br0" d="${BR_R}" ${dash(b2)}/>` : ''}
        <path class="tk1" d="${TRUNK}" ${dash(tg)}/>${b1 > 0 ? `<path class="br1" d="${BR_L}" ${dash(b1)}/>` : ''}${b2 > 0 ? `<path class="br1" d="${BR_R}" ${dash(b2)}/>` : ''}${cl}${dots}`);
  };
  return { cactus, flower, tree };
})();
