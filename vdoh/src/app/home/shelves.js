import { $ } from '../core/dom.js';
import { Fav, Hidden } from '../core/lists.js';
import { renderTests, testShelfHTML } from '../tests/shelf.js';
import { catalogEnv } from '../catalog/env.js';
import { vib } from '../core/device.js';
import { CHECKUPS } from '../../data/steps.js';
import { TEST_ORDER } from '../../data/tests.js';

export let testTab = 'all';
catalogEnv.Fav = Fav;
catalogEnv.Hidden = Hidden;
catalogEnv.vib = vib;
catalogEnv.tests = { list: [...CHECKUPS, ...TEST_ORDER], html: () => testShelfHTML(), after: () => renderTests() };
$('#shelves').addEventListener('click', e => {
  const filter = e.target.closest('[data-ttab]');
  if (filter) { testTab = filter.dataset.ttab; renderTests(); }
});
