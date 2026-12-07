import { $ } from './dom.js';
import { esc } from './format.js';
import { exFlow } from '../../data/steps.js';
import { exDesc } from '../../exercise-engine.js';
import { StartScreen } from '../../start-screen.js';

export const flowOf = p => p.modes ? exFlow(p.mode || 'full') : p.flow;
export const BREATH_WIDGET = `<svg class="warm-breath" viewBox="0 0 60000 72000" aria-hidden="true"><circle cx="45147" cy="15348" r="10662" fill="#DDE2FA"/><circle class="warm-breath-ring" cx="45147" cy="15348" r="12553" fill="none" stroke="#2B2A29" stroke-width="53" stroke-dasharray="529 265"/><circle data-breath-dot cx="45147" cy="15348" r="2679" fill="#2B44D6"/></svg>`;
export const modeNote = StartScreen.modeNote;
export const descHTML = text => exDesc(text).map(b => b.head ? `<p class="warm-pop-head">${esc(b.head)}</p>` : b.list ? `<ul>${b.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${esc(b.text).replace(/^(Почувствуй|Зачем):/, '<b>$1:</b>')}</p>`).join('');
export const assetVersion = () => (($('script[src*="js/data.js"]') || $('script[src*="-page.js"]'))?.getAttribute('src') || '').match(/[?&]v=(\d+)/)?.[1] || '';
