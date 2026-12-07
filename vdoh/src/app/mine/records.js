import { jget, jset } from '../core/storage.js';
import { toast } from '../core/ui.js';

setTimeout(() => {
  const due = jget('vdoh-future', []).filter(x => x.at <= Date.now() && !x.seen);
  if (due.length) {
    jset('vdoh-future', jget('vdoh-future', []).map(x => x.at <= Date.now() ? { ...x, seen: true } : x));
    toast('Пришло письмо из прошлого — от тебя же.', { label: 'Прочитать', run: () => location.assign('/moe/saved/future_/') });
  }
}, 4200);
