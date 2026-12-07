import { $ } from '../app/core/dom.js';
import { jget } from '../app/core/storage.js';
import { assetVersion } from '../app/core/practice-format.js';
import { HEAD_ICON } from '../app/core/icons.js';
import { practiceEnv } from '../app/practice/env.js';
import { recInfo } from '../app/practice/recs.js';
import { recItemsHTML } from '../app/tests/chat.js';
import { flowState } from '../app/runners/shared-flow.js';
import { savedIntros } from '../app/runners/shared-render.js';
import { flow } from '../app/runners/flow.js';
import { letter } from '../app/runners/letter.js';
import { wave } from '../app/runners/wave.js';
import { wheel } from '../app/runners/wheel.js';
import { gps } from '../app/runners/gps.js';
import { draw } from '../app/runners/draw.js';
import { tasksort } from '../app/runners/tasksort.js';
import { values } from '../app/runners/values.js';
import { byId } from '../data/practices.js';
import '../data/steps.js';
import { runPage } from './run-page.js';

const SEED = 'vdoh-flow-seed';
const run = JSON.parse($('[data-practice]').dataset.run);
const go = path => location.assign(path);
const href = p => `/praktiki/${p.slug}/`;
const session = {
  take() { try { const v = JSON.parse(sessionStorage.getItem(SEED) || 'null'); sessionStorage.removeItem(SEED); return v; } catch (err) { return null; } },
  put(v) { try { sessionStorage.setItem(SEED, JSON.stringify(v)); } catch (err) {} }
};
Object.assign(practiceEnv, {
  open(id, opts = {}) {
    const p = byId[id];
    if (!p) return;
    if (opts.seed) session.put({ id, seed: opts.seed });
    go(href(p));
  },
  has: id => !!byId[id] && !jget('vdoh-hidden', []).includes(id),
  recs(list) {
    const items = list.filter(([id]) => practiceEnv.has(id)).map(([id, why]) => ({ ...recInfo(byId[id]), href: href(byId[id]), why }));
    return items.length ? recItemsHTML(items) : '';
  },
  bind() {},
  help: () => go('/#help'),
  mine: go,
  tel: () => Array.isArray(run.tel) ? run.tel : []
});
savedIntros(go);
const seeded = session.take();
runPage({ flow, letter, wave, wheel, gps, draw, tasksort, values }, {
  base: id => byId[id],
  cover: p => p.nightSteps ? '' : p.ex ? `<img src="/img/warmup/cat-done.svg?v=${assetVersion()}" width="1000" height="1000" alt="">` : null,
  top: p => p.nightSteps ? `<div class="shuf-cat" aria-hidden="true">${HEAD_ICON.cat.replace('class="bp-ch bp-cat"', 'class="bp-ch bp-cat sleepy"')}</div>` : '',
  autostart(p) {
    if (!seeded || seeded.id !== p.id || typeof seeded.seed !== 'string' || !seeded.seed.trim()) return false;
    flowState.seed = seeded.seed.trim();
    return true;
  }
});
