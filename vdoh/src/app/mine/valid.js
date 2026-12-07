import { RETIRED_IDS } from '../core/dom.js';
import { isObj } from '../core/storage.js';
import { ZONES } from '../runners/shared-body.js';
import { DUMP, dumpHas, GPS, TS, tsDraftValid, tsFind, tsMigrate } from '../runners/shared-tasks.js';
import { diaryNumber, diaryValidDate } from './dates.js';
import { byId } from '../../data/practices.js';
import { TESTS } from '../../data/tests.js';

export const mineImage = src => typeof src==='string' && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : '';
const storedNumber = x => (typeof x === 'number' || typeof x === 'string' && x.trim() !== '') && Number.isFinite(+x);
const storedStrings = x => Array.isArray(x) && x.every(v => typeof v === 'string');
const optionalField = (x, k, valid) => x[k] === undefined || valid(x[k]);
const validScores = a => Array.isArray(a) && a.length <= 5 && a.every(v => v === null || storedNumber(v) && +v >= 0 && +v <= 10);
function validDiaryValue(x) {
  return isObj(x) && ['n','ownFeeling','foodWater','sleepInput'].every(k => optionalField(x, k, v => typeof v === 'string')) &&
    optionalField(x, 'm', v => v === null || diaryNumber(v, -3, 3) && Number.isInteger(+v)) &&
    ['energy','waterAnswer','foodAnswer'].every(k => optionalField(x, k, v => v === null || diaryNumber(v, 0, 2) && Number.isInteger(+v))) &&
    optionalField(x, 's', v => v === null || diaryNumber(v, 0, 3) && Number.isInteger(+v)) &&
    optionalField(x, 'sleepHours', v => v === null || diaryNumber(v, 0, 24)) && optionalField(x, 'feelings', storedStrings);
}
export function validRecord(key, x) {
  if (!isObj(x)) return false;
  const time = optionalField(x, 't', storedNumber);
  if (key === 'vdoh-plan-hard' || key === 'vdoh-support') {
    const groups = key === 'vdoh-plan-hard' ? ['signs','self','people','pros','safe'] : ['people','places','acts','things'];
    return time && groups.every(k => optionalField(x, k, storedStrings)) && optionalField(x, 'why', v => typeof v === 'string');
  }
  if (key === 'vdoh-timeout') return time && ['signs', 'cool'].every(k => optionalField(x, k, storedStrings)) && ['main', 'phrase', 'after', 'signal', 'ya'].every(k => optionalField(x, k, v => typeof v === 'string')) && optionalField(x, 'mins', v => storedNumber(v) && +v >= 0);
  if (key === 'vdoh-evenings') return time && optionalField(x, 'done', storedStrings) && ['tomorrow', 'morning', 'day', 'kind'].every(k => optionalField(x, k, v => typeof v === 'string'));
  if (key === 'vdoh-notes') return typeof x.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(x.id) && typeof x.text === 'string';
  if (key === 'vdoh-future') return typeof x.text === 'string' && storedNumber(x.at) && storedNumber(x.t);
  if (key === 'vdoh-drawings') return storedNumber(x.t) && !!mineImage(x.img) && optionalField(x, 'n', v => typeof v === 'string' && v.length <= 40);
  if (key === 'vdoh-deferred') return typeof x.what === 'string' && storedNumber(x.until) && optionalField(x, 'sum', v => storedNumber(v) && +v >= 0);
  if (key === 'vdoh-letters') return typeof x.text === 'string' && typeof x.to === 'string' && storedNumber(x.t) && (x.line === undefined || typeof x.line === 'string');
  if (key === 'vdoh-grief') return typeof x.text === 'string' && storedNumber(x.t) && optionalField(x, 'who', v => typeof v === 'string') && optionalField(x, 'lt', v => typeof v === 'string');
  if (key === 'vdoh-bodymaps') return storedNumber(x.t) && isObj(x.m) && Object.entries(x.m).every(([z,v]) => Object.hasOwn(ZONES, z) && (typeof v === 'string' || (Array.isArray(v) && v.length > 0 && v.every(t => typeof t === 'string'))));
  if (key === 'vdoh-values') return storedNumber(x.t) && (x.v === undefined || x.v === 1 || validScores(x.v)) && optionalField(x,'r',validScores) && ['sphere','step','focus'].every(k => optionalField(x,k,v=>typeof v === 'string')) && optionalField(x,'vals',v=>Array.isArray(v) && v.length <= 5 && v.every(a => storedStrings(a) && a.length <= 2));
  if (key === 'vdoh-dumps') return storedNumber(x.t) && optionalField(x, 'o', v => storedNumber(v) && +v >= 0) && Array.isArray(x.items) && x.items.length <= DUMP.max && x.items.every(v => isObj(v) && typeof v.t === 'string' && optionalField(v, 's', e => typeof e === 'string') && (v.k !== undefined ? ['do', 'find', 'wait'].includes(v.k) && optionalField(v, 'first', e => e === true) && optionalField(v, 'w', e => dumpHas(DUMP.w, e)) : Number.isInteger(v.n) && v.n >= 0 && v.n < DUMP.max && DUMP.q.some(([id]) => id === v.q) && dumpHas(DUMP.u, v.u) && dumpHas(DUMP.i, v.i) && ['unknown', 'ways'].includes(v.a)));
  if (key === 'vdoh-orders') return storedNumber(x.t) && Array.isArray(x.items) && x.items.length >= 1 && x.items.length <= TS.max && x.items.every(v => isObj(v) && typeof v.t === 'string' && v.t.length <= 300 && [0, 1, 2, 3].includes(v.q) && !!tsFind(TS.imp, v.imp) && optionalField(v, 'u', e => !!tsFind(TS.urgency, e)) && optionalField(v, 'tm', e => !!tsFind(TS.time, e)) && optionalField(v, 'hot', e => typeof e === 'boolean') && optionalField(v, 's', e => storedStrings(e) && e.length <= 40) && optionalField(v, 'a', e => Array.isArray(e) && e.every(n => Number.isInteger(n) && n >= 1 && n <= TS.max)));
  if (key === 'vdoh-thoughts') return storedNumber(x.t) && ['sit','th','feel','bal'].every(k => optionalField(x,k,v=>typeof v === 'string')) && ['pro','con'].every(k=>optionalField(x,k,v=>typeof v==='string'||storedStrings(v))) && ['before','after','belief','belief2'].every(k=>optionalField(x,k,storedNumber)) && optionalField(x,'dist',storedStrings);
  return false;
}
export function validDraft(id, x) {
  if (!isObj(x) || !isObj(x.value)) return false;
  if (/^note-(?:new|[a-zA-Z0-9_-]+)$/.test(id)) return optionalField(x.value, 'text', v => typeof v === 'string') && optionalField(x.value, 'id', v => typeof v === 'string' && (!v || /^[a-zA-Z0-9_-]+$/.test(v)));
  if (id.startsWith('diary-')) return diaryValidDate(id.slice(6)) && validDiaryValue(x.value);
  if (id === 'tasksort') return tsDraftValid(tsMigrate(JSON.parse(JSON.stringify(x.value))));
  const keys = {plan_:'vdoh-plan-hard',support_:'vdoh-support'};
  return Object.hasOwn(keys, id) && validRecord(keys[id], x.value);
}
export function validStoredValue(key, value) {
  if (key === 'vdoh-drafts') return isObj(value) && Object.entries(value).every(([id,x]) => validDraft(id,x));
  if (key === 'vdoh-diary') return isObj(value) && Object.entries(value).every(([day,x]) => diaryValidDate(day) && validDiaryValue(x));
  if (key === 'vdoh-results') return isObj(value) && Object.entries(value).every(([id,a]) => (Object.hasOwn(TESTS,id) || id === 'needs') && Array.isArray(a) && a.every(x => isObj(x) && storedNumber(x.t) && storedNumber(x.v)));
  if (['vdoh-plan-hard','vdoh-support','vdoh-timeout'].includes(key)) return validRecord(key,value);
  if (['vdoh-fav','vdoh-hidden'].includes(key)) return storedStrings(value) && value.every(id => Object.hasOwn(byId,id) || RETIRED_IDS.includes(id));
  if (['vdoh-voice','vdoh-ifthen','vdoh-decisions'].includes(key)) return storedStrings(value);
  if (key === 'vdoh-gps') return storedStrings(value) && value.length <= GPS.max && new Set(value).size === value.length && value.every(id => GPS.priorities.some(([k]) => k === id));
  if (key === 'vdoh-fund') return storedNumber(value) && +value >= 0;
  if (key === 'vdoh-shuf') return isObj(value);
  if (key === 'vdoh-draw-colors') return Array.isArray(value) && value.length <= 3 && value.every(c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c));
  if (key === 'vdoh-draw-draft') return isObj(value) && storedNumber(value.t) && /^#[0-9a-f]{6}$/i.test(String(value.bg)) && !!mineImage(value.img);
  if (key === 'vdoh-cocoon') return isObj(value);
  if (key === 'vdoh-focus') return isObj(value);
  if (key === 'vdoh-shuf-seen') return storedStrings(value) && value.length <= 400;
  const arrays = ['vdoh-notes','vdoh-future','vdoh-dumps','vdoh-orders','vdoh-drawings','vdoh-deferred','vdoh-letters','vdoh-grief','vdoh-bodymaps','vdoh-values','vdoh-thoughts','vdoh-evenings'];
  return arrays.includes(key) && Array.isArray(value) && value.every(x => validRecord(key,x)) && (key !== 'vdoh-notes' || new Set(value.map(x => x.id)).size === value.length);
}
