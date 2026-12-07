import { toast } from '../core/ui.js';
import { byId } from '../../data/practices.js';

export function idList(key, io) {
  let list = io.load();
  if (!Array.isArray(list)) list = [];
  list = list.filter(id => Object.hasOwn(byId, id));
  const subs = [];
  const read = () => {
    const raw = localStorage.getItem(key), values = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(values) || values.some(id => typeof id !== 'string')) throw Error();
    return values.filter(id => Object.hasOwn(byId, id));
  };
  const notify = () => subs.forEach(f => f());
  addEventListener('storage', e => { if (e.key !== null && e.key !== key) return; try { list = read(); notify(); } catch (error) { toast('Не удалось прочитать список. Прежние данные оставлены.'); } });
  const set = (id, add) => {
      if (!Object.hasOwn(byId, id)) return false;
      const commit = () => {
        let current; try { current = read(); } catch (error) { toast('Не удалось прочитать список. Прежние данные оставлены.'); return false; }
        const next = add ? [id, ...current.filter(x => x !== id)] : current.filter(x => x !== id);
        if (!io.save(next)) return false;
        list = next; notify(); return true;
      };
      if (navigator.locks?.request) return navigator.locks.request(`vdoh-list:${key}`, commit).catch(() => { toast('Не удалось сохранить изменение. Попробуй ещё раз.'); return false; });
      return commit();
  };
  return {
    has: id => list.includes(id) || (key === 'vdoh-hidden' && !!byId[id]?.draft),
    get list() { return list.slice(); },
    set,
    toggle(id) { return set(id, !list.includes(id)); },
    on(f) { subs.push(f); }
  };
}
export function afterListChange(result, done) {
  if (result?.then) result.then(ok => { if (ok) done(); });
  else if (result) done();
}
