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
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var fmtDate = (t) => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

  // app/breath/views.js
  var Players = /* @__PURE__ */ new Set();
  var SPIRAL = (() => {
    const pts = [], len = [0];
    for (let i = 0; i <= 216; i++) {
      const th = 18.51 * i / 216, r = 2.4 + 6.89 * th, a = th - 1.236;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
      if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { pts, len, d: "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") };
  })();

  // data/breath.js
  var BREATH_VIEW_KEYS = ["circle", "dandelion", "spiral", "bubble", "rings", "water", "rosette", "particles", "wave", "lungs"];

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
    function panner(p) {
      if (ctx.createStereoPanner) {
        const n = ctx.createStereoPanner();
        n.pan.value = p;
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
      const p = panner(pan);
      g.connect(p);
      p.connect(out);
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
      const g = ctx.createGain(), p = panner(pan);
      envelope(g, t, 0.3, 6e-3, 0.26);
      g.connect(p);
      p.connect(out);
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
        const g0 = ctx.createGain(), p = panner((Math.random() * 2 - 1) * 0.8);
        g0.gain.value = 0.035 + Math.random() * 0.05;
        g0.connect(p);
        p.connect(bus);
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
        const bp = filt("bandpass", 1800 + Math.random() * 3500, 6), dg = ctx.createGain(), p = panner(Math.random() * 1.6 - 0.8);
        envelope(dg, t, 0.05 + Math.random() * 0.05, 3e-3, 0.05);
        chain(s, bp, dg, p, bus);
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
        const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), p = panner(Math.random() * 1.4 - 0.7);
        const f = 2400 + Math.random() * 1400;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.07);
        envelope(g, t, 0.012, 0.01, 0.12);
        chain(o, g, p, bus);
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
    function load(key2) {
      if (slot && slot.key === key2) return slot.promise;
      const promise = fetch(FILES[key2]).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      }).then((b) => new Promise((ok, no) => {
        const p = ctx.decodeAudioData(b, ok, no);
        if (p && p.catch) p.catch(no);
      }));
      slot = { key: key2, promise };
      promise.catch(() => {
        if (slot && slot.promise === promise) slot = null;
      });
      return promise;
    }
    function sampled(key2, synth, vol = 1) {
      const bus = ctx.createGain(), mod = ctx.createGain(), level = ctx.createGain();
      bus.gain.value = 0;
      mod.gain.value = 0.8;
      level.gain.value = vol;
      bus.connect(mod);
      mod.connect(level);
      level.connect(out);
      let src = null, inner = null, alive = true;
      load(key2).then((buf) => {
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
    function breath() {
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
    const sample = (key2) => ctx && FILES[key2] ? load(key2) : Promise.reject(new Error("no audio"));
    return { ensure, hold, holdLater, sample, shaped, chime, tone, tap, relax, birds, rain, forest, breath, get ok() {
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
      Players.forEach((p) => p.sync());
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
      Players.forEach((p) => p.globalSound(this.on));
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

  // app/core/popup.js
  var pop = $("#pop");
  var popScrim = $("#popScrim");
  var popLayer = { push() {
  }, drop(then) {
    if (then) then();
  } };
  var popOnClose = null;
  var popHideTimer = null;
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
  var confirmOpen = null;
  function askConfirm(text, ok, safe = false) {
    if (confirmOpen) return Promise.resolve(false);
    return new Promise((resolve) => {
      const focus = document.activeElement, box = document.createElement("div");
      box.className = "confirm";
      box.innerHTML = `<section role="alertdialog" aria-modal="true" aria-labelledby="confirmText"><p id="confirmText"${text.length > 60 ? ' class="long"' : ""}>${esc(text)}</p><button class="btn ${safe ? "btn-primary" : "btn-ink"} btn-wide" type="button" data-confirm-ok>${esc(ok)}</button><button class="btn btn-ghost btn-wide" type="button" data-confirm-no>Отмена</button></section>`;
      const surfaces = [...document.body.children].filter((x) => x.tagName !== "SCRIPT"), before = surfaces.map((x) => x.inert);
      document.body.appendChild(box);
      surfaces.forEach((x) => x.inert = true);
      const close = (yes) => {
        box.remove();
        surfaces.forEach((x, i) => x.inert = before[i]);
        confirmOpen = null;
        document.removeEventListener("keydown", key2, true);
        removeEventListener("popstate", back);
        if (focus && focus.isConnected !== false) focus.focus?.({ preventScroll: true });
        resolve(yes);
      };
      const back = () => close(false);
      const key2 = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopImmediatePropagation();
          close(false);
        } else if (e.key === "Tab") {
          const b = $$("button", box);
          e.preventDefault();
          (document.activeElement === b[0] ? b[1] : b[0]).focus();
        }
      };
      document.addEventListener("keydown", key2, true);
      addEventListener("popstate", back);
      confirmOpen = box;
      $("[data-confirm-ok]", box).addEventListener("click", () => close(true));
      $("[data-confirm-no]", box).addEventListener("click", () => close(false));
      $("[data-confirm-no]", box).focus();
    });
  }
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pop.hidden && pop.classList.contains("open")) {
      e.stopPropagation();
      closePop();
    }
  }, true);

  // app/core/storage.js
  var isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  var arrs = (o, ...ks) => {
    ks.forEach((k) => {
      o[k] = Array.isArray(o[k]) ? o[k].filter((x) => x !== null && x !== void 0) : [];
    });
    return o;
  };
  var SHAPE = {
    "vdoh-plan-hard": (o) => arrs(o, "signs", "self", "people", "pros", "safe"),
    "vdoh-support": (o) => arrs(o, "people", "places", "acts", "things"),
    "vdoh-timeout": (o) => arrs(o, "signs", "cool"),
    "vdoh-values": (l) => l.filter(isObj).map((x) => {
      ["r", "vals"].forEach((k) => {
        if (x[k] !== void 0 && !Array.isArray(x[k])) delete x[k];
      });
      return x;
    }),
    "vdoh-voice": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-ifthen": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-decisions": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-fav": (l) => l.filter((x) => typeof x === "string"),
    "vdoh-hidden": (l) => l.filter((x) => typeof x === "string")
  };
  var jget = (k, d) => {
    let v;
    try {
      v = JSON.parse(store.get(k));
    } catch (e) {
      return d;
    }
    if (v === null || v === void 0) return d;
    if (Array.isArray(d)) v = Array.isArray(v) ? v.filter((x) => x !== null && x !== void 0) : null;
    else if (typeof d === "number") v = Number.isFinite(+v) && typeof v !== "object" ? +v : null;
    else if (d === null || typeof d === "object") v = isObj(v) ? v : null;
    else if (typeof v !== typeof d) v = null;
    if (v === null) return d;
    try {
      return SHAPE[k] ? SHAPE[k](v) : v;
    } catch (e) {
      return d;
    }
  };
  var allowReplace = /* @__PURE__ */ new Set();
  var SAVE_LIMITS = { "vdoh-voice": 20, "vdoh-ifthen": 20, "vdoh-decisions": 20, "vdoh-letters": 30, "vdoh-grief": 30, "vdoh-bodymaps": 12, "vdoh-values": 12, "vdoh-dumps": 20, "vdoh-orders": 20, "vdoh-thoughts": 20 };
  var jset = (k, v) => {
    const limit = SAVE_LIMITS[k];
    if (limit && Array.isArray(v)) {
      const old = jget(k, []);
      if (old.length >= limit && v.length > old.length) {
        if (!allowReplace.has(k)) return false;
        const oldest = old.reduce((a, x, i) => isObj(x) && (+x.t || 0) < (+old[a]?.t || 0) ? i : a, isObj(old[0]) ? 0 : old.length - 1);
        const target = JSON.stringify(old[oldest]);
        const index = v.findIndex((x) => JSON.stringify(x) === target);
        if (index >= 0) v = v.filter((_, i) => i !== index);
      }
    }
    if (Array.isArray(v) && ["vdoh-future", "vdoh-dumps", "vdoh-orders", "vdoh-thoughts", "vdoh-letters", "vdoh-grief", "vdoh-bodymaps", "vdoh-values", "vdoh-deferred"].includes(k)) {
      const old = jget(k, []);
      const identity = (x) => JSON.stringify(isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k2]) => k2 !== "seen")) : x);
      const identities = new Set(old.map(identity));
      v = v.map((x) => isObj(x) && !x.id && !identities.has(identity(x)) ? { ...x, id: `m${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, v: 1, source: k, updated: Date.now() } : x);
    }
    return mineSave(k, v);
  };
  function mineSave(k, v) {
    const raw = JSON.stringify(v);
    try {
      localStorage.setItem(k, raw);
      if (localStorage.getItem(k) !== raw) throw Error();
      return true;
    } catch (e) {
      toast("Не удалось сохранить. Текущий ввод оставлен — освободи место на устройстве и попробуй ещё раз.");
      return false;
    }
  }

  // app/shell/state.js
  var sheetViews = /* @__PURE__ */ new Map();
  var shell = { nav: null, back: null, stepBack: null, privacy: null, exit: null, scroller: null };
  var trail = { entry: 0, depth: 0, restoring: false, originY: 0 };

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
  var HEAD_ICON = {
    girl: `<svg viewBox="66 38 112 112" aria-hidden="true">${CHARACTER}</svg>`,
    cat: `<svg viewBox="53.3 21.9 133.4 133.4" aria-hidden="true">${CHARACTER_CAT.replace(/<g class="ch-body">[\s\S]*?<\/g>/, "").replace("translate(120 85.5) scale(1.45)", "translate(120 93.2) scale(1.3)")}</svg>`
  };

  // app/shell/view.js
  var sheet = $("#sheet");
  var sheetBody = $("#sheetBody");
  var sheetTitle = $("#sheetTitle");
  var sheetSound = $("#sheetSound");
  var sheetProg = $("#sheetProg");
  var sheetFav = $("#sheetFav");
  var sheetBack = $("#sheetBack");
  var practiceName = document.createElement("div");
  practiceName.className = "practice-name";
  practiceName.hidden = true;
  practiceName.innerHTML = '<span></span><b class="practice-time" role="timer" hidden></b>';
  sheetBody.before(practiceName);
  var practiceTime = practiceName.lastChild;
  function previousPracticeStep() {
    const view = sheetViews.get(history.state?.vdohEntry);
    if (shell.nav && view?.practice === shell.nav && view.previous) {
      history.back();
      return;
    }
    const previous = $("[data-prev]:not([disabled]), [data-back]", sheetBody);
    if (previous) previous.click();
    else if (shell.stepBack) shell.stepBack();
    else if (shell.back) shell.back();
  }
  if (sheetBack) sheetBack.addEventListener("click", previousPracticeStep);
  function syncSheetSound() {
    sheetSound.setAttribute("aria-pressed", String(Snd.on));
    sheetSound.setAttribute("aria-label", Snd.on ? "Выключить звук" : "Включить звук");
  }
  sheetSound.addEventListener("click", () => {
    Snd.set(!Snd.on);
    syncSheetSound();
  });
  var scrollBox = () => shell.scroller || sheet;
  function scrollToEnd(behavior) {
    const box = scrollBox();
    box.scrollTo({ top: box.scrollHeight, behavior });
  }
  function setProgress(p) {
    sheetProg.firstElementChild.style.width = (clamp01(p) * 100).toFixed(1) + "%";
  }
  function resetShell() {
    Wake.off();
    Snd.listener = null;
    shell.back = null;
    shell.stepBack = null;
    shell.nav = null;
    if (sheetBack) sheetBack.hidden = true;
    practiceName.hidden = true;
    shell.privacy = null;
  }
  function arrangePracticeBack(s) {
    if (!shell.back || !sheetBack) return;
    const first = sheetBack.hidden;
    if (!first) s.querySelectorAll("[data-prev], [data-back]").forEach((b) => {
      b.hidden = true;
    });
    const row = document.createElement("div");
    row.className = "practice-back-row" + (first ? " first" : "");
    s.appendChild(row);
    if (!first) {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "link-btn";
      back.innerHTML = ICON.prev + "Назад";
      back.setAttribute("data-practice-back", "");
      back.addEventListener("click", previousPracticeStep);
      row.appendChild(back);
    }
    const exit = document.createElement("button");
    exit.type = "button";
    exit.className = "link-btn";
    exit.textContent = "Выход";
    exit.setAttribute("data-practice-exit", "");
    exit.addEventListener("click", () => shell.exit());
    row.appendChild(exit);
  }
  function screen(host, html) {
    shell.stepBack = null;
    host.innerHTML = "";
    const s = document.createElement("div");
    s.className = "screen";
    s.innerHTML = html;
    host.appendChild(s);
    const note = s.querySelector(".privacy");
    if (note) {
      const key2 = (s.querySelector("[data-focus]") || s.querySelector("h2"))?.textContent || "";
      if (shell.privacy === null) shell.privacy = key2;
      if (shell.privacy !== key2) note.remove();
    }
    queueMicrotask(() => {
      if (s.isConnected) arrangePracticeBack(s);
    });
    scrollBox().scrollTop = 0;
    const h = s.querySelector("[data-focus]") || s.querySelector("h2");
    if (h) {
      h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
    }
    return s;
  }

  // app/tests/env.js
  var testEnv = {
    show() {
    },
    changed() {
    },
    help() {
    },
    hidden: () => false,
    practice: () => null,
    bindRecs() {
    },
    isOpen: () => true
  };

  // app/shell/steps.js
  function savePracticeDraft() {
    const view = sheetViews.get(shell.nav?.entry);
    if (!view || view.practice !== shell.nav) return;
    view.draft = [...sheetBody.querySelectorAll("input:not(.sl-in), textarea, select")].map((el) => ({ value: el.value, checked: el.checked }));
  }
  function practiceCheckpoint(key2, render2) {
    const nav = shell.nav;
    if (!nav) return;
    const current = sheetViews.get(nav.entry);
    if (trail.restoring && current?.practice === nav) return;
    if (current?.practice === nav && current.key === key2 && !nav.starting) return;
    savePracticeDraft();
    const reuse = !current?.practice || nav.starting || current.key === key2;
    const previous = reuse ? current?.previous : nav.entry;
    if (!reuse) {
      history.pushState({ vdoh: "sheet", vdohEntry: ++trail.entry, vdohDepth: (history.state?.vdohDepth || 1) + 1 }, "", location.href);
    }
    nav.entry = history.state?.vdohEntry;
    trail.depth = history.state?.vdohDepth || 1;
    const view = { url: location.pathname + location.hash, practice: nav, key: key2, previous, render: render2, depth: trail.depth, draft: reuse ? current?.draft : null };
    view.restore = () => nav.restore(view);
    sheetViews.set(nav.entry, view);
    queueMicrotask(() => {
      if (shell.nav === nav && sheetViews.get(nav.entry) === view) view.cleanup = nav.cleanup();
    });
  }

  // app/tests/chat.js
  var AVA = '<span class="msg-ava" aria-hidden="true"><svg><use href="#ava"/></svg></span>';
  var botMsg = (html, cont, cls = "") => `<div class="msg${cont ? " cont" : ""}">${AVA}<div class="bubble ${cls}">${html}</div></div>`;
  function recItemsHTML(items) {
    return `<ul class="rec-list">${items.map((r) => {
      const inner = `
      <svg class="rec-glyph glyph" viewBox="0 0 56 56" aria-hidden="true">${r.glyph}</svg>
      <span><span class="rec-name">${esc(r.title)}</span><span class="rec-why">Помогает, ${esc(r.why)}</span></span>
      <span class="rec-time">${esc(r.time)}</span>`;
      return `<li>${r.href ? `<a class="rec" href="${esc(r.href)}" data-rec="${esc(r.id)}">${inner}</a>` : `<button class="rec" type="button" data-rec="${esc(r.id)}">${inner}</button>`}</li>`;
    }).join("")}</ul>`;
  }

  // app/tests/ava.js
  var AVA_SYMBOL = '<symbol id="ava" viewBox="70 56 100 100">\n      <g transform="translate(120 108) scale(.97) translate(-120 -105)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n        <g transform="translate(120 0) scale(1.28 1) translate(-120 0)">\n        <path d="M90 100L87 71l24 13z" fill="currentColor"/>\n        <path d="M150 100l3-29-24 13z" fill="currentColor"/>\n        <path d="M93.500 90l-1.500-8 7.500 5zM146.500 90l1.500-8-7.500 5z" fill="#E3A9A2" stroke="none" opacity=".55"/>\n        <path d="M87 112c0-22 14-34 33-34s33 12 33 34c1 12 4 20 4.500 26H82.500c.500-6 3.500-14 4.500-26z" fill="currentColor" stroke="none"/>\n        <path d="M119 93.500H121C121.500 108 122 116 127 121C132 125 141 125 147 121.500C150 119 152 116 153.200 113C154.500 120 156.500 128 157.500 136V180H82.500V136C83.500 128 85.500 120 86.800 113C88 116 90 119 93 121.500C99 125 108 125 113 121C118 116 118.500 108 119 93.500z" fill="var(--card)" stroke="none"/>\n        </g>\n        <ellipse cx="102" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/><ellipse cx="138" cy="111.300" rx="5.600" ry="5.200" fill="#B79A4C" stroke="none"/>\n        <ellipse cx="102.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/><ellipse cx="137.500" cy="112" rx="2.500" ry="3.800" fill="currentColor" stroke="none"/>\n        <path d="M94.600 108.400C94.600 100 109.400 100 109.400 108.400Q102 106.400 94.600 108.400zM130.600 108.400C130.600 100 145.400 100 145.400 108.400Q138 106.400 130.600 108.400z" fill="currentColor" stroke="none"/>\n        <circle cx="100.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/><circle cx="136.800" cy="112.500" r="1.100" fill="var(--card)" stroke="none"/>\n        <path d="M115.500 125h9l-4.500 5z" fill="currentColor" stroke-width="1.400"/>\n        <path d="M120 130v3M99.500 133.500q10.500 9 20.500-.500 10.500 9.500 20.500 .500" stroke-width="1.600"/>\n        <path d="M93 100q-6-5-12-4M92 105q-7-2-13 0M147 100q6-5 12-4M148 105q7-2 13 0" stroke="var(--card)" stroke-width="1"/>\n      </g>\n    </symbol>';

  // data/tests.js
  var FREQ4 = [["Почти не было", 0], ["Несколько дней", 1], ["Больше половины дней", 2], ["Почти каждый день", 3]];
  var FREQ5 = [["Никогда", 0], ["Редко", 1], ["Иногда", 2], ["Часто", 3], ["Очень часто", 4]];
  var WHO6 = [["Всё время", 5], ["Чаще всего", 4], ["Больше половины времени", 3], ["Меньше половины", 2], ["Изредка", 1], ["Ни разу", 0]];
  var CBI5 = [["Всегда", 100], ["Часто", 75], ["Иногда", 50], ["Редко", 25], ["Почти никогда", 0]];
  var levelBy = (levels, v) => levels.find((l) => v <= l.max) || levels[levels.length - 1];
  var TESTS = {
    depression: {
      slug: "depressiya",
      article: "kogda-pora-obratitsya",
      title: "Признаки депрессии",
      horizon: "две недели",
      blurb: "Восемь вопросов о последних двух неделях: интерес, силы, сон, аппетит, мысли о себе. Помогает понять, не пора ли к врачу.",
      meta: "8 вопросов, около 2 минут",
      source: "Основано на шкале PHQ-8 — сокращённой версии опросника PHQ-9.",
      hello: "Восемь утверждений о последних двух неделях. Отмечай, как часто было так. Это не диагноз — только повод присмотреться к себе.",
      scale: FREQ4,
      items: [
        { q: "Мало что радовало или вызывало интерес", rec: ["start"], why: "когда ничего не радует" },
        { q: "Было подавленно, тоскливо или безнадёжно", rec: ["voice"], why: "когда тоскливо и безнадёжно" },
        { q: "Сон сбился: долго не удавалось уснуть, частые пробуждения — или, наоборот, слишком много сна", rec: ["evening", "heavy"], why: "когда сбился сон" },
        { q: "Не хватало сил, усталость наваливалась быстро", rec: ["start", "shake"], why: "когда нет сил" },
        { q: "Аппетит изменился: есть почти не хотелось или, наоборот, хотелось постоянно", rec: ["needs", "start"], why: "когда сбился аппетит" },
        { q: "Появлялись мысли, что всё делается не так, что подводишь себя или близких", rec: ["voice"], why: "когда ругаешь себя" },
        { q: "Было трудно сосредоточиться — на работе, чтении, даже на фильме", rec: ["focus", "ground"], why: "когда трудно сосредоточиться" },
        { q: "Движения и речь стали заметно медленнее — или, наоборот, трудно было усидеть на месте", rec: ["exhale", "charge"], why: "когда тело то застывает, то не находит места" }
      ],
      levels: [
        {
          max: 4,
          title: "Признаков депрессии почти нет",
          text: "По ответам последние две недели обошлись без заметных признаков депрессии. Если что-то всё же беспокоит, практики помогут поддержать себя."
        },
        {
          max: 9,
          title: "Есть отдельные признаки",
          text: "Некоторые трудности есть, но пока они не складываются в выраженную картину. Стоит бережнее отнестись к сну, еде, движению и общению — и посмотреть, как будет через пару недель. Если станет хуже или не пройдёт, лучше поговорить со специалистом."
        },
        {
          max: 14,
          title: "Признаков заметно много",
          text: "Судя по ответам, в последние две недели было много того, что встречается при депрессии. Это не диагноз, но хороший повод обратиться к психиатру или психотерапевту: депрессия хорошо лечится, и чем раньше начать, тем легче.",
          care: "Запишись к психиатру или психотерапевту и расскажи, как проходят последние недели, — можно показать этот результат и дневник настроения из «Моего». Бесплатно — через поликлинику или психоневрологический диспансер. Если появятся мысли о смерти, не жди приёма: позвони по телефонам внизу страницы."
        },
        {
          max: 24,
          title: "Похоже, сейчас очень тяжело",
          text: "По ответам почти всё, что обычно даёт силы и радость, сейчас не работает. Так бывает при выраженной депрессии — и это не слабость и не лень, а состояние, которое нужно лечить.",
          care: "Лучший следующий шаг — обратиться к психиатру в ближайшее время. Бесплатно — через поликлинику или психоневрологический диспансер. Расскажи о своём состоянии кому-то из близких. Если появляются мысли о смерти или о том, чтобы причинить себе вред, — позвони прямо сейчас по телефонам внизу страницы или в 112."
        }
      ],
      max: 24,
      result(v) {
        const s = v.reduce((a, b) => a + b, 0);
        return { ring: s / 24, big: s, unit: "из 24", value: s, level: levelBy(this.levels, s) };
      }
    },
    anxiety: {
      slug: "trevoga",
      article: "kogda-pora-obratitsya",
      title: "Термометр тревоги",
      horizon: "две недели",
      blurb: "Сколько места беспокойство занимало в последние две недели: мысли по кругу, напряжение, ожидание плохого.",
      meta: "7 вопросов, около 2 минут",
      source: "Основано на шкале GAD-7.",
      hello: "Семь утверждений о беспокойстве. Отмечай, как часто было так за последние две недели. Правильных ответов нет.",
      scale: FREQ4,
      items: [
        { q: "Внутри было неспокойно, как будто всё время на взводе", rec: ["sigh", "exhale"], why: "когда всё время на взводе" },
        { q: "Тревожные мысли не получалось остановить или переключить", rec: ["dump", "ground"], why: "когда мысли не останавливаются" },
        { q: "Переживания цеплялись сразу за многое: работу, близких, здоровье, будущее", rec: ["dump", "box"], why: "когда переживаний слишком много" },
        { q: "Расслабиться было трудно, даже когда появлялось время", rec: ["pmr", "scan"], why: "когда не получается расслабиться" },
        { q: "Беспокойство было таким, что трудно усидеть на месте", rec: ["butterfly", "sigh"], why: "когда трудно усидеть на месте" },
        { q: "Раздражение вспыхивало быстрее, чем обычно", rec: ["sigh", "box"], why: "когда быстро вспыхивает раздражение" },
        { q: "Появлялось чувство, что вот-вот случится что-то плохое", rec: ["ground", "exhale"], why: "когда ждёшь плохого" }
      ],
      levels: [
        {
          max: 4,
          title: "Тревога почти не беспокоит",
          text: "По ответам беспокойство сейчас занимает немного места. Практики можно освоить спокойно, без спешки: навык проще выучить, когда он не нужен срочно, и в трудный момент он уже будет под рукой."
        },
        {
          max: 9,
          title: "Тревога заметна",
          text: "Беспокойство появляется, но, похоже, пока не управляет днями. Полезно понаблюдать, в какие моменты оно усиливается и что помогает его снизить. Короткие практики подходят как раз для таких моментов."
        },
        {
          max: 14,
          title: "Тревоги много",
          text: "Судя по ответам, беспокойство приходит часто и отнимает заметную часть сил. Практики помогут в моменте. Если так продолжается несколько недель, стоит обсудить это с психологом или психотерапевтом: с тревогой хорошо умеют работать, и вдвоём это обычно легче, чем в одиночку."
        },
        {
          max: 21,
          title: "Тревога почти не отпускает",
          text: "Похоже, беспокойство занимает большую часть дней и забирает очень много сил. С таким напряжением трудно справляться в одиночку — и не нужно.",
          care: "Лучший следующий шаг — поговорить с психотерапевтом или психиатром и рассказать, как проходят последние недели. С тревогой умеют работать, и чаще всего становится легче. Бесплатно можно обратиться через поликлинику или психоневрологический диспансер. Если станет совсем тяжело, внизу страницы есть телефоны, где выслушают прямо сейчас."
        }
      ],
      max: 21,
      result(v) {
        const s = v.reduce((a, b) => a + b, 0);
        return { ring: s / 21, big: s, unit: "из 21", value: s, level: levelBy(this.levels, s) };
      }
    },
    stress: {
      slug: "stress",
      article: "kogda-pora-obratitsya",
      title: "Индекс стресса",
      horizon: "месяц",
      blurb: "Как ощущалась нагрузка за последний месяц: хватало ли сил и было ли чувство, что всё под контролем.",
      meta: "10 вопросов, около 3 минут",
      source: "Основано на шкале воспринимаемого стресса Шелдона Коэна (PSS-10).",
      hello: "Десять утверждений о том, как ощущалась нагрузка. Отмечай, как часто было так за последний месяц.",
      scale: FREQ5,
      items: [
        { q: "Неожиданные события надолго выбивали из колеи", rec: ["sigh", "exhale"], why: "когда выбивает из колеи" },
        { q: "Казалось, что важное в жизни не получается держать под контролем", rec: ["dump", "box"], why: "когда всё выходит из-под контроля" },
        { q: "Было нервно и напряжённо, как натянутая струна", rec: ["pmr", "exhale"], why: "когда внутри натянутая струна" },
        { q: "Была уверенность, что с личными трудностями получится справиться", rev: true, rec: ["start", "voice"], why: "когда кажется, что ни на что не хватает сил" },
        { q: "Дела складывались примерно так, как хотелось", rev: true, rec: ["start", "scan"], why: "когда кажется, что ничего не выходит" },
        { q: "Казалось, что со всеми делами уже не справиться", rec: ["dump", "start"], why: "когда дел больше, чем сил" },
        { q: "Получалось справляться с раздражением", rev: true, rec: ["sigh", "box"], why: "когда раздражение вспыхивает быстро" },
        { q: "Было ощущение, что всё под контролем", rev: true, rec: ["dump", "box"], why: "когда не хватает опоры" },
        { q: "Злило то, на что не получалось повлиять", rec: ["wave", "sigh"], why: "когда злит то, что не в твоих руках" },
        { q: "Трудностей накопилось столько, что с ними, казалось, не справиться", rec: ["dump", "scan"], why: "когда проблемы наслаиваются" }
      ],
      levels: [
        {
          max: 13,
          title: "Нагрузка ощущается посильной",
          text: "По ответам ты в целом справляешься с тем, что происходит, и чувствуешь опору. Практики пригодятся как профилактика, чтобы стресс не копился."
        },
        {
          max: 20,
          title: "Стресс ощутим",
          text: "Бывают периоды, когда дел и событий больше, чем хотелось бы, и это отзывается напряжением. Короткие паузы в течение дня помогают не доводить до перегрузки."
        },
        {
          max: 26,
          title: "Стресса много",
          text: "Похоже, в последний месяц давление было сильным, а ощущение контроля — слабым. Это изматывает, даже если снаружи всё выглядит нормально. Практики помогут снизить напряжение, а разговор с психологом — разобраться, что можно поменять в самой нагрузке."
        },
        {
          max: 40,
          title: "Нагрузка на пределе",
          text: "Судя по ответам, трудностей накопилось столько, что они ощущаются неподъёмными, а сил и контроля почти не осталось. Это не про слабость: так бывает, когда нагрузка долго превышает ресурс.",
          care: "Сейчас важно не оставаться с этим в одиночку. Стоит обратиться к психологу или психотерапевту — вместе проще понять, что можно снять или переложить. Если к напряжению добавились бессонница, постоянная усталость или тяжёлые мысли, лучше показаться психотерапевту или психиатру: бесплатно — через поликлинику или психоневрологический диспансер. Телефоны, где выслушают прямо сейчас, есть внизу страницы."
        }
      ],
      max: 40,
      result(v) {
        const s = v.reduce((a, b, k) => a + (this.items[k].rev ? 4 - b : b), 0);
        return { ring: s / 40, big: s, unit: "из 40", value: s, level: levelBy(this.levels, s) };
      }
    },
    wellbeing: {
      slug: "blagopoluchie",
      article: "kogda-pora-obratitsya",
      title: "Как ты в целом",
      horizon: "две недели",
      good: true,
      blurb: "Пять вопросов не о проблемах, а о хорошем: было ли спокойно, радостно и интересно в последние две недели.",
      meta: "5 вопросов, около минуты",
      source: "Основано на индексе благополучия ВОЗ (WHO-5).",
      hello: "Пять вопросов о последних двух неделях. Отвечай первым, что приходит.",
      scale: WHO6,
      items: [
        { q: "Как часто было весело и хорошо на душе?", rec: ["start"], why: "когда радости мало" },
        { q: "А спокойно и легко?", rec: ["exhale", "butterfly"], why: "когда трудно расслабиться" },
        { q: "Хватало сил и бодрости?", rec: ["shake", "start"], why: "когда сил почти нет" },
        { q: "По утрам было ощущение, что удалось отдохнуть?", rec: ["pmr", "scan"], why: "когда сон не восстанавливает" },
        { q: "Дни были наполнены тем, что интересно?", rec: ["start"], why: "когда дни стали серыми" }
      ],
      levels: [
        {
          max: 28,
          title: "Хорошего сейчас очень мало",
          text: "По ответам в последние две недели почти не было ни спокойствия, ни радости, ни сил. Так бывает при сильной усталости, долгом стрессе или депрессии — и это не то, что нужно просто перетерпеть.",
          care: "Стоит показаться психотерапевту или психиатру и рассказать, как проходят последние недели. Такие состояния хорошо поддаются помощи. Бесплатно можно обратиться через поликлинику или психоневрологический диспансер. Если станет совсем тяжело, внизу страницы есть телефоны, где выслушают прямо сейчас."
        },
        {
          max: 50,
          title: "Благополучие снижено",
          text: "Хорошее в последние две недели случалось, но редко. Поддержать себя помогут маленькие приятные дела и практики. Если такой фон держится дольше пары недель, стоит обсудить это с психологом или психотерапевтом."
        },
        {
          max: 67,
          title: "В целом неплохо",
          text: "Хорошие моменты есть, хотя и не всё время. Полезно заметить, что именно их даёт, и оставлять для этого место в днях."
        },
        {
          max: 100,
          title: "Всё довольно хорошо",
          text: "По ответам последние две недели были спокойными и наполненными. Хорошее время, чтобы освоить пару практик про запас."
        }
      ],
      max: 100,
      result(v) {
        const s = v.reduce((a, b) => a + b, 0) * 4;
        return { ring: s / 100, big: s, unit: "из 100", value: s, level: levelBy(this.levels, s) };
      }
    },
    burnout: {
      slug: "vygoranie",
      article: "kogda-pora-obratitsya",
      title: "Батарейка",
      horizon: "в целом",
      blurb: "Насколько ты истощаешься: в целом и от работы или учёбы. Для тех, кто давно живёт на остатке заряда.",
      meta: "6–13 вопросов, 2–3 минуты",
      source: "Основано на Копенгагенском опроснике выгорания (CBI).",
      hello: "Про усталость и силы. Сначала про тебя в целом, потом — если есть работа или учёба — про неё.",
      pre: { q: "Ты сейчас работаешь или учишься?", a: [["Работаю", "w"], ["Учусь", "s"], ["Ни то ни другое", ""]] },
      scale: CBI5,
      personal: [
        { q: "Как часто чувствуется усталость?", rec: ["start", "exhale"], why: "когда устаёшь" },
        { q: "Как часто бывает физическое истощение?", rec: ["scan", "pmr"], why: "когда истощено тело" },
        { q: "А эмоциональное истощение?", rec: ["voice", "dump"], why: "когда истощены чувства" },
        { q: "Как часто мелькает мысль «я больше не могу»?", rec: ["sigh", "voice"], why: "когда кажется, что больше не можешь" },
        { q: "Как часто кажется, что тебя выжали?", rec: ["start", "scan"], why: "когда будто выжали" },
        { q: "Как часто бывает слабость и ощущение, что вот-вот заболеешь?", rec: ["scan", "exhale"], why: "когда тело на пределе" }
      ],
      work: [
        { w: "Работа эмоционально изматывает", s: "Учёба эмоционально изматывает", rec: ["dump", "voice"], why: "когда работа изматывает" },
        { w: "Кажется, что работа выжигает", s: "Кажется, что учёба выжигает", rec: ["dump", "start"], why: "когда работа выжигает" },
        { w: "Работа скорее раздражает и разочаровывает", s: "Учёба скорее раздражает и разочаровывает", rec: ["sigh", "wave"], why: "когда работа раздражает" },
        { w: "К концу рабочего дня совсем нет сил", s: "К концу учебного дня совсем нет сил", rec: ["pmr", "exhale"], why: "когда к вечеру пусто" },
        { w: "Утром при мысли о работе уже нет сил", s: "Утром при мысли об учёбе уже нет сил", rec: ["start", "box"], why: "когда утро начинается без сил" },
        { w: "Каждый рабочий час даётся с трудом", s: "Каждый час учёбы даётся с трудом", rec: ["box", "start"], why: "когда каждый час даётся с трудом" },
        { w: "В свободное время хватает сил на близких и на себя", s: "В свободное время хватает сил на близких и на себя", rev: true, rec: ["start"], why: "когда на близких не остаётся сил" }
      ],
      levels: [
        {
          max: 49,
          title: "Заряд есть",
          text: "По ответам ты устаёшь, но в целом восстанавливаешься. Хорошее время, чтобы заметить, что именно возвращает силы, и держать это в расписании."
        },
        {
          max: 74,
          title: "Батарейка садится",
          text: "Истощение заметно: сил тратится больше, чем успевает восстановиться. Это ещё не выгорание, но сигнал бережнее распределять нагрузку и не откладывать отдых «на потом»."
        },
        {
          max: 99,
          title: "Заряд почти на нуле",
          text: "Похоже, ты давно работаешь на остатке сил. Так долго продолжаться не может без последствий для здоровья и настроения.",
          care: "Стоит поговорить с психологом или психотерапевтом: вместе проще понять, что можно снять, переложить или поменять. Если к усталости добавились бессонница, апатия или тяжёлые мысли, лучше показаться психотерапевту или психиатру — бесплатно через поликлинику или психоневрологический диспансер."
        },
        {
          max: 100,
          title: "Сил не осталось",
          text: "По ответам истощение почти постоянное. Это тяжёлое состояние, и оно не проходит от одного хорошего выходного.",
          care: "Лучший следующий шаг — обратиться к психотерапевту или психиатру. Бесплатно — через поликлинику или психоневрологический диспансер. Если станет совсем тяжело, внизу страницы есть телефоны, где выслушают прямо сейчас."
        }
      ],
      itemsFor(ctx) {
        const w = ctx.pre ? this.work.map((x) => ({ ...x, q: x[ctx.pre] })) : [];
        return [...this.personal, ...w];
      },
      max: 100,
      result(v, ctx) {
        const n = this.personal.length;
        const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
        const pers = mean(v.slice(0, n));
        const parts = [{ label: "В целом", value: pers }];
        let top = pers;
        if (ctx.pre) {
          const wv = v.slice(n).map((x, k) => this.work[k].rev ? 100 - x : x);
          const wm = mean(wv);
          parts.push({ label: ctx.pre === "s" ? "От учёбы" : "От работы", value: wm });
          top = Math.max(top, wm);
        }
        return { ring: top / 100, big: top, unit: "из 100", value: top, parts, level: levelBy(this.levels, top) };
      }
    }
  };

  // app/tests/results.js
  var Results = {
    all() {
      const r = jget("vdoh-results", {}), out = {};
      for (const k in r) if (Array.isArray(r[k])) out[k] = r[k].filter(isObj).map((x) => ({ t: +x.t || 0, v: +x.v })).filter((x) => Number.isFinite(x.v));
      return out;
    },
    last(key2) {
      const l = this.all()[key2];
      return Array.isArray(l) && l.length ? l[l.length - 1] : null;
    },
    list(key2) {
      return (this.all()[key2] || []).sort((a, b) => a.t - b.t);
    },
    add(key2, v, replace = false) {
      const a = this.all(), list = Array.isArray(a[key2]) ? a[key2].slice() : [];
      if (list.length >= 12) {
        if (!replace) return 0;
        const oldest = list.reduce((a2, x, i) => x.t < list[a2].t ? i : a2, 0);
        list.splice(oldest, 1);
      }
      const t = Math.max(Date.now(), ...list.map((x) => x.t + 1));
      list.push({ t, v });
      a[key2] = list;
      return jset("vdoh-results", a) ? t : 0;
    },
    remove(key2, t) {
      const a = this.all(), list = a[key2] || [], i = list.findIndex((x) => x.t === t);
      if (i < 0) return null;
      const [item] = list.splice(i, 1);
      if (list.length) a[key2] = list;
      else delete a[key2];
      return jset("vdoh-results", a) ? item : null;
    },
    restore(key2, item) {
      const a = this.all(), list = a[key2] || [];
      if (list.length >= 12 || list.some((x) => x.t === item.t)) return false;
      a[key2] = [...list, item].sort((x, y) => x.t - y.t);
      return jset("vdoh-results", a);
    }
  };
  var RESULT_LIMIT_TEXT = "Достигнут лимит результатов этого теста. Заменить старейший результат новым?";
  var MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  function resultChartHTML(key2, nowT, width) {
    const T = TESTS[key2], list = Results.list(key2).slice(-12);
    if (list.length < 2) return "";
    const W = Math.max(260, Math.round(width || 350)), top = 24, bot = 150, slot = (W - 8) / list.length, bw = Math.min(18, slot * 0.6);
    const bars = list.map((x, i) => {
      const cx = 4 + slot * (i + 0.5), h = Math.max(2, (bot - top) * clamp01(x.v / T.max)), d = new Date(x.t), now = x.t === nowT ? " now" : "";
      return `<rect class="thist-bar${now}" x="${(cx - bw / 2).toFixed(1)}" y="${(bot - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4"/><text class="thist-val${now}" x="${cx.toFixed(1)}" y="${(bot - h - 6).toFixed(1)}" text-anchor="middle">${x.v}</text><text x="${cx.toFixed(1)}" y="${bot + 18}" text-anchor="middle">${d.getDate()}</text><text x="${cx.toFixed(1)}" y="${bot + 33}" text-anchor="middle">${MONTHS_SHORT[d.getMonth()]}</text>`;
    }).join("");
    return `<h3 class="rec-h">Прошлые результаты</h3><p class="thist-note">${T.good ? "Чем выше столбец, тем лучше самочувствие." : "Чем выше столбец, тем тяжелее."}</p><svg class="thist-chart" viewBox="0 0 ${W} 190" aria-hidden="true"><line class="thist-grid" x1="4" x2="${W - 4}" y1="${bot}" y2="${bot}"/>${bars}</svg><ul class="sr-only">${list.map((x) => `<li>${esc(fmtDate(x.t))}: ${x.v} из ${T.max}</li>`).join("")}</ul>`;
  }
  function bindResultHistory(s, key2, saved) {
    const box = $("[data-thist]", s), del = $("[data-res-del]", s);
    const sync = () => {
      const on = !!saved.t && Results.list(key2).some((x) => x.t === saved.t);
      box.innerHTML = resultChartHTML(key2, on ? saved.t : 0, box.getBoundingClientRect().width);
      del.hidden = !on;
      $$("[data-res-unsaved]", s).forEach((x) => x.hidden = on);
      $$("[data-res-kept]", s).forEach((x) => x.hidden = !on);
    };
    sync();
    del.addEventListener("click", async () => {
      if (!await askConfirm("Удалить этот результат?", "Удалить")) return;
      const item = Results.remove(key2, saved.t);
      if (!item) return;
      sync();
      testEnv.changed();
      $("[data-again]", s)?.focus({ preventScroll: true });
      toast("Результат удалён.", { label: "Отменить", run: () => {
        if (!Results.restore(key2, item)) {
          toast("Не удалось вернуть результат.");
          return;
        }
        if (s.isConnected) sync();
        testEnv.changed();
      } });
    });
  }

  // app/tests/run.js
  var FALLBACK_RECS = ["exhale", "ground", "dump"];
  var openTest = (key2) => testEnv.show(key2, (h) => runTest(h, key2));
  function bindResultActions(s, key2, build) {
    const back = () => testEnv.show(key2, build);
    const view = sheetViews.get(history.state?.vdohEntry);
    if (view) view.restore = back;
    testEnv.bindRecs(s, back);
    const h = $("[data-help]", s);
    if (h) h.addEventListener("click", () => testEnv.help());
    $("[data-again]", s).addEventListener("click", () => openTest(key2));
  }
  function ensureAva() {
    if (document.getElementById("ava")) return;
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${AVA_SYMBOL}</svg>`);
  }
  function runTest(host, key2) {
    ensureAva();
    const T = TESTS[key2], off = T.pre ? 1 : 0;
    const nav = {
      entry: history.state?.vdohEntry,
      starting: false,
      originY: trail.originY,
      cleanup: () => null,
      restore(view) {
        testEnv.show(key2, (h) => {
          shell.nav = nav;
          nav.entry = history.state?.vdohEntry;
          return view.render(h);
        }, nav);
      }
    };
    shell.nav = nav;
    const pills = (opts) => opts.map(([label], i) => `<button class="pill" type="button" data-v="${i}" style="--k:${i}">${esc(label)}</button>`).join("");
    const play = (h, picks0, fresh) => {
      let picks = picks0.slice(), timer = null, reserved = 0;
      const ctx = () => T.pre && picks.length ? { pre: T.pre.a[picks[0]][1] } : {};
      const answers = () => picks.slice(off).map((i) => T.scale[i][1]);
      const list = () => T.itemsFor ? T.itemsFor(ctx()) : T.items;
      const steps = () => off + list().length;
      const question = (k) => T.pre && k === 0 ? { q: T.pre.q, opts: T.pre.a } : { q: list()[k - off].q, opts: T.scale };
      const s = screen(h, `<div class="chat-screen"><h2 class="sr-only" data-focus>${esc(T.title)}</h2><div class="chat" data-log></div><p class="sr-only" data-say aria-live="polite" aria-atomic="true"></p>
      <div class="chat-dock"><p class="chat-count" data-count aria-hidden="true"></p><div class="answers" data-ans role="group" tabindex="-1"></div><p class="chat-tip">Передумалось? Нажми на свой ответ</p></div></div>`);
      const log = $("[data-log]", s), ans = $("[data-ans]", s), say = $("[data-say]", s), count = $("[data-count]", s);
      const keepFocus = () => {
        if (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected || s.contains(document.activeElement)) ans.focus({ preventScroll: true });
      };
      const holdHeight = () => {
        reserved = Math.max(reserved, ans.offsetHeight);
        ans.style.minHeight = reserved + "px";
      };
      const scrollEnd = (behavior = "smooth") => requestAnimationFrame(() => scrollToEnd(behavior));
      const bot = (html, cls = "") => {
        const cont = log.lastElementChild && log.lastElementChild.classList.contains("msg") && !log.lastElementChild.classList.contains("me");
        log.insertAdjacentHTML("beforeend", botMsg(html, cont, cls));
      };
      const mine = (k, label) => log.insertAdjacentHTML("beforeend", `<div class="msg me" data-k="${k}"><button class="bubble" type="button" aria-label="Изменить ответ: ${esc(label)}">${esc(label)}</button></div>`);
      const showOptions = (k) => {
        const { q, opts } = question(k);
        bot(esc(q));
        ans.setAttribute("aria-label", q);
        ans.innerHTML = pills(opts);
        holdHeight();
        $$("[data-v]", ans).forEach((b) => b.addEventListener("click", () => answer(k, +b.dataset.v)));
        say.textContent = `Вопрос ${k + 1} из ${steps()}. ${q}`;
        count.textContent = k ? `Вопрос ${k + 1} из ${steps()}` : "";
      };
      function ask(k) {
        clearTimeout(timer);
        ans.innerHTML = "";
        if (k >= steps()) {
          finish();
          return;
        }
        setProgress(k / steps());
        log.insertAdjacentHTML("beforeend", `<div class="msg cont" data-typing aria-hidden="true">${AVA}<div class="bubble typing"><i></i><i></i><i></i></div></div>`);
        const prev = log.querySelector("[data-typing]").previousElementSibling;
        if (!prev || prev.classList.contains("me")) log.querySelector("[data-typing]").classList.remove("cont");
        scrollEnd();
        timer = setTimeout(() => {
          const t = log.querySelector("[data-typing]");
          if (t) t.remove();
          showOptions(k);
          scrollEnd();
        }, 480);
      }
      function answer(k, i) {
        picks = picks.slice(0, k);
        picks[k] = i;
        const label = question(k).opts[i][0];
        ans.focus({ preventScroll: true });
        ans.innerHTML = "";
        ans.removeAttribute("aria-label");
        mine(k, label);
        vib(10);
        if (k + 1 < steps()) {
          const snap = picks.slice();
          practiceCheckpoint(`q${k + 1}`, (hh) => play(hh, snap, false));
        }
        ask(k + 1);
      }
      log.addEventListener("click", (e) => {
        const m = e.target.closest(".msg.me");
        if (!m) return;
        const k = +m.dataset.k, n = picks.length;
        if (n > k && sheetViews.get(history.state?.vdohEntry)?.practice === nav) {
          history.go(k - n);
          return;
        }
        clearTimeout(timer);
        const nodes = [...log.children];
        nodes.slice(nodes.indexOf(m) - 1).forEach((x) => x.remove());
        picks = picks.slice(0, k);
        showOptions(k);
        keepFocus();
        setProgress(k / steps());
        scrollEnd();
      });
      function finish() {
        setProgress(1);
        count.textContent = "";
        bot("Спасибо. Смотрим, что получилось.");
        scrollEnd();
        timer = setTimeout(() => testResult(h, key2, answers(), ctx()), 900);
      }
      ans.style.visibility = "hidden";
      [...T.pre ? [T.pre.a] : [], T.scale].forEach((opts) => {
        ans.innerHTML = pills(opts);
        holdHeight();
      });
      ans.innerHTML = "";
      ans.style.visibility = "";
      if (!fresh) log.classList.add("still");
      bot(esc(T.hello));
      picks.forEach((i, j) => {
        const { q, opts } = question(j);
        bot(esc(q));
        mine(j, opts[i][0]);
      });
      if (fresh) ask(0);
      else {
        setProgress(picks.length / steps());
        showOptions(picks.length);
        keepFocus();
        scrollEnd("instant");
        requestAnimationFrame(() => requestAnimationFrame(() => log.classList.remove("still")));
      }
      return () => clearTimeout(timer);
    };
    practiceCheckpoint("q0", (h) => play(h, [], false));
    return play(host, [], true);
  }
  function testResult(host, key2, vals, ctx, replace) {
    const T = TESTS[key2];
    const R = T.result(vals, ctx);
    if (replace === void 0 && (Results.all()[key2] || []).length >= 12) {
      const entry = history.state?.vdohEntry;
      askConfirm(RESULT_LIMIT_TEXT, "Заменить старейший").then((yes) => {
        if (testEnv.isOpen() && history.state?.vdohEntry === entry) testResult(host, key2, vals, ctx, yes);
      });
      return;
    }
    practiceCheckpoint("result", () => null);
    const prev = Results.last(key2);
    const saved = { t: Results.add(key2, R.value, replace) };
    testEnv.changed();
    const items = T.itemsFor ? T.itemsFor(ctx) : T.items;
    const maxV = Math.max(...T.scale.map((x) => x[1]));
    const bad = vals.map((v, k) => {
      const it = items[k];
      let b = v / maxV;
      if (T.good) b = 1 - b;
      if (it.rev) b = 1 - b;
      return { k, b, it };
    }).filter((x) => x.b >= 0.5).sort((a, b) => b.b - a.b);
    const seen = /* @__PURE__ */ new Set(), recs2 = [];
    bad.forEach(({ it }) => it.rec.forEach((id) => {
      const p = testEnv.practice(id);
      if (recs2.length < 3 && !seen.has(id) && p && !testEnv.hidden(id)) {
        seen.add(id);
        recs2.push({ ...p, why: it.why });
      }
    }));
    if (!recs2.length) FALLBACK_RECS.forEach((id) => {
      const p = testEnv.practice(id);
      if (p && !testEnv.hidden(id)) recs2.push({ ...p, why: "чтобы навык был под рукой" });
    });
    const C = 2 * Math.PI * 80;
    const lvl = R.level;
    const delta = prev ? R.value - prev.v : null;
    const histTxt = prev ? `В прошлый раз, ${fmtDate(prev.t)}: <b>${prev.v}</b>, сейчас <b>${R.value}</b>. ${delta === 0 ? "Без изменений." : (T.good ? delta > 0 : delta < 0) ? "Стало легче." : "Стало тяжелее — это важно заметить."}` : "";
    const s = screen(host, `
      <p class="q-period"><span>Результат</span><span>${esc({ "две недели": "за последние две недели", "месяц": "за последний месяц", "в целом": "в целом" }[T.horizon] || "")}</span></p>
      <div class="res-ring" role="img" aria-label="${R.big} ${esc(R.unit)}">
        <svg viewBox="0 0 200 200"><circle class="bg" cx="100" cy="100" r="80"/><circle class="fg" cx="100" cy="100" r="80" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg>
        <div class="res-num"><b>${R.big}</b><span>${esc(R.unit)}</span></div>
      </div>
      <h2 class="sh-h res-title" data-focus>${esc(lvl.title)}</h2>
      <p class="sh-lead">${esc(lvl.text)}</p>
      ${R.parts && R.parts.length > 1 ? `<div class="res-parts">${R.parts.map((p) => `<div class="res-part" style="--v:${p.value}"><span>${esc(p.label)}</span><b>${p.value}</b><i></i></div>`).join("")}</div>` : ""}
      ${histTxt ? `<p class="res-hist">${histTxt}</p>` : ""}
      ${lvl.care ? `<div class="care"><h3>Что стоит сделать</h3><p>${esc(lvl.care)}</p><button class="btn btn-primary btn-wide" type="button" data-help>Где получить помощь</button></div>` : ""}
      <section class="thist" data-thist></section>
      <h3 class="rec-h">${bad.length ? "Что может помочь в моменте" : "Пригодятся про запас"}</h3>
      ${recItemsHTML(recs2)}
      <p class="sh-note" data-res-unsaved hidden>Этот результат не сохранён в историю.</p><p class="res-source">${esc(T.source)} Это не диагноз, а срез того, как проходят дни.<span data-res-kept hidden> Результат сохранён только на этом устройстве.</span></p>
      <div class="sh-actions">
        <button class="btn btn-ghost btn-wide" type="button" data-again>Пройти заново</button>
        <a class="link-btn" href="/testy/">Другие тесты</a>
        <button class="link-btn res-del" type="button" data-res-del hidden>Удалить этот результат</button>
      </div>`);
    bindResultHistory(s, key2, saved);
    requestAnimationFrame(() => requestAnimationFrame(() => $(".fg", s).setAttribute("stroke-dashoffset", (C * (1 - clamp01(R.ring))).toFixed(1))));
    if (Snd.on) AudioKit.chime(523.25, { gain: 0.07 });
    bindResultActions(s, key2, (h) => testResultStatic(h, key2, vals, ctx, R, prev, recs2, bad.length, saved));
  }
  function testResultStatic(host, key2, vals, ctx, R, prev, recs2, hasBad, saved) {
    const T = TESTS[key2], lvl = R.level, C = 2 * Math.PI * 80;
    const s = screen(host, `
      <div class="res-ring" role="img" aria-label="${R.big} ${esc(R.unit)}">
        <svg viewBox="0 0 200 200"><circle class="bg" cx="100" cy="100" r="80"/><circle class="fg" cx="100" cy="100" r="80" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - clamp01(R.ring))).toFixed(1)}"/></svg>
        <div class="res-num"><b>${R.big}</b><span>${esc(R.unit)}</span></div>
      </div>
      <h2 class="sh-h res-title" data-focus>${esc(lvl.title)}</h2>
      <p class="sh-lead">${esc(lvl.text)}</p>
      ${lvl.care ? `<div class="care"><h3>Что стоит сделать</h3><p>${esc(lvl.care)}</p><button class="btn btn-primary btn-wide" type="button" data-help>Где получить помощь</button></div>` : ""}
      <section class="thist" data-thist></section>
      <h3 class="rec-h">${hasBad ? "Что может помочь в моменте" : "Пригодятся про запас"}</h3>
      ${recItemsHTML(recs2)}
      <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-again>Пройти заново</button><button class="link-btn res-del" type="button" data-res-del hidden>Удалить этот результат</button></div>`);
    bindResultHistory(s, key2, saved);
    bindResultActions(s, key2, (h) => testResultStatic(h, key2, vals, ctx, R, prev, recs2, hasBad, saved));
  }

  // pages/back.js
  var layers = [];
  var after = [];
  var skip = 0;
  function pushBack(name, close) {
    layers.push({ name, close });
    try {
      history.pushState({ vdohPage: name, vdohDepth: (+history.state?.vdohDepth || 1) + 1 }, "", location.href);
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
  function dropBack(name, then) {
    const i = layers.map((l) => l.name).lastIndexOf(name);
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

  // pages/test-page.js
  var card = $("[data-test-page]");
  var main = card.closest("main");
  var stage = $("#sheet");
  var key = card.dataset.testPage;
  var recs = JSON.parse(card.dataset.run);
  var start = $("[data-launch]", card);
  var intro = [...main.children].filter((el) => !el.matches("#sheet, svg"));
  var cleanup = null;
  trail.entry = Date.now();
  collapseHistory();
  shell.scroller = {
    get scrollHeight() {
      return document.documentElement.scrollHeight;
    },
    set scrollTop(top) {
      window.scrollTo({ top, behavior: "instant" });
    },
    scrollTo: (options) => window.scrollTo(options)
  };
  function stop() {
    if (cleanup) {
      const f = cleanup;
      cleanup = null;
      try {
        f();
      } catch (e) {
      }
    }
    resetShell();
    sheetBody.innerHTML = "";
  }
  function render(build) {
    stop();
    intro.forEach((el) => {
      el.hidden = true;
    });
    stage.hidden = false;
    const c = build(sheetBody);
    cleanup = typeof c === "function" ? c : null;
    if (!stage.contains(document.activeElement)) sheetBody.focus({ preventScroll: true });
  }
  function toIntro() {
    stop();
    stage.hidden = true;
    intro.forEach((el) => {
      el.hidden = false;
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    start.focus({ preventScroll: true });
  }
  Object.assign(testEnv, {
    show: (k, build) => render(build),
    help: () => location.assign("/#help"),
    hidden: (id) => jget("vdoh-hidden", []).includes(id),
    practice: (id) => recs[id] || null,
    isOpen: () => !stage.hidden
  });
  popLayer.push = (close) => pushBack("pop", close);
  popLayer.drop = (then) => dropBack("pop", then);
  addEventListener("popstate", () => {
    const state = history.state;
    if (state?.vdohPage) return;
    const id = state?.vdohEntry;
    if (id && !stage.hidden && shell.nav?.entry === id) return;
    const view = id && sheetViews.get(id);
    if (!view?.restore) {
      toIntro();
      return;
    }
    trail.restoring = true;
    try {
      view.restore();
    } finally {
      trail.restoring = false;
    }
  });
  start.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (Snd.on) AudioKit.ensure();
    history.pushState({ vdoh: "sheet", vdohEntry: ++trail.entry, vdohDepth: 2 }, "", location.href);
    openTest(key);
  });
})();
