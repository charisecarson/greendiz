import { $, $$, store } from '../core/dom.js';
import { BROKEN, isObj, jget, jraw, MINE_BLOCKS, mineKey, mineSave, rawList, safe } from '../core/storage.js';
import { esc, plural } from '../core/format.js';
import { toast } from '../core/ui.js';
import { askConfirm, CLOSE_ICO } from '../core/popup.js';
import { ICON } from '../core/icons.js';
import { figureSVG, ZONES } from '../runners/shared-body.js';
import { DUMP, dumpItem, dumpLabel, dumpPlate, tsCards, tsFromRecord, tsMatrix } from '../runners/shared-tasks.js';
import { Results } from '../tests/results.js';
import { burnPaper, mineButton, mineCount, mineDate, mineDrawing, paperHTML, planHTML, timeoutPlanHTML, valuesCompass } from './kit.js';
import { mineImage, validDraft, validRecord } from './valid.js';
import { mine, mineViews } from './state.js';
import { goPraktiki, Hidden, mineAway, mineBack, mineDelete, mineDeleteMaterial, mineGo, mineGroups, mineLaunch, mineLink, mineText, mineTransaction, supportGroups, vdohKeys } from './base.js';
import { mineImport } from './import.js';
import { bindDiary, Diary, diaryHTML } from './diary.js';
import { diaryLabel, diaryValidDate, diaryWeekday } from './dates.js';
import { byId } from '../../data/practices.js';
import { levelBy, TESTS } from '../../data/tests.js';

