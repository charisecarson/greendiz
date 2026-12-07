import { dropLayer, pushLayer } from './history.js';
import { popLayer } from './popup.js';

popLayer.push = close => pushLayer('pop', close);
popLayer.drop = then => dropLayer('pop', then);
