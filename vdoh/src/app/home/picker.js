import { scrollToId } from '../core/menu.js';
import { catalogEnv, pick } from '../catalog/env.js';
import { initCatalog, renderPick, renderShelves } from '../catalog/view.js';

export function goTests() {
  pick.active = false; renderPick();
  catalogEnv.shelf = 'tests'; renderShelves();
  scrollToId('practices', '#tab-tests');
}
catalogEnv.scrollToResults = () => scrollToId('practices');
initCatalog();