export function renderMine(host) {
  const parts = mine.path.replace(/^\/moe\//, '').split('/').filter(Boolean);
  const page = parts[0] || '', group = parts[1], ref = parts[2], mode = parts[3];
  const view = mineViews.get(history.state?.moeId) || {};
  let title = 'Моё', lead = '', html = '', back = page ? '/moe/' : '';
  const actions = [];
  const bind = (selector, fn) => actions.push([selector, fn]);
  const empty = (t, d, action) => `<div class="mine-empty"><h2>${t}</h2><p class="sh-lead">${d}</p>${action}</div>`;
  const dated = x => `<p class="saved-date">${mineDate(x?.t)}</p>`;
  const add = (pid, text) => mineLaunch(pid, text);
  if (!page) {
    html = `<p class="mine-private"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></svg>Хранится только на этом устройстве</p><nav aria-label="Личные разделы">` +
      mineLink('/moe/diary/', 'Дневник настроения', 'Записи о твоём состоянии', 'diary') +
      mineLink('/moe/history/', 'История', 'Результаты тестов', 'history') +
      mineLink('/moe/saved/', 'Сохранённое', 'Письма, планы и находки из практик', 'saved') +
      mineLink('/moe/notes/', 'Заметки', 'Твои личные записи', 'notes') +
      mineLink('/praktiki/', 'Избранное', 'Перейти к практикам', 'favorites', '', 'data-go-shelf="fav"') +
      mineLink('/moe/data/', 'Управление данными', 'Перенос и удаление данных', 'data') + '</nav>';
  } else if (page === 'diary') {
    title = group === 'history' ? 'Все записи' : group === 'new' ? 'Новая запись' : ref === 'edit' ? (Diary.all()[group] ? 'Редактирование записи' : 'Новая запись') : diaryValidDate(group) ? `${diaryLabel(group)}, ${diaryWeekday(group)}` : group ? 'Запись' : 'Дневник';
    back = group ? '/moe/diary/' : '/moe/';
    html = `<div data-diary${!group ? ' class="diary-home"' : ''}>${safe(() => diaryHTML(group, ref, view), BROKEN)}</div>`;
  } else if (page === 'history') {
    title = 'История';
    const all = Results.all(), keys = Object.keys(all).filter(k => all[k].length && (Object.hasOwn(TESTS, k) || k === 'needs')).sort((a, b) => Math.max(...all[b].map(x => x.t)) - Math.max(...all[a].map(x => x.t)));
    const testTitle = k => TESTS[k]?.title || 'Чекап потребностей';
    const interpretation = (k, x) => TESTS[k] ? levelBy(TESTS[k].levels, x.v) : { title: `${x.v} из 12 в порядке`, text: 'Сохранён итоговый балл чекапа потребностей.' };
    const result = (k, x) => { const level = interpretation(k, x); return `<p class="sh-note">${esc(TESTS[k]?.horizon || 'На момент прохождения')}</p>${dated(x)}<p class="mine-score">${esc(x.v)} <span>балл</span></p><h2>${esc(level.title)}</h2>${mineText(level.text)}${level.care ? mineText(level.care) : ''}`; };
    if (group && Object.hasOwn(all, group) && (Object.hasOwn(TESTS, group) || group === 'needs') && all[group]?.length) {
      title = testTitle(group); back = '/moe/history/';
      const list = all[group];
      if (ref === 'compare' && list.length > 1) {
        title = 'Сравнение'; lead = testTitle(group);
        html = `<p class="sh-note">Сравниваются результаты одного теста. Дата и балл сохранены; расшифровка восстановлена по текущему тексту теста.</p><div class="mine-compare">${[0, 1].map((n) => `<label>${n ? 'Позже' : 'Раньше'}<select class="field" data-compare="${n}">${list.map((x, i) => `<option value="${i}" ${i === list.length - 2 + n ? 'selected' : ''}>${mineDate(x.t)} · ${x.v}</option>`).join('')}</select></label>`).join('')}</div><div data-comparison></div>`;
        bind('[data-compare]', () => {
          const selects = $$('[data-compare]', host), a = +selects[0].value, b = +selects[1].value;
          selects.forEach((s, i) => $$('option', s).forEach(o => { o.disabled = +o.value === +(selects[1 - i].value); }));
          if (a === b) { $('[data-comparison]', host).textContent = 'Выбери разные результаты.'; return; }
          const [early, late] = [list[a], list[b]].sort((x, y) => x.t - y.t), diff = late.v - early.v;
          $('[data-comparison]', host).innerHTML = `<div class="mine-compare"><section>${result(group, early)}</section><section>${result(group, late)}</section></div><p class="mine-delta">${diff ? `Балл ${diff > 0 ? 'вырос' : 'снизился'} на ${Math.abs(diff)}` : 'Балл не изменился'}</p><p class="sh-note">Это изменение результатов теста. Оно само по себе не говорит об улучшении или ухудшении здоровья.</p>`;
        });
      } else {
        const x = list.find((x, i) => mineRecordRef(x, i) === ref);
        html = x ? result(group, x) + '<p class="sh-note">Расшифровка восстановлена по текущему тексту теста. Ответы на вопросы не сохранены.</p>' + (TESTS[group] ? mineAway(`/testy/${TESTS[group].slug}/`, 'Пройти ещё раз') : add('needs', 'Пройти ещё раз')) : empty('Результат не найден', 'Возможно, он был удалён.', mineAway('/moe/history/', 'В историю'));
      }
    } else if (keys.length) {
      html = keys.map(k => { const list = all[k].map((x, i) => ({ x, i })).sort((a, b) => b.x.t - a.x.t); return `<section class="mine-history-group"><h2>${esc(testTitle(k))}</h2>${list.slice(0, 3).map(({x, i}) => mineLink(`/moe/history/${k}/${mineRecordRef(x, i)}/`, interpretation(k, x).title, `${mineDate(x.t)} · ${x.v} балл`, 'needs')).join('')}${list.length > 3 ? `<details data-history="${k}" ${view.open?.includes(k) ? 'open' : ''}><summary>Все результаты (${list.length})</summary>${list.slice(3).map(({x, i}) => mineLink(`/moe/history/${k}/${mineRecordRef(x, i)}/`, interpretation(k, x).title, `${mineDate(x.t)} · ${x.v} балл`, 'needs')).join('')}</details>` : ''}${list.length > 1 ? mineLink(`/moe/history/${k}/compare/`, 'Сравнить результаты', '', 'needs') : ''}</section>`; }).join('');
    } else html = empty('Пока нет результатов', 'Здесь появятся результаты пройденных тестов.', mineAway('/testy/', 'Перейти к тестам'));
  } else if (page === 'saved') {
    title = 'Сохранённое';
    const block = MINE_BLOCKS.find(b => b.key === group);
    if (!group) {
      const blocks = MINE_BLOCKS.filter(b => mineCount(b) > 0 || (b.key === 'wave' && jget('vdoh-fund', 0)));
      html = blocks.map(b => mineLink(`/moe/saved/${b.key}/`, b.key === 'letter' ? 'Сохранённые письма' : b.key === 'plan_' ? 'План на трудные дни' : b.t, '', b.pid, mineCount(b))).join('');
      if (jget('vdoh-deferred', []).some(x => !+x.sum)) html += mineLink('/moe/saved/tasks/', 'Отложенные дела', '', 'one', jget('vdoh-deferred', []).filter(x => !+x.sum).length);
      if (!html) html = empty('Пока нет сохранённого', 'Материалы из практик будут ждать тебя здесь.', mineAway('/praktiki/', 'К практикам'));
    } else if (block || group === 'tasks') {
      const b = block ? { ...block, pid: block.pid } : { key: 'tasks', pid: 'wave', t: 'Отложенные дела' }, key = mineKey[group] || 'vdoh-deferred';
      title = group === 'letter' ? 'Сохранённые письма' : group === 'plan_' ? 'План на трудные дни' : b.t;
      back = '/moe/saved/';
      if (group === 'timeout_') {
        const material = jraw(key, null);
        if (material !== null && !validRecord(key, material)) {
          html = BROKEN + mineButton('data-delete-material', 'Удалить повреждённый материал');
          bind('[data-delete-material]', () => mineDeleteMaterial(key));
        } else if (material) {
          lead = `Сохранено ${mineDate(material.t)}`;
          html = timeoutPlanHTML(material) + add(b.pid, 'Составить заново') + mineButton('data-delete-plan', 'Удалить план');
          bind('[data-delete-plan]', () => mineDeleteMaterial(key, 'Удалить этот план?'));
        } else html = empty('Пока нет плана', 'Составь его в практике «Тайм-аут».', add(b.pid, 'Открыть практику'));
      } else if (['plan_', 'support_'].includes(group)) {
        const material = jraw(key, null), draft = jget('vdoh-drafts', {})[group];
        if (material !== null && !validRecord(key, material)) {
          html = BROKEN + mineButton('data-delete-material', 'Удалить повреждённый материал');
          bind('[data-delete-material]', () => mineDeleteMaterial(key));
        } else if (ref === 'edit') {
          title = group === 'support_' ? 'Изменить карту' : 'Изменить план'; back = `/moe/saved/${group}/`;
          html = draft && !validDraft(group, draft) ? BROKEN + mineButton(`data-discard-draft="${group}"`, 'Удалить повреждённый черновик') : mineEditor(group, key, material || {}, draft, actions);
        } else if (material) {
          lead = `Сохранено ${mineDate(material.t)}`;
          if (group === 'plan_') html = planHTML(material).replace(/<div class="plan-part"><h3>Если совсем тяжело[\s\S]*?<\/div>/, '') + mineButton('data-share-plan', 'Поделиться планом');
          else html = Object.entries(supportGroups).map(([k, t]) => material[k]?.filter(Boolean).length ? `<section class="mine-part"><h2>${t}</h2><ul>${material[k].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '').join('');
          html += mineLink(`/moe/saved/${group}/edit/`, group === 'support_' ? 'Изменить карту' : 'Изменить план', '', b.pid);
          if (draft) html += mineDraftBanner(group, `/moe/saved/${group}/edit/`);
          bind('[data-share-plan]', () => sharePlan(material));
        } else html = empty('Пока нет записи', 'Создай материал в практике.', add(b.pid, 'Открыть практику'));
      } else {
        const list = rawList(key), entries = list.map((x, i) => ({x, i})).filter(({x}) => !validRecord(key,x) || (group === 'wave' ? +x.sum > 0 : group === 'tasks' ? !+x.sum : true));
        entries.sort((a, c) => ['future_', 'wave', 'tasks'].includes(group) ? ((+(a.x?.at || a.x?.until) > Date.now()) - (+(c.x?.at || c.x?.until) > Date.now()) || +(a.x?.at || a.x?.until) - +(c.x?.at || c.x?.until)) : +(c.x?.t || 0) - +(a.x?.t || 0));
        const selected = entries.find(({x, i}) => mineRecordRef(x, i) === ref);
        if (ref) {
          back = `/moe/saved/${group}/`;
          if (!selected) html = '<p class="sh-lead">Запись не найдена.</p>';
          else {
            const {x, i} = selected; lead = isObj(x) ? mineDate(x.t) : '';
            if (!validRecord(key, x)) html = BROKEN + mineButton(`data-delete="${i}"`, 'Удалить повреждённую запись');
            else if (group === 'future_') {
              title = x.at <= Date.now() ? 'Письмо себе' : 'Запечатанное письмо';
              html = `<p class="sh-lead">Открытие ${mineDate(x.at)}</p>${x.at <= Date.now() ? mineText(x.text) + mineButton(`data-delete="${i}"`, 'Удалить письмо') : '<p class="sh-note">До даты открытия текст письма скрыт.</p>'}`;
            } else if (group === 'dump_') {
              title = 'Выгрузка мыслей';
              const rows = x.items || [], legacy = rows.some(v => v.q), fi = rows.find(v => v.first);
              if (legacy) html = DUMP.q.map(([q, name, sub]) => rows.some(v => v.q === q) ? `<section class="mine-part"><h2>${name} <small>${sub}</small></h2><ol class="ts-list">${rows.filter(v => v.q === q).map(v => dumpItem(v)).join('')}</ol></section>` : '').join('');
              else html = (fi ? `<div class="tr-card tr-now dm-first"><h3>Начни с этого · ${esc(dumpLabel(DUMP.w, fi.w).toLowerCase())}</h3><p>${esc(fi.s || fi.t)}</p>${fi.s ? `<small>Из мысли: «${esc(fi.t)}»</small>` : ''}</div>` : '') + DUMP.k.map(([k, name]) => { const list = rows.filter(v => v.k === k); return list.length ? dumpPlate(k, name, list) : ''; }).join('');
              html += (+x.o ? `<p class="sh-note">Отпущено (не сохранено): ${+x.o}.</p>` : '') + mineButton(`data-delete="${i}"`, 'Удалить');
            } else if (group === 'order_') {
              title = 'Список дел';
              const rows = x.items.map(tsFromRecord);
              html = `<h2 class="mini-h">Порядок действий</h2>${tsCards(rows.filter(r => !r.later))}${rows.some(r => r.later) ? `<h2 class="mini-h">Можно отложить</h2>${tsCards(rows.filter(r => r.later))}` : ''}<h2 class="mini-h">Матрица дел</h2>${tsMatrix(rows)}` + mineButton(`data-delete="${i}"`, 'Удалить');
            } else if (group === 'draw_') html = (typeof x.n === 'string' && x.n ? `<h2>${esc(x.n)}</h2>` : '') + mineDrawing(x) + `<a class="btn btn-primary btn-wide" href="${mineImage(x.img)}" download="vdoh-drawing-${+x.t || 0}.jpg">Сохранить на устройство</a>` + mineButton(`data-delete="${i}"`, 'Удалить рисунок');
            else if (group === 'letter') {
              title = x.to || 'Письмо';
              html = `<div class="paper lp paper-mine" data-paper><div class="lp-ruled lp-body">${paperHTML(x.text, x.line)}</div></div>` + mineButton(`data-burn="${i}"`, 'Сжечь', true) + mineButton(`data-delete="${i}"`, 'Удалить письмо');
            }
            else if (group === 'grief_') {
              title = x.who || 'Письмо';
              html = mineText(x.text) + mineButton(`data-delete="${i}"`, 'Удалить письмо');
            }
            else if (group === 'thoughts') html = [['sit','Ситуация'],['th','Мысль'],['feel','Чувство'],['before','Сила чувства до'],['after','Сила чувства после'],['belief','Вера в мысль до'],['dist','Шаблоны мышления'],['pro','Факты за'],['con','Факты против'],['bal','Взвешенный взгляд'],['belief2','Вера в мысль после']].map(([k,t]) => x[k] !== undefined && x[k] !== '' && !(Array.isArray(x[k]) && !x[k].length) ? `<section class="mine-part"><h2>${t}</h2>${mineText(Array.isArray(x[k]) ? x[k].join('\n') : x[k])}</section>` : '').join('') + mineButton(`data-delete="${i}"`, 'Удалить');
            else if (group === 'bodymap') html = `<div class="mine-bodymaps">${[false,true].map(back => figureSVG({back,zones:Object.keys(x.m || {})}).replace(/class="zone"/g, 'class="zone marked"').replace(/ role="button" tabindex="0" aria-label="[^"]*"/g,'')).join('')}</div>` + Object.entries(x.m || {}).map(([z,t]) => mineText(`${ZONES[z]?.n || z} — ${[].concat(t).join(', ')}`)).join('') + mineButton(`data-delete="${i}"`, 'Удалить');
            else if (group === 'values') html = `<h2>${esc(x.focus || x.sphere || 'Без фокуса')}</h2>${x.focus && x.sphere ? `<p class="saved-date">${esc(x.sphere)}</p>` : ''}${mineText(x.step || 'Шаг не указан')}${mineRadar(x)}` + mineButton(`data-delete="${i}"`, 'Удалить');
            else html = mineText(JSON.stringify(x));
            bind('[data-delete]', () => mineDelete(key, i, true, () => mineBack(back)));
            bind('[data-burn]', () => {
              const paper = $('[data-paper]', host); if (!paper) return;
              $$('[data-burn], [data-delete]', host).forEach(b => { b.hidden = true; });
              setTimeout(() => {
                const list = rawList(key); if (!isObj(list[i]) || list[i].t !== x.t) return;
                mineDelete(key, i, false, () => mineBack(back));
              }, burnPaper(paper));
            });
          }
        } else {
          if (group === 'future_') lead = 'Твои письма себе. До даты открытия текст письма скрыт.';
          if (group === 'wave') html += `<p class="mine-score">${jget('vdoh-fund', 0).toLocaleString('ru-RU')} ₽</p><p class="sh-note">Сумма покупок, от которых ты отказалась</p>`;
          if (group === 'draw_') html += `<div class="mine-gallery">${entries.map(({x,i}) => `<a href="/moe/saved/${group}/${mineRecordRef(x,i)}/" data-moe="/moe/saved/${group}/${mineRecordRef(x,i)}/">${validRecord(key,x) ? mineDrawing(x) : BROKEN}<small>${validRecord(key,x) && x.n ? esc(x.n) + ' · ' : ''}${mineDate(x?.t)}</small></a>`).join('')}</div>`;
          else if (['voice','ifthen_','decision_','wave','tasks','evening_'].includes(group)) {
            html += `<div data-good-list>${entries.map(({x,i}) => {
              if (['vdoh-voice','vdoh-ifthen','vdoh-decisions'].includes(key) ? typeof x !== 'string' : !validRecord(key,x)) return `<section class="mine-part">${BROKEN}${mineButton(`data-remove="${i}"`, 'Удалить повреждённую запись')}</section>`;
              if (group === 'voice' || group === 'ifthen_' || group === 'decision_') return `<section class="mine-part">${mineText(x)}<button class="link-btn" data-copy-phrase="${i}">Скопировать</button> <button class="link-btn" data-remove="${i}">Удалить</button></section>`;
              if (group === 'evening_') return `<section class="mine-part"><p class="saved-date">${mineDate(x?.t)}${x.day ? ' · ' + esc(x.day) : ''}</p>${(x.done || []).map(mineText).join('')}${x.tomorrow ? `<h2>Завтра</h2>${mineText(x.tomorrow)}` : ''}${x.morning ? `<h2>Утром</h2>${mineText(x.morning)}` : ''}${x.kind ? `<h2>Доброе слово себе</h2>${mineText(x.kind)}` : ''}<button class="link-btn" data-remove="${i}">Удалить запись</button></section>`;
              return `<section class="mine-part"><h2>${esc(x.what || 'Отложенное дело')}</h2>${group === 'wave' ? `<p>${+x.sum} ₽</p>` : ''}<p class="saved-date">Окончание паузы ${mineDate(x.until)}</p>${x.until <= Date.now() ? `<div class="mine-equal">${mineButton(`data-purchase="${i}" data-skip="0"`, 'Всё ещё нужно')}${mineButton(`data-purchase="${i}" data-skip="1"`, 'Уже не нужно')}</div>` : ''}</section>`;
            }).join('')}</div>`;
            bind('[data-copy-phrase]', el => { navigator.clipboard?.writeText(list[+el.dataset.copyPhrase]).then(() => toast('Скопировано.'), () => toast('Не получилось скопировать.')); });
            bind('[data-remove]', el => mineDelete(key, +el.dataset.remove));
            bind('[data-purchase]', el => {
              const current = jget(key, []), index = +el.dataset.purchase, item = current[index], fund = jget('vdoh-fund',0); if (!item) return;
              current.splice(index,1); const change = el.dataset.skip === '1' ? (+item.sum || 0) : 0;
              if (!mineTransaction({[key]:JSON.stringify(current),'vdoh-fund':JSON.stringify(fund+change)})) return;
              renderMine(host); toast('Отмечено.', {label:'Отменить',run:()=>{ const now=jget(key,[]); now.splice(Math.min(index,now.length),0,item); if(mineTransaction({[key]:JSON.stringify(now),'vdoh-fund':JSON.stringify(jget('vdoh-fund',0)-change)})) renderMine(host); }});
            });
          } else html += entries.map(({x,i}) => validRecord(key,x) ? mineLink(`/moe/saved/${group}/${mineRecordRef(x,i)}/`, group === 'future_' ? `Написано ${mineDate(x.t)}` : group === 'letter' ? x.to || 'Письмо' : group === 'grief_' ? x.who || 'Письмо' : group === 'dump_' ? `Выгрузка · ${x.items.length} ${plural(x.items.length, ['мысль', 'мысли', 'мыслей'])}` : group === 'order_' ? `Список · ${x.items.length} ${plural(x.items.length, ['дело', 'дела', 'дел'])}` : group === 'thoughts' ? x.th : group === 'values' ? `${x.focus || x.sphere || 'Без фокуса'} · ${x.step || 'Шаг не указан'}` : group === 'bodymap' ? Object.entries(x.m || {}).map(([z,t]) => `${ZONES[z]?.n || z} — ${[].concat(t).join(', ')}`).join(', ') : 'Запись', group === 'future_' ? `${x.at <= Date.now() ? 'Можно вернуться' : 'Открытие'} · ${mineDate(x.at)}` : mineDate(x.t), b.pid) : mineLink(`/moe/saved/${group}/${mineRecordRef(x,i)}/`, 'Повреждённая запись', 'Открыть для удаления', b.pid)).join('');
          if (!entries.length && group !== 'wave') html += '<p class="sh-lead">Пока нет записей. Новая запись появится после сохранения в практике.</p>';
          html += add(b.pid, ({future_:'Написать ещё письмо',dump_:'Выгрузить ещё мысли',order_:'Разобрать новые дела',draw_:'Нарисовать ещё',thoughts:'Разобрать новую мысль',voice:'Добавить фразу',ifthen_:'Составить ещё план',decision_:'Решить ещё одну проблему',letter:'Написать ещё письмо',bodymap:'Создать новую карту',values:'Пройти ещё раз',wave:'Отложить ещё покупку'})[group] || 'Открыть практику');
        }
      }
    } else html = '<p>Такого раздела нет.</p>';
  } else if (page === 'notes') {
    title = 'Заметки'; const list = rawList('vdoh-notes'), note = list.find(x => validRecord('vdoh-notes',x) && x.id === group), draftId = `note-${group || 'new'}`;
    if (group === 'new' || ref === 'edit') {
      title = group === 'new' ? 'Новая заметка' : 'Изменить заметку'; back = note ? `/moe/notes/${note.id}/` : '/moe/notes/';
      const draft = jget('vdoh-drafts',{})[draftId];
      html = draft && !validDraft(draftId, draft) ? BROKEN + mineButton(`data-discard-draft="${draftId}"`, 'Удалить повреждённый черновик') : mineEditor(draftId, 'vdoh-notes', note || {}, draft, actions);
    } else if (note) {
      title = 'Заметка'; lead = `Изменено ${mineDate(note.updated || note.t)}`; back='/moe/notes/';
      html = mineText(note.text) + `<div class="mine-note-actions">${mineButton(`data-moe="/moe/notes/${note.id}/edit/" data-focus-key="/moe/notes/${note.id}/edit/"`, ICON.edit + 'Изменить')}${mineButton('data-delete-note', CLOSE_ICO + 'Удалить')}</div>`;
      const draft=jget('vdoh-drafts',{})[draftId]; if(draft) html+=mineDraftBanner(draftId,`/moe/notes/${note.id}/edit/`);
      bind('[data-delete-note]',()=>mineDelete('vdoh-notes',list.indexOf(note),true,()=>mineBack('/moe/notes/')));
    } else {
      html = list.length ? '<div class="mine-notes-list">' + list.slice().sort((a,b)=>(b?.updated || b?.t)-(a?.updated || a?.t)).map(x=>validRecord('vdoh-notes',x) ? mineLink(`/moe/notes/${x.id}/`,x.text,mineDate(x.updated || x.t),'notes') : BROKEN + mineButton(`data-remove-note="${list.indexOf(x)}"`, 'Удалить повреждённую заметку')).join('') + '</div>' : empty('Пока нет заметок','Здесь можно записать то, что хочется сохранить.',mineButton('data-new-note','Новая заметка',true));
      bind('[data-remove-note]', el => mineDelete('vdoh-notes', +el.dataset.removeNote, true));
      if(list.length) html+=mineButton('data-new-note','Новая заметка',true);
      if(jget('vdoh-drafts',{})['note-new']) html+=mineDraftBanner('note-new','/moe/notes/new/');
      bind('[data-new-note]',()=>mineGo('/moe/notes/new/'));
    }
  } else if (page === 'data') {
    title='Управление данными';
    html=`<p class="sh-lead">Данные хранятся в этом браузере на этом устройстве. Для переноса сохрани копию в файл. Другой человек с доступом к устройству может увидеть записи. Локальные данные не зашифрованы.</p>${mineButton('data-export','Сохранить в файл')}${mineButton('data-import','Загрузить из файла')}<input type="file" accept="application/json,.json" data-file hidden><section class="mine-part"><h2>Скрытые практики</h2>${Hidden.list.map(id=>byId[id] ? `<p>${esc(byId[id].title)} <button class="link-btn" data-unhide="${id}">Вернуть</button></p>` : '').join('') || '<p>Скрытых практик нет.</p>'}</section><section class="mine-part"><h2>Удалить все данные</h2><p class="sh-note">Удалятся записи, черновики, избранное и настройки «Вдоха». Можно сначала сохранить копию. История браузера останется.</p>${mineButton('data-wipe','Стереть все данные «Вдоха»')}</section>`;
    bind('[data-export]',mineExport); bind('[data-import]',()=>$('[data-file]',host).click());
    bind('[data-wipe]',async()=>{if(!await askConfirm('Стереть все данные «Вдоха» навсегда? Если нужна копия, нажми «Отмена» и сохрани в файл.','Стереть всё'))return;
      try {for(const k of vdohKeys()) {localStorage.removeItem(k);if(localStorage.getItem(k)!==null)throw Error();} if(typeof sessionStorage!=='undefined')for(let i=sessionStorage.length-1;i>=0;i--){const k=sessionStorage.key(i);if(k?.startsWith('vdoh-'))sessionStorage.removeItem(k);} if(window.caches) for(const k of await caches.keys())if(/^vdoh-/.test(k))await caches.delete(k); if(navigator.serviceWorker)for(const r of await navigator.serviceWorker.getRegistrations())if(new URL(r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || location.origin).pathname==='/sw.js')await r.unregister(); toast('Данные «Вдоха» удалены.'); location.replace('/moe/');}catch(e){toast('Не удалось полностью удалить данные. Попробуй ещё раз.');}});
  } else html='<p class="sh-lead">Такого раздела нет.</p>';
  const diarySurface = page === 'diary' && group && group !== 'history';
  host.innerHTML=`<div class="screen mine-screen">${back ? `<button type="button" class="mine-back" data-mine-back="${back}">${ICON.prev}Назад</button>` : ''}${diarySurface ? '<section class="diary-entry-screen">' : ''}<h1 class="sh-h" data-focus>${esc(title)}</h1>${lead ? `<p class="${page === 'notes' ? 'saved-date' : 'sh-lead'}">${esc(lead)}</p>` : ''}${html}${diarySurface ? '</section>' : ''}</div>`;
  $$('button[data-moe]',host).forEach(el=>el.addEventListener('click',()=>mineGo(el.dataset.moe)));
  $$('[data-go-shelf]',host).forEach(el=>el.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();goPraktiki({shelf:el.dataset.goShelf});}));
  $$('[data-mine-back]',host).forEach(el=>el.addEventListener('click',()=>mineBack(el.dataset.mineBack)));
  $$('[data-discard-draft]',host).forEach(el=>el.addEventListener('click',()=>{const drafts=jget('vdoh-drafts',{});delete drafts[el.dataset.discardDraft];if(mineSave('vdoh-drafts',drafts))renderMine(host);}));
  for(const [selector,fn] of actions) $$(selector,host).forEach(el=>el.addEventListener(selector==='[data-compare]'?'change':'click',()=>fn(el)));
  const diary=$('[data-diary]',host);if(diary)bindDiary(diary,group,ref,view);
  if(page==='data') $('[data-file]',host).addEventListener('change',mineImport);
  if($('[data-compare]',host)) actions.find(([s])=>s==='[data-compare]')[1]();
  if($('[data-editor]',host)) mineBindEditor(host);
  if(view.y!==undefined) requestAnimationFrame(()=>{window.scrollTo({top:view.y,behavior:'instant'});if(view.focus)$$('[data-focus-key]',host).find(x=>x.dataset.focusKey===view.focus)?.focus({preventScroll:true});});
}
const mineRecordRef = (x,i) => {
  if (isObj(x) && typeof x.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(x.id)) return x.id;
  let hash = 2166136261;
  for (const c of JSON.stringify(isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k])=>k!=='seen')) : x)) { hash ^= c.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return `r${isObj(x) ? +x.t || +x.at || +x.until || 0 : 0}-${(hash >>> 0).toString(36)}`;
};
const VALUE_SPHERES = [['Отношения и близкие','Близкие'],['Работа или учёба','Дело'],['Забота о себе','Забота о себе'],['Отдых и увлечения','Отдых'],['Развитие и смыслы','Смыслы']];
const VALUE_SPHERES_OLD = ['Близкие','Работа и учёба','Здоровье','Отдых и радость','Рост и смыслы'];
function mineRadar(x) {
  const v = Array.isArray(x.r) ? x.r : Array.isArray(x.v) ? x.v : [], vals = Array.isArray(x.vals) ? x.vals : null, names = vals ? VALUE_SPHERES.map(a => a[0]) : VALUE_SPHERES_OLD, short = vals ? VALUE_SPHERES.map(a => a[1]) : VALUE_SPHERES_OLD;
  if (!v.length && !vals) return '';
  const rs = names.map((_, i) => v[i] === null || v[i] === undefined ? null : Math.max(0, Math.min(10, +v[i] || 0)));
  const rows = names.map((n, i) => `<li>${esc(n)}: ${rs[i] === null ? (vals && !(vals[i] || []).length ? 'Пропущено' : 'Без оценки') : rs[i] + ' из 10'}${vals && (vals[i] || []).length ? `<br><small>${esc(vals[i].join(' · '))}</small>` : ''}</li>`).join('');
  return valuesCompass(rs, short, vals ? names.indexOf(x.sphere) : -1, -1, true) + `<ul>${rows}</ul>`;
}

