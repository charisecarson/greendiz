import { $, $$ } from '../core/dom.js';
import { esc, fmtDate, minutesText } from '../core/format.js';
import { practiceURL } from '../catalog/cards.js';
import { testTab } from '../home/shelves.js';
import { Results } from './results.js';
import { testEnv } from './env.js';
import { GLYPH } from '../../data/catalog.js';
import { byId } from '../../data/practices.js';
import { CHECKUPS } from '../../data/steps.js';
import { TEST_GLYPH, TEST_ORDER, TESTS } from '../../data/tests.js';
import { TEST_LEADS } from '../../data/test-leads.js';

export function testShelfHTML() {
  return `<div class="seg ttabs" role="group" aria-label="Что проверить">
      <button type="button" data-ttab="all" aria-pressed="${testTab === 'all'}">Все</button>
      <button type="button" data-ttab="now" aria-pressed="${testTab === 'now'}">Прямо сейчас</button>
      <button type="button" data-ttab="weeks" aria-pressed="${testTab === 'weeks'}">Последние дни</button>
    </div><p class="sec-lead" id="testsLead"></p><ul class="tests" id="testList"></ul>
    <p class="tests-note">Тесты не ставят диагноз и не заменяют специалиста. Ответы считаются прямо в браузере и никуда не отправляются.</p>`;
}
export function renderTests() {
  const testList = $('#testList');
  if (!testList) return;
  $$('[data-ttab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ttab === testTab)));
  const lead = $('#testsLead');
  lead.textContent = testTab === 'now' ? TEST_LEADS.now : testTab === 'weeks' ? TEST_LEADS.weeks : TEST_LEADS.now + ' ' + TEST_LEADS.weeks;
  const checkups = testTab === 'weeks' ? '' : CHECKUPS.map(id => {
    const p = byId[id], last = id === 'needs' ? Results.last('needs') : null;
    return `<li><a class="tcard" href="${practiceURL(p)}">
        <svg class="glyph" viewBox="0 0 56 56" aria-hidden="true">${GLYPH[id]}</svg>
        <h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
        <span class="tcard-meta">${minutesText(p.min)}</span>
        ${last ? `<span class="tag last">было ${last.v} из 12, ${fmtDate(last.t)}</span>` : ''}</a></li>`;
  }).join('');
  const tests = testTab === 'now' ? '' : TEST_ORDER.map(k => {
    const T = TESTS[k], last = Results.last(k);
    return `<li><a class="tcard" href="/testy/${T.slug}/">
        <svg class="glyph" viewBox="0 0 76 76" aria-hidden="true">${TEST_GLYPH[k]}</svg>
        <h3>${esc(T.title)}</h3><p>${esc(T.blurb)}</p>
        <span class="tcard-meta">${esc(T.meta)}</span>
        ${last ? `<span class="tag last">было ${last.v}, ${fmtDate(last.t)}</span>` : ''}</a></li>`;
  }).join('');
  testList.innerHTML = checkups + tests;
}

testEnv.changed = renderTests;
