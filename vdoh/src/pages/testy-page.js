import { $, $$ } from '../app/core/dom.js';
import { fmtDate } from '../app/core/format.js';
import { TEST_LEADS } from '../data/test-leads.js';

const lastResult = key => {
  try {
    const all = JSON.parse(localStorage.getItem('vdoh-results') || '{}'), list = all && all[key];
    if (!Array.isArray(list)) return null;
    const ok = list.filter(x => x && typeof x === 'object').map(x => ({ t: +x.t || 0, v: +x.v })).filter(x => Number.isFinite(x.v));
    return ok.length ? ok[ok.length - 1] : null;
  } catch (err) { return null; }
};

const tabs = $('[data-ttabs]');
let tab = 'all';

function renderMarks() {
  $$('[data-result]').forEach(card => {
    $$('.tag.last', card).forEach(el => el.remove());
    const last = lastResult(card.dataset.result);
    if (!last) return;
    const tag = document.createElement('span');
    tag.className = 'tag last';
    tag.textContent = `было ${last.v}${card.dataset.of ? ` из ${card.dataset.of}` : ''}, ${fmtDate(last.t)}`;
    card.appendChild(tag);
  });
}

function renderTab() {
  $$('[data-ttab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ttab === tab)));
  $$('[data-kind]').forEach(li => { li.hidden = tab !== 'all' && li.dataset.kind !== tab; });
  $('#testsLead').textContent = tab === 'now' ? TEST_LEADS.now : tab === 'weeks' ? TEST_LEADS.weeks : TEST_LEADS.now + ' ' + TEST_LEADS.weeks;
}

if (tabs) {
  tabs.hidden = false;
  tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-ttab]');
    if (!b) return;
    tab = b.dataset.ttab;
    renderTab();
  });
  renderTab();
}
renderMarks();
addEventListener('pageshow', e => { if (e.persisted) renderMarks(); });
