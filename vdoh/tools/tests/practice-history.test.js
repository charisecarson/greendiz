const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./helpers/practice-dom.cjs');
const mineHarness = require('./helpers/mine-dom.cjs');

const back = h => { h.history.back(); h.flush(); };
const forward = h => { h.history.forward(); h.flush(); };

test('system Back visits exercise steps and the description; Forward retains drafts', () => {
  const h = harness(); h.context.appTest.openPractice('dump'); h.flush();
  h.click('[data-launch]');
  h.input('#dumpField', 'First thought\nSecond thought'); h.click('#sheetBody [data-next]');
  assert(h.document.querySelector('#sheetBody .sl-in'));
  back(h);
  assert.equal(h.context.location.pathname, '/praktiki/vygruzit-mysli/');
  assert.equal(h.document.querySelector('#dumpField').value, 'First thought\nSecond thought');
  forward(h); assert(h.document.querySelector('#sheetBody .sl-in'));
  h.click('#sheetBody [data-skip]'); assert.equal(h.document.querySelector('.q-text').textContent, 'First thought');
  back(h); back(h); back(h);
  assert.equal(h.document.querySelector('#sheet').hidden, true);
  assert(h.document.querySelector('[data-launch]'));
  forward(h); assert(h.document.querySelector('#dumpField'));
});

