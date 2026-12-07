import { jget, jset } from './storage.js';
import { idList } from '../catalog/id-list.js';

const appList = key => idList(key, { load: () => jget(key, []), save: v => jset(key, v) });
export const Fav = appList('vdoh-fav');
export const Hidden = appList('vdoh-hidden');
