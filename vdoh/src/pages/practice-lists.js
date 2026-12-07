const KEYS = { fav: 'vdoh-fav', hidden: 'vdoh-hidden' };
const read = key => {
  const value = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(value)) throw new Error('invalid list');
  return value.filter(x => typeof x === 'string');
};
export function practiceLists(id, onChange, onError) {
  const state = { fav: false, hidden: false, ok: false };
  const sync = () => {
    try {
      state.fav = read(KEYS.fav).includes(id); state.hidden = read(KEYS.hidden).includes(id);
      state.ok = true;
    } catch (err) { state.ok = false; }
    onChange(state);
  };
  const set = (name, add, done) => {
    const key = KEYS[name];
    const commit = () => {
      try {
        const values = read(key), raw = JSON.stringify(add ? [...values.filter(x => x !== id), id] : values.filter(x => x !== id));
        localStorage.setItem(key, raw);
        if (localStorage.getItem(key) !== raw) throw Error();
        sync();
        if (done) done();
      } catch (err) { sync(); onError(); }
    };
    if (navigator.locks?.request) return navigator.locks.request(`vdoh-list:${key}`, commit).catch(onError);
    commit();
  };
  addEventListener('storage', sync);
  return { state, sync, set, toggle: (name, done) => set(name, !state[name], done) };
}