test('all practices return from first running screen to description through real history', () => {
  for (const p of harness().context.appTest.practices) {
    const h = harness();
    h.context.appTest.openPractice(p.id, { start: true }); h.flush(); h.frame();
    back(h);
    assert(h.document.querySelector('[data-launch]'), p.id);
    assert.equal(h.document.querySelector('.practice-stage').hidden, true, p.id);
    assert.equal(h.context.location.pathname, '/praktiki/' + p.slug + '/', p.id);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('history restores unfinished fields and branches in flow practices', () => {
  const h = harness(); h.context.appTest.openPractice('thought', { start: true }); h.flush();
  h.input('#ff0', 'Situation\nSecond line'); h.click('#sheetBody [data-next]');
  h.input('#ff1', 'Unfinished'); back(h);
  assert.equal(h.document.querySelector('#ff0').value, 'Situation\nSecond line');
  forward(h); assert.equal(h.document.querySelector('#ff1').value, 'Unfinished');
  back(h); const length = h.stack.length; h.click('#sheetBody [data-next]');
  assert.equal(h.stack.length, length);
  assert.equal(h.document.querySelector('#ff1').value, 'Unfinished');
});

test('system Back cancels active timers and Forward restarts only the restored step', () => {
  const h = harness(); h.context.appTest.openPractice('focus', { start: true }); h.flush();
  h.input('#fTask', 'Task'); h.click('#sheetBody [data-go]'); h.timed();
  const detached = h.document.querySelector('.fscene'); back(h);
  assert.equal(h.document.querySelector('#fTask').value, 'Task');
  const old = detached.outerHTML; for (let i = 0; i < 4; i++) h.timed();
  assert.equal(detached.outerHTML, old);
  forward(h); h.timed(); assert(h.document.querySelector('[data-time]'));
  assert.equal(h.document.querySelectorAll('.fscene').length, 1);
});

test('system Back cancels a delayed answer without leaving the exercise', () => {
  const h = harness(), p = h.context.appTest.practices.find(p => p.slug === 'kompas-viny');
  h.context.appTest.openPractice(p.id, { start: true }); h.flush();
  h.click('#sheetBody [data-next]'); h.click('#sheetBody [data-a="0"]'); back(h); h.timed();
  assert(h.document.querySelector('#guiltField'));
  assert.equal(h.context.location.pathname, '/praktiki/kompas-viny/');
});

test('a multi-entry history jump restores the requested body reconnection step', () => {
  const h = harness(); h.context.appTest.openPractice('ret', { start: true }); h.flush();
  for (let i = 0; i < 4; i++) h.click('#sheetBody [data-next]');
  h.history.go(-3); h.flush();
  assert.equal(h.document.querySelector('.run-title').textContent, 'Согрей ладони');
  forward(h); assert.equal(h.document.querySelector('.run-title').textContent, 'Возьми предмет в руку');
});

test('in-place timed steps use history without advancing to another route', () => {
  const h = harness(), p = h.context.appTest.practices.find(p => p.type === 'steps');
  h.context.appTest.openPractice(p.id, { start: true }); h.flush();
  const first = h.document.querySelector('.run-title').textContent;
  h.click('#sheetBody [data-next]'); const second = h.document.querySelector('.run-title').textContent;
  assert.notEqual(second, first); back(h);
  assert.equal(h.document.querySelector('.run-title').textContent, first);
  forward(h); assert.equal(h.document.querySelector('.run-title').textContent, second);
});

test('Exit from a deep exercise returns to the description in one move and Forward can re-enter', () => {
  const h = harness(); h.context.appTest.openPractice('ret', { start: true }); h.flush();
  for (let i = 0; i < 4; i++) h.click('#sheetBody [data-next]');
  h.click('[data-practice-exit]'); h.flush();
  assert.equal(h.document.querySelector('#sheet').hidden, true);
  assert(h.document.querySelector('[data-launch]'));
  assert.equal(h.history.state, null);
  assert.equal(h.context.location.pathname, '/praktiki/' + h.context.appTest.practices.find(p => p.id === 'ret').slug + '/');
  forward(h); assert(h.document.querySelector('.run-title'));
});

test('Exit after going Back a step still lands on the description, not before the page', () => {
  const h = harness(); h.context.appTest.openPractice('ret', { start: true }); h.flush();
  for (let i = 0; i < 3; i++) h.click('#sheetBody [data-next]');
  back(h); back(h);
  h.click('[data-practice-exit]'); h.flush();
  assert.equal(h.document.querySelector('#sheet').hidden, true);
  assert(h.document.querySelector('[data-launch]'));
  assert.equal(h.history.state, null);
});

test('restoring a saved flow result through history does not save it a second time', () => {
  const h = harness(), p = h.context.appTest.practices.find(p => p.type === 'flow' && p.flow.some(x => x.save));
  assert(p); h.context.appTest.openPractice(p.id, { start: true }); h.flush();
  for (let step = 0; step < 60; step++) {
    const body = h.document.querySelector('#sheetBody');
    if (body.querySelector('[data-done]') && p.flow.some(x => x.save && h.store.has(x.save))) break;
    for (const field of body.querySelectorAll('input.field, textarea.field')) {
      if (!field.closest('[hidden]') && !field.value) h.input(field, 'Test');
    }
    for (const r of body.querySelectorAll('.sl-in')) if (r.closest('.sl.unset')) h.input(r, '5');
    const available = sel => [...body.querySelectorAll(sel)].find(b => !b.disabled && !b.closest('[hidden]'));
    const button = available('[data-save]') || available('[data-next], [data-done]') || available('.opt');
    assert(button, p.id); button.click(); h.flush(); h.timed(); h.frame();
  }
  const saved = p.flow.find(x => x.save && h.store.has(x.save)); assert(saved);
  const before = h.store.get(saved.save); back(h); forward(h);
  assert.equal(h.store.get(saved.save), before);
});

test('all flow routes can move Back and Forward between their screens and still complete', () => {
  for (const p of harness().context.appTest.practices.filter(p => p.type === 'flow')) {
    const h = harness();
    h.startPractice(p.id);
    let complete = false;
    for (let step = 0; step < 60; step++) {
      const body = h.document.querySelector('#sheetBody');
      if (body.querySelector('[data-again]') && body.querySelector('[data-fav]')) { complete = true; break; }
      for (const field of body.querySelectorAll('input.field, textarea.field')) {
        if (!field.closest('[hidden]') && !field.value) h.input(field, field.type === 'number' ? '5' : 'Test ' + field.id);
      }
      const depth = h.history.state.vdohDepth;
      for (const r of body.querySelectorAll('.sl-in')) if (r.closest('.sl.unset')) h.input(r, '5');
      const available = sel => [...body.querySelectorAll(sel)].find(b => !b.disabled && !b.closest('[hidden]'));
      const button = available('[data-save]') || available('[data-next], [data-done]') || available('.opt');
      assert(button, p.id); button.click(); h.flush(); h.timed(); h.frame();
      if (h.history.state.vdohDepth > depth) {
        const heading = h.document.querySelector('#sheetBody h2')?.textContent;
        back(h); forward(h);
        assert.equal(h.document.querySelector('#sheetBody h2')?.textContent, heading, p.id);
      }
      assert.deepEqual(h.errors, [], p.id);
    }
    assert(complete, p.id);
  }
});

test('a launched practice keeps its canonical route; Back from the first screen shows the description without a reload', () => {
  for (const id of ['dump', 'wave']) {
    const h = harness(); let reloads = 0;
    h.context.appTest.openPractice(id); h.flush();
    h.context.location.reload = () => { reloads++; };
    const path = h.context.location.pathname;
    h.click('[data-launch]');
    assert.equal(h.context.location.pathname, path, id);
    back(h);
    assert.equal(h.document.querySelector('#sheet').hidden, true, id);
    assert(h.document.querySelector('[data-launch]'), id);
    assert.equal(reloads, 0, id);
    assert.equal(h.context.location.pathname, path, id);
  }
  const h = harness(); h.context.appTest.openPractice('dump', { start: true }); h.flush();
  h.input('#dumpField', 'Direct entry'); h.click('#sheetBody [data-next]'); back(h);
  assert.equal(h.document.querySelector('#dumpField').value, 'Direct entry');
});

test('cocoon keeps its checklist and noise settings through Back and Forward', () => {
  const h = harness(); h.context.appTest.openPractice('cocoon', { start: true }); h.flush();
  h.click('#sheetBody .need'); h.click('#sheetBody [data-next]');
  h.click('#sheetBody [data-k] [data-v="brown"]');
  const mins = h.document.querySelector('#cocoonMins'); mins.value = '30'; mins.dispatchEvent(new h.document.defaultView.Event('change', { bubbles: true }));
  back(h); assert.equal(h.document.querySelector('#sheetBody .need').getAttribute('aria-pressed'), 'true');
  forward(h);
  assert.equal(h.document.querySelector('[data-k] [data-v="brown"]').getAttribute('aria-pressed'), 'true');
  assert.equal(h.document.querySelector('#cocoonMins').value, '30');
});


test('Exit returns every practice to its description and stops its running screen', () => {
  for (const p of harness().context.appTest.practices.filter(p => p.type !== 'breath')) {
    const h = harness();
    h.startPractice(p.id); h.frame();
    const row = h.document.querySelector('.practice-back-row');
    assert(row.querySelector('[data-practice-back] svg'), p.id);
    assert.equal(row.querySelector('[data-practice-exit]').textContent, 'Выход', p.id);
    h.click('[data-practice-exit]');
    assert.equal(h.document.querySelector('#sheet').hidden, true, p.id);
    assert(h.document.querySelector('[data-launch]'), p.id);
    h.timed(); h.frame();
    assert.equal(h.document.querySelector('#sheetBody').innerHTML, '', p.id);
    assert.deepEqual(h.errors, [], p.id);
  }
});

test('Mine opens practices as their pages; Exit from a later step keeps stored data', () => {
  const storage = { 'vdoh-thoughts': '[{"t":123,"txt":"Saved"}]' };
  const mine = mineHarness({ storage });
  const links = [...mine.document.querySelectorAll('.mine-nav')];
  assert.equal(links.at(-2).querySelector('b').textContent, 'Избранное');
  assert.equal(links.at(-1).querySelector('b').textContent, 'Управление данными');
  mine.click('[data-moe="/moe/saved/"]'); mine.click('[data-moe="/moe/saved/thoughts/"]');
  assert.equal([...mine.document.querySelectorAll('#minePage a.btn')].at(-1).getAttribute('href'), '/praktiki/razbor-mysli/');
  assert.equal(mine.document.querySelector('#sheet'), null);
  const h = harness({ storage });
  h.context.appTest.openPractice('dump', { start: true }); h.flush();
  h.input('#dumpField', 'Draft'); h.click('[data-next]'); h.click('[data-practice-exit]');
  assert.equal(h.document.querySelector('#sheet').hidden, true);
  assert.equal(h.store.get('vdoh-thoughts'), storage['vdoh-thoughts']);
  assert.deepEqual(h.errors, []);
});

test('the first answer of a test gives its own history step and Back removes it', () => {
  const h = harness(); h.context.appTest.openTest('anxiety'); h.timed();
  const before = h.stack.length;
  h.click('#sheetBody [data-ans] [data-v="0"]'); h.timed();
  assert.equal(h.stack.length, before + 1);
  back(h);
  assert.equal(h.document.querySelectorAll('#sheetBody .msg.me').length, 0);
  assert(h.document.querySelector('#sheetBody [data-ans] [data-v]'));
});
