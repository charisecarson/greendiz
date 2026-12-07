import { openHelpMore } from './menu.js';
import { goTests } from '../home/picker.js';

function openFromHash() {
  if (location.hash === '#help') openHelpMore();
  if (location.hash === '#tests') goTests();
}
openFromHash();
addEventListener('hashchange', openFromHash);
