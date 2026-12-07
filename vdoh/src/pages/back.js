const layers = [], after = [];
let skip = 0;
export function pushBack(name, close) {
  layers.push({ name, close });
  try { history.pushState({ vdohPage: name, vdohDepth: (+history.state?.vdohDepth || 1) + 1 }, '', location.href); } catch (e) {}
}
export function collapseHistory() {
  const state = history.state, depth = +state?.vdohDepth || 0;
  if (depth > 1) { history.go(1 - depth); return true; }
  if (state?.vdohEntry || state?.vdohPage) history.replaceState(null, '', location.href);
  return false;
}
export function dropBack(name, then) {
  const i = layers.map(l => l.name).lastIndexOf(name);
  if (i < 0) { if (then) then(); return; }
  layers.splice(i, 1);
  skip++;
  if (then) after.push(then);
  history.back();
}
addEventListener('popstate', () => {
  if (skip) {
    skip--;
    if (!skip) after.splice(0).forEach(f => f());
    return;
  }
  const top = layers.pop();
  if (top) top.close();
});
