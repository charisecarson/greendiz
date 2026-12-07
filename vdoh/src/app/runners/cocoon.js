import { $, $$ } from '../core/dom.js';
import { fmtTime } from '../core/format.js';
import { toast } from '../core/ui.js';
import { shell } from '../shell/state.js';
import { Snd } from '../core/device.js';
import { loop } from '../core/loop.js';
import { ICON } from '../core/icons.js';
import { screen, setPracticeTime } from '../shell/view.js';
import { practiceCheckpoint } from '../shell/steps.js';
import { nightOn } from '../practice/rating.js';
import { COCOON_GAIN, COCOON_ICON, COCOON_NOISES, COCOON_NOTE, COCOON_SOUNDS, cocoonCfg, cocoonMins, cocoonSet } from '../practice/config.js';
import { AudioKit } from '../../audio.js';

export function cocoon(p, host, done) {
  let src = null, fader = null, actx = null, ringing = false, gain = null, level = null, stop = null, endT = null, gen = 0, t0 = 0, total = 0, loading = false;
  let { kind, mins, vol, bell } = cocoonCfg(), unNight = null;
  const checked = new Set();
  const isSound = k => COCOON_SOUNDS.some(x => x[0] === k);
  const session = on => { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch (e) {} };
  const kill = (keepAwake = false) => { gen++; loading = false; clearTimeout(endT); if (stop) { stop(); stop = null; } try { if (src) src.forEach(n => n.stop()); } catch (e) {} src = null; fader = null; gain = null; level = null; session(false); if (keepAwake) { ringing = true; AudioKit.holdLater(6000); } else if (!ringing) AudioKit.hold(false); };
  const dim = on => { if (unNight) { unNight(); unNight = null; } if (on) unNight = nightOn(); };
  const check = () => {
    practiceCheckpoint('cocoon:check', () => check());
    dim(false); setPracticeTime(null);
    const s = screen(host, `<h2 class="sh-h sh-h-sm" data-focus>Сначала убавь лишнее</h2>
          <div class="needs" style="margin-top:18px"><ul>${['Приглуши свет или задёрни шторы', 'Выключи звук уведомлений', 'Укутайся или сделай телу тепло и удобно', 'Надень наушники, если они есть'].map((x, i) => `<li><button class="need" type="button" aria-pressed="${checked.has(i)}"><span class="need-box" aria-hidden="true"></span><span>${x}</span></button></li>`).join('')}</ul></div>
          <div class="sh-actions"><button class="btn btn-primary btn-wide" type="button" data-next>Дальше — к звуку</button></div>`);
    $$('.need', s).forEach((b, i) => b.addEventListener('click', () => { if (checked.has(i)) checked.delete(i); else checked.add(i); b.setAttribute('aria-pressed', String(checked.has(i))); }));
    $('[data-next]', s).addEventListener('click', play);
  };
  const tiles = list => list.map(([k, n]) => `<button class="viz" type="button" data-v="${k}" aria-pressed="${k === kind}"><svg viewBox="0 0 24 24" aria-hidden="true">${COCOON_ICON[k]}</svg>${n}</button>`).join('');
  const play = () => {
    practiceCheckpoint('cocoon:play', () => play());
    dim(true);
    let on = false;
    const s = screen(host, `<button class="flow-orb glow cocoon-orb" type="button" data-play aria-label="Включить"><i></i><b></b><span class="cocoon-ico" data-ico>${ICON.play}</span></button>
          <h2 class="sr-only" data-focus>Звуковой кокон</h2>
          <button class="cocoon-toggle" type="button" data-toggle aria-expanded="true" aria-controls="cocoonOpts">Скрыть настройки</button>
          <div class="cocoon-opts" id="cocoonOpts" data-opts>
          <div class="cocoon-tabs" role="tablist" data-g>${[['noise', 'Шум'], ['sound', 'Звуки']].map(([g, n]) => `<button type="button" role="tab" data-v="${g}" aria-selected="${(g === 'sound') === isSound(kind)}">${n}</button>`).join('')}</div>
          <div class="cocoon-panel" role="tabpanel">
            <div class="vizes snds cocoon-tiles${isSound(kind) ? '' : ' cocoon-3'}" data-k>${tiles(isSound(kind) ? COCOON_SOUNDS : COCOON_NOISES)}</div>
            <p class="privacy cocoon-note" data-note>${COCOON_NOTE[kind]}</p>
          </div>
          <div class="cocoon-set">
            <label class="pop-label cocoon-label" for="cocoonMins"><span>Сколько</span><b data-mins>${cocoonMins(mins)}</b></label>
            <input class="cocoon-vol" id="cocoonMins" type="range" min="5" max="60" step="5" value="${mins}" aria-valuetext="${cocoonMins(mins)}">
            <label class="pop-label cocoon-label" for="cocoonVol"><span>Громкость</span></label>
            <input class="cocoon-vol" id="cocoonVol" type="range" min="5" max="100" step="5" value="${Math.round(vol * 100)}">
            <label class="switch cocoon-bell"><input type="checkbox" data-bell${bell ? ' checked' : ''}><span class="track" aria-hidden="true"></span><span>Звук завершения</span></label>
          </div>
          </div>
          <div class="sh-actions"><button class="btn btn-ghost btn-wide" type="button" data-done>Завершить</button></div>`);
    shell.stepBack = () => { kill(); Snd.listener = null; check(); };
    const ico = $('[data-ico]', s), pb = $('[data-play]', s), volEl = $('#cocoonVol', s), minsEl = $('#cocoonMins', s), minsOut = $('[data-mins]', s), tilesEl = $('[data-k]', s), noteEl = $('[data-note]', s);
    const timeline = (ctx, g0, retime) => {
      const now = ctx.currentTime, fade = Math.min(60, total * .2);
      t0 = now;
      if (retime) gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(g0, now);
      gain.gain.linearRampToValueAtTime(1, now + (1 - g0) * 3);
      gain.gain.setValueAtTime(1, now + total - fade);
      gain.gain.linearRampToValueAtTime(0, now + total);
      clearTimeout(endT);
      endT = setTimeout(finish, total * 1000 + 500);
    };
    const attach = (n, o) => {
      const f = actx.createGain(), now = actx.currentTime;
      f.gain.setValueAtTime(0, now); f.gain.linearRampToValueAtTime(1, now + .6);
      o.connect(f); f.connect(gain); n.start(0); src = [n]; fader = f; loading = false;
    };
    const begin = ctx => {
      const id = gen;
      if (isSound(kind)) {
        loading = true;
        const k = kind;
        AudioKit.sample(k).then(buf => {
          if (id !== gen) return;
          const n = ctx.createBufferSource(), boost = ctx.createGain();
          n.buffer = buf; n.loop = true; boost.gain.value = COCOON_GAIN[k] || 1; n.connect(boost);
          attach(n, boost);
        }, () => { if (id === gen) { off(); toast('Не удалось загрузить звук. Проверь интернет: после первой загрузки он играет и без сети.'); } });
      } else { const r = AudioKit.shaped(kind); attach(r.src, r.out); }
    };
    const swap = () => {
      const ctx = AudioKit.ensure(); if (!ctx || !gain) return;
      const old = src, of = fader, now = ctx.currentTime;
      gen++; src = null; fader = null; loading = false;
      try {
        if (old && of) { of.gain.setValueAtTime(of.gain.value, now); of.gain.linearRampToValueAtTime(0, now + .5); }
        if (old) old.forEach(n => n.stop(now + .6));
      } catch (e) {}
      begin(ctx);
    };
    const ring = () => {
      [392, 523.25, 659.25].forEach((f, k) => AudioKit.chime(f, { delay: k * .22, gain: .03 + .09 * vol }));
    };
    const finish = () => {
      if (!on) return;
      on = false; pb.classList.remove('playing');
      if (bell) { ring(); kill(true); } else kill();
      done();
    };
    const start = () => {
      const ctx = AudioKit.ensure(); if (!ctx) { toast('Звук недоступен в этом браузере.'); return; }
      kill();
      actx = ctx;
      session(true); AudioKit.hold(true);
      total = mins * 60;
      gain = ctx.createGain(); level = ctx.createGain(); level.gain.value = vol;
      gain.connect(level); level.connect(ctx.destination);
      timeline(ctx, 0);
      begin(ctx);
      on = true; pb.classList.add('playing'); ico.innerHTML = ICON.pause; pb.setAttribute('aria-label', 'Выключить');
      Snd.set(true);
      stop = loop(() => {
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        const rem = total - (ctx.currentTime - t0);
        setPracticeTime(fmtTime(rem));
        const want = loading ? 'Загружаю звук…' : COCOON_NOTE[kind];
        if (noteEl.textContent !== want) noteEl.textContent = want;
        if (rem <= 0) finish();
      });
    };
    const off = () => { kill(); on = false; pb.classList.remove('playing'); ico.innerHTML = ICON.play; pb.setAttribute('aria-label', 'Включить'); noteEl.textContent = COCOON_NOTE[kind]; setPracticeTime(fmtTime(mins * 60)); Snd.set(false); };
    Snd.listener = enabled => { if (enabled && !on) start(); else if (!enabled && on) off(); };
    pb.addEventListener('click', () => (on ? off() : start()));
    volEl.addEventListener('input', () => { vol = +volEl.value / 100; const ctx = AudioKit.ensure(); if (level && ctx) level.gain.setTargetAtTime(vol, ctx.currentTime, .1); });
    volEl.addEventListener('change', () => cocoonSet({ vol: +volEl.value / 100 }));
    $('[data-bell]', s).addEventListener('change', e => { bell = e.target.checked; cocoonSet({ bell }); });
    minsEl.addEventListener('input', () => { mins = +minsEl.value; minsOut.textContent = cocoonMins(mins); minsEl.setAttribute('aria-valuetext', cocoonMins(mins)); if (!on) setPracticeTime(fmtTime(mins * 60)); });
    minsEl.addEventListener('change', () => {
      mins = +minsEl.value; cocoonSet({ mins });
      const ctx = AudioKit.ensure();
      if (on && gain && ctx) { total = mins * 60; timeline(ctx, gain.gain.value, true); }
    });
    const pick = (k, auto) => {
      if (on && k === kind && auto) return;
      kind = k; cocoonSet({ kind });
      noteEl.textContent = COCOON_NOTE[k];
      $$('[data-v]', tilesEl).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === k)));
      if (on) swap(); else if (auto) start();
    };
    const bindTiles = () => $$('[data-v]', tilesEl).forEach(b => b.addEventListener('click', () => pick(b.dataset.v, true)));
    const toggle = $('[data-toggle]', s), opts = $('[data-opts]', s);
    toggle.addEventListener('click', () => {
      const hide = !opts.hidden;
      opts.hidden = hide;
      toggle.setAttribute('aria-expanded', String(!hide));
      toggle.textContent = hide ? 'Показать настройки' : 'Скрыть настройки';
    });
    bindTiles();
    setPracticeTime(fmtTime(mins * 60));
    $$('[data-g] [data-v]', s).forEach(b => b.addEventListener('click', () => {
      const sound = b.dataset.v === 'sound';
      if (sound === isSound(kind)) return;
      $$('[data-g] [data-v]', s).forEach(x => x.setAttribute('aria-selected', String(x === b)));
      if (sound) tilesEl.classList.remove('cocoon-3'); else tilesEl.classList.add('cocoon-3');
      tilesEl.innerHTML = tiles(sound ? COCOON_SOUNDS : COCOON_NOISES);
      bindTiles();
      pick(sound ? 'rain' : 'pink');
    }));
    $('[data-done]', s).addEventListener('click', () => { kill(); done(); });
  };
  check();
  return () => { kill(); dim(false); setPracticeTime(null); };
}
