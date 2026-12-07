import { focusIntro, INTRO_EXTRA } from '../app/practice/config.js';
import { shuffle } from '../app/runners/shuffle.js';
import { butterfly } from '../app/runners/butterfly.js';
import { leaves } from '../app/runners/leaves.js';
import { steps } from '../app/runners/steps.js';
import { ground } from '../app/runners/ground.js';
import { jar } from '../app/runners/jar.js';
import { ret } from '../app/runners/ret.js';
import { pmr } from '../app/runners/pmr.js';
import { circle } from '../app/runners/circle.js';
import { focus } from '../app/runners/focus.js';
import { cocoon } from '../app/runners/cocoon.js';
import { runPage } from './run-page.js';

INTRO_EXTRA.focus_ = focusIntro(null);
runPage({ shuffle, butterfly, leaves, steps, ground, jar, ret, pmr, circle, focus, cocoon });