export const mineDraftBanner=(id,path)=>`<aside class="mine-draft"><p>Есть незавершённое редактирование.</p>${mineLink(path,'Продолжить редактирование','','letter')}<button class="link-btn" data-discard-draft="${id}">Удалить черновик</button></aside>`;
function mineEditor(id,key,material,draft,actions) {
  const value=draft?.value || JSON.parse(JSON.stringify(material));
  let fields='';
  if(key==='vdoh-notes')fields=`<textarea id="mineNote" class="field" aria-label="Текст заметки" data-note-text rows="10">${esc(value.text || '')}</textarea>`;
  else {
    const groups=id==='plan_' ? mineGroups : supportGroups;
    fields=Object.entries(groups).map(([k,t])=>`<section class="mine-part"><h2>${t}</h2>${k==='why' ? `<textarea class="field" data-editor-why rows="4">${esc(value.why || '')}</textarea>` : `<div data-editor-list="${k}">${(value[k] || []).map((x,i)=>mineEditorRow(k,x,i)).join('')}</div><button class="link-btn" data-editor-add="${k}">Добавить ${k==='items'?'дело':'пункт'}</button>`}</section>`).join('');
  }
  return `<div data-editor data-draft-id="${id}" data-save-key="${key}" data-material-id="${esc(material.id || '')}">${fields}<p class="sh-note" data-draft-status>Материал обновится только после сохранения.</p>${mineButton('data-editor-save',key==='vdoh-notes'?'Сохранить':'Сохранить изменения',true)}</div>`;
}
const mineEditorRow=(k,x,i)=>`<div class="mine-edit-row" data-editor-row data-done="${!!x?.done}" data-original="${i}"><input class="field" aria-label="${esc(k==='items'?'Дело':mineGroups[k] || supportGroups[k])}" value="${esc(isObj(x)?x.t:x)}"><button type="button" class="icon-btn" data-editor-remove aria-label="Удалить пункт">${CLOSE_ICO}</button></div>`;
function mineBindEditor(host) {
  const editor=$('[data-editor]',host),id=editor.dataset.draftId,key=editor.dataset.saveKey;
  const initial = jget('vdoh-drafts',{})[id]?.value || (key==='vdoh-notes' ? jget(key,[]).find(x=>x.id===editor.dataset.materialId) || {} : jget(key,{}));
  const noteField=$('[data-note-text]',editor), whyField=$('[data-editor-why]',editor);
  if(noteField)noteField.value=initial.text || '';if(whyField)whyField.value=initial.why || '';
  const read=()=>{if(key==='vdoh-notes')return {id:editor.dataset.materialId || '',text:$('[data-note-text]',editor).value};const material=jget(key,{}),v={...material};$$('[data-editor-list]',editor).forEach(box=>{v[box.dataset.editorList]=$$('[data-editor-row]',box).map(row=>box.dataset.editorList==='items'?{t:$('input',row).value,done:row.dataset.done==='true'}:$('input',row).value);});if($('[data-editor-why]',editor))v.why=$('[data-editor-why]',editor).value;return v;};
  const session = { kind: 'material', path: location.pathname, state: history.state, dirty: false };
  mine.editor = session;
  let persisted = JSON.stringify(read());
  const saveDraft=()=>{const value=read(),drafts=jget('vdoh-drafts',{});drafts[id]={v:1,t:Date.now(),value};const ok=mineSave('vdoh-drafts',drafts);if(ok)persisted=JSON.stringify(value);session.dirty=JSON.stringify(value)!==persisted;$('[data-draft-status]',editor).textContent=ok?'Черновик сохранён на этом устройстве. Материал ещё не изменён.':'Черновик не сохранён. Оставь этот экран открытым и попробуй ещё раз.';return ok;};
  editor.addEventListener('input',saveDraft);
  editor.addEventListener('click',e=>{const add=e.target.closest('[data-editor-add]'),remove=e.target.closest('[data-editor-remove]');if(add){const box=$$('[data-editor-list]',editor).find(x=>x.dataset.editorList===add.dataset.editorAdd);box.insertAdjacentHTML('beforeend',mineEditorRow(add.dataset.editorAdd,'',-1));$('input',box.lastElementChild).focus();saveDraft();}else if(remove){remove.closest('[data-editor-row]').remove();saveDraft();}});
  $('[data-editor-save]',editor).addEventListener('click',()=>{let v=read();if(key==='vdoh-notes'){if(!v.text.trim()){toast('Добавь текст. Пустая заметка не сохранена.');return;}const notes=jget(key,[]),i=notes.findIndex(x=>x.id===v.id),now=Date.now();v={...(i>=0?notes[i]:{}),...v,id:v.id || `n${now}-${Math.random().toString(36).slice(2,9)}`,v:1,source:'note',t:i>=0?notes[i].t:now,updated:now};if(i>=0)notes[i]=v;else notes.unshift(v);const drafts=jget('vdoh-drafts',{});delete drafts[id];if(!mineTransaction({[key]:JSON.stringify(notes),'vdoh-drafts':JSON.stringify(drafts)}))return;mine.editor=null;mineGo(`/moe/notes/${v.id}/`);}
    else {Object.keys(v).forEach(k=>{if(Array.isArray(v[k]))v[k]=v[k].filter(x=>isObj(x)?String(x.t).trim():String(x).trim());});v.t=Date.now();v.v=1;v.source=id;const drafts=jget('vdoh-drafts',{});delete drafts[id];if(!mineTransaction({[key]:JSON.stringify(v),'vdoh-drafts':JSON.stringify(drafts)}))return;mine.editor=null;mineBack(`/moe/saved/${id}/`);}toast('Сохранено.');});
}
async function mineExport() {
  const data={app:'vdoh',v:1,t:Date.now(),items:{}};vdohKeys().filter(k=>k!=='vdoh-focus-run'&&k!=='vdoh-install-seen').forEach(k=>data.items[k]=store.get(k));
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'}),name=`vdoh-moe-${new Date().toISOString().slice(0,10)}.json`;
  try {if(window.showSaveFilePicker){const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'JSON',accept:{'application/json':['.json']}}]});const writable=await handle.createWritable();await writable.write(blob);await writable.close();toast('Файл сохранён.');return;}
    const file=typeof File==='function'?new File([blob],name,{type:'application/json'}):null;
    if(file && navigator.canShare?.({files:[file]}) && /android|iphone|ipad/i.test(navigator.userAgent)){await navigator.share({files:[file],title:'Вдох — мои данные'});return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Запрошено скачивание. Проверь файл в загрузках браузера.');
  }catch(e){if(e.name!=='AbortError')toast('Не получилось сохранить файл. Попробуй ещё раз.');}
}
function sharePlan(m) {
  const t = (h, l) => l && l.filter(Boolean).length ? `${h}:\n${l.filter(Boolean).map(x => '— ' + x).join('\n')}\n\n` : '';
  const text = `Мой план на трудные дни\n\n${t('Мои ранние сигналы', m.signs)}${t('Что помогает', m.self)}${t('Кому позвонить', m.people)}${t('Специалисты', m.pros)}${t('Безопасность', m.safe)}${m.why ? 'Ради чего держаться:\n' + m.why : ''}`;
  if (navigator.share) navigator.share({ title: 'Мой план на трудные дни', text }).catch(() => {});
  else navigator.clipboard.writeText(text).then(() => toast('План скопирован — его можно отправить близкому или врачу.'), () => toast('Не получилось скопировать.'));
}
