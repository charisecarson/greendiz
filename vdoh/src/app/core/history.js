const layers = [];
let skipPops = 0;
const afterPop = [];
let entry = 0;
export function pushLayer(name, close, url) {
  layers.push({ name, close });
  try { history.pushState({ vdoh: name, vdohEntry: ++entry }, '', url || location.href); } catch (e) {}
}
export function dropLayer(name, then) {
  const i = layers.map(l => l.name).lastIndexOf(name);
  if (i < 0) { if (then) then(); return; }
  layers.splice(i, 1);
  skipPops++;
  if (then) afterPop.push(then);
  history.back();
}
addEventListener('popstate', () => {
  if (skipPops) {
    skipPops--;
    if (!skipPops) afterPop.splice(0).forEach(f => f());
    return;
  }
  const top = layers.pop();
  if (top) top.close();
});
