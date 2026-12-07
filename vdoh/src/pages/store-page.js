import { $ } from '../app/core/dom.js';
import { jget, MINE_BLOCKS, mineKey, rawList } from '../app/core/storage.js';
import { INTRO_EXTRA, savedIntro } from '../app/practice/config.js';
import { practiceEnv } from '../app/practice/env.js';
import { recItemsHTML } from '../app/tests/chat.js';
import { voice } from '../app/runners/voice.js';
import { dump } from '../app/runners/dump.js';
import { bodymap } from '../app/runners/bodymap.js';
import { needs } from '../app/runners/needs.js';
import { compass } from '../app/runners/compass.js';
import { runPage } from './run-page.js';

const links = JSON.parse($('[data-practice]').dataset.run).links || {};
const go = path => location.assign(path);
Object.assign(practiceEnv, {
  open: id => { if (links[id]) go(links[id].href); },
  next(list) {
    const hidden = jget('vdoh-hidden', []);
    const recs = list.filter(([id]) => links[id] && !hidden.includes(id)).map(([id, why]) => ({ ...links[id], why }));
    return {
      html: recs.length ? `<h3 class="rec-h">Что может помочь дальше</h3>${recItemsHTML(recs)}` : '',
      bind() {}
    };
  }
});
for (const b of MINE_BLOCKS) if (mineKey[b.key]) INTRO_EXTRA[b.key] = () => rawList(mineKey[b.key]).length ? savedIntro(b, go) : null;
runPage({ voice, dump, bodymap, needs, compass });
