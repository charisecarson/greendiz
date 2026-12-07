const vm = require('node:vm');
const ctx = vm.createContext({});
vm.runInContext(`${require('./data-source.cjs')()}\nthis.api = { PRACTICES, byId };`, ctx);
const idBySlug = Object.fromEntries(Array.from(ctx.api.PRACTICES).map(p => [p.slug, p.id]));
const idOf = el => { const m = (el.getAttribute('href') || '').match(/^\/praktiki\/([^/]+)\/$/); return m ? idBySlug[m[1]] : null; };
const hrefOf = id => `/praktiki/${ctx.api.byId[id].slug}/`;
module.exports = { idOf, hrefOf, idBySlug, CARD: 'a.pcard, a.tcard[href^="/praktiki/"]', PRACTICE_CARD: 'a.pcard' };
