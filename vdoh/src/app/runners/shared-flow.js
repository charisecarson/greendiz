import { $ } from '../core/dom.js';
import { jget, jset } from '../core/storage.js';
import { esc } from '../core/format.js';
import { validRecord } from '../mine/valid.js';
import { START_NEXT } from './shared-tasks.js';
import { practiceEnv } from '../practice/env.js';

const FUTURE_DAYS = { 'Через 3 дня': 3, 'Через неделю': 7, 'Через 2 недели': 14, 'Через месяц': 30, 'Через полгода': 182, 'Через год': 365 };
export const futureAt = when => Date.now() + (FUTURE_DAYS[when] || 30) * 864e5;
const futureDate = when => { const d = new Date(futureAt(when)); return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }).replace(/ г\.$/, ''); };
export function tpl(str, st) {
  return String(str || '').replace(/\{\{(\w+)(?:\|(\w+))?\}\}/g, (_, k, mod) => {
    let v = st[k];
    if (mod === 'time') { const n = Number(v); return n ? new Date(n).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : ''; }
    if (Array.isArray(v)) v = v.filter(Boolean).join(', ');
    if (mod === 'raw') return v === undefined || v === null ? '' : String(v).trim();
    v = v === undefined || v === null ? '' : String(v).trim().replace(/[.!…]+$/, '');
    if (mod === 'lc' && v) v = v[0].toLowerCase() + v.slice(1);
    if (mod === 'uc' && v) v = v[0].toUpperCase() + v.slice(1);
    if (mod === 'plus') v = v ? ', ' + v : '';
    if (mod === 'because') v = v ? ', потому что мне важно ' + v[0].toLowerCase() + v.slice(1) : '';
    if (mod === 'sent') v = v ? v + '.' : '';
    if (mod === 'until') v = futureDate(st[k]);
    return v;
  }).replace(/(\. ){2,}/g, '. ').replace(/\s+\./g, '.').replace(/:\s*\./g, ':').replace(/\?\./g, '?').trim();
}
export const POSE = {
  cat: `<path class="limb" d="M56 66L52 103M64 66l-2 37M140 66v38h38"/>
      <g class="pose-a"><path class="spine" d="M58 64C84 36 118 36 140 64"/></g><g class="pose-b"><path class="spine" d="M58 64C84 84 118 84 140 64"/></g>
      <g transform="rotate(55 42 70)"><circle class="w" cx="42" cy="70" r="10"/><path class="k" d="M32 70a10 10 0 0 1 20 0c-4-3-8-4-10-4s-6 1-10 4z"/></g>`,
  child: `<path class="limb" d="M120 103h40M146 90l-24 13"/><path class="spine" d="M148 88C134 66 100 70 76 94"/><path class="limb" d="M78 94L22 102"/>
      <g transform="rotate(80 64 94)"><circle class="w" cx="64" cy="94" r="10"/><path class="k" d="M54 94a10 10 0 0 1 20 0c-4-3-8-4-10-4s-6 1-10 4z"/></g>`,
  lie: `<path class="spine" d="M42 94h70"/><path class="limb" d="M112 94h64M176 94v-12M48 101h56"/>
      <g transform="rotate(-90 28 92)"><circle class="w" cx="28" cy="92" r="10"/><path class="k" d="M18 92a10 10 0 0 1 20 0c-4-3-8-4-10-4s-6 1-10 4z"/></g>`
};
export const HOOK_KEY = { ifthen: 'vdoh-ifthen', decision: 'vdoh-decisions', grief: 'vdoh-grief' };
const filledList = l => Array.isArray(l) && l.some(x => String(x || '').trim());
export const FLOW_EMPTY = {
  plan: st => !['signs', 'self', 'people', 'pros', 'safe'].some(k => filledList(st[k])) && !String(st.why || '').trim(),
  support: st => !['people', 'places', 'acts', 'things'].some(k => filledList(st[k])),
  timeout: st => !String(st.phrase || '').trim(),
  grief: st => !st.keep || !String(st.say || '').trim()
};
export const hasContent = v => !!v && typeof v === 'object' && Object.values(v).some(x => Array.isArray(x) ? x.some(y => y && (typeof y !== 'string' || y.trim())) : typeof x === 'string' && x.trim());
export const SINGLE_RECORD = {
  plan: { key: 'vdoh-plan-hard', ask: 'Прежний план на трудные дни будет заменён новым. Продолжить?' },
  support: { key: 'vdoh-support', ask: 'Прежняя карта опоры будет заменена новой. Продолжить?' },
  timeout: { key: 'vdoh-timeout', ask: 'Прежний план тайм-аута будет заменён новым. Продолжить?' }
};
export const NOT_SAVED_NOTE = '<p class="sh-lead">Пока ничего не записано, поэтому ничего не сохранено. Можно вернуться назад и заполнить хотя бы один пункт.</p>';
export const cleanLines = l => (Array.isArray(l) ? l : []).map(v => String(v || '').trim()).filter(Boolean);
export const FLOW_HOOK = {
  evening(st) {
    const rec = { t: Date.now(), done: cleanLines(st.done) };
    for (const k of ['day', 'morning', 'kind']) { const v = String(st[k] || '').trim(); if (v) rec[k] = v; }
    return jset('vdoh-evenings', [rec, ...jget('vdoh-evenings', [])]);
  },
  ifthen(st) { const t = String(st.phrase || '').trim(); if (!t) return true; return jset('vdoh-ifthen', [t, ...jget('vdoh-ifthen', []).filter(x => x !== t)]); },
  support(st) { if (FLOW_EMPTY.support(st)) return true; return jset('vdoh-support', { t: Date.now(), people: st.people || [], places: st.places || [], acts: st.acts || [], things: st.things || [] }); },
  timeout(st) { if (FLOW_EMPTY.timeout(st)) return true; return jset('vdoh-timeout', { t: Date.now(), ...timeoutRecord(st) }); },
  grief(st) { if (FLOW_EMPTY.grief(st)) return true; return jset('vdoh-grief', [{ t: Date.now(), lt: String(st.lt || 'other'), who: String(st.who || '').trim(), text: String(st.say).trim() }, ...jget('vdoh-grief', [])]); },
  decision(st) { const t = decisionText(decisionRecord(st)); if (!t) return true; return jset('vdoh-decisions', [t, ...jget('vdoh-decisions', []).filter(x => x !== t)]); }
};
const TIMEOUT_YA = 'Когда {{fact|lc}}, я чувствую {{feel|lc}}{{why|because}}. Прошу {{ask|lc}}.';
export function timeoutRecord(st) {
  const rec = { signs: cleanLines(st.signs), main: String(st.main || '').trim(), phrase: String(st.phrase || '').trim(), mins: Number(st.mins) || 20, after: String(st.after || '20 минут'), cool: cleanLines(st.cool), signal: String(st.signal || '').trim() };
  if (['fact', 'feel', 'ask'].every(k => String(st[k] || '').trim())) rec.ya = tpl(TIMEOUT_YA, st);
  return rec;
}
export const flowState = { start: null, seed: null };
export const decisionRecord = st => {
  const pick = String(st.pick || '').trim(), pc = st.pc || {}, c = pc[pick] || {};
  const alts = (Array.isArray(st.opts) ? st.opts : []).map(v => String(v || '').trim()).filter((v, n, l) => v && v !== pick && l.indexOf(v) === n).map(t => ({ t, pros: String((pc[t] || {}).p || '').trim(), cons: String((pc[t] || {}).m || '').trim() }));
  return { prob: String(st.prob || '').trim(), pick, pros: String(c.p || '').trim(), cons: String(c.m || '').trim(), first: String(st.first || '').trim(), when: String(st.when || '').trim(), alts };
};
const altText = a => a.t + (a.pros || a.cons ? ' (' + [a.pros && 'плюсы: ' + a.pros, a.cons && 'минусы: ' + a.cons].filter(Boolean).join('; ') + ')' : '');
export const decisionText = m => [['Проблема', m.prob], ['Вариант', m.pick], ['Плюсы', m.pros], ['Минусы', m.cons], ['Первый шаг', m.first], ['Когда', m.when], ['Запасные варианты', m.alts.map(altText).join('; ')]].filter(r => r[1]).map(r => r[0] + ': ' + r[1]).join('\n');
export function decisionHTML(m) {
  const n = m.alts.length, word = n % 10 === 1 && n % 100 !== 11 ? 'вариант' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'варианта' : 'вариантов';
  const pc = (l, v) => v ? `<p class="dp-pc"><span>${l}</span>${esc(v)}</p>` : '';
  const step = m.first ? `<section class="dp-step"><h3 class="dp-lab">Первый шаг${m.when ? ' · ' + esc(m.when.toLowerCase()) : ''}</h3><p class="dp-first">${esc(m.first)}</p><button class="btn dp-now" type="button" data-bridge>Сделать сейчас</button></section>` : '';
  const rest = [
    m.pick ? `<section class="dp-sec"><h3 class="dp-lab">Пробую</h3><p class="dp-main">${esc(m.pick)}</p>${pc('Плюсы', m.pros)}${pc('Минусы', m.cons)}</section>` : '',
    m.prob ? `<section class="dp-sec"><h3 class="dp-lab">Проблема</h3><p class="dp-prob">${esc(m.prob)}</p></section>` : '',
    n ? `<details class="dp-alts"><summary>Если не получится: ещё ${n} ${word}</summary><ul>${m.alts.map(a => `<li><b>${esc(a.t)}</b>${pc('Плюсы', a.pros)}${pc('Минусы', a.cons)}</li>`).join('')}</ul></details>` : ''
  ].filter(Boolean).join('');
  return `<div class="dp">${step}${rest ? `<div class="dp-rest">${rest}</div>` : ''}</div>`;
}
export const startNextDone = () => practiceEnv.next(START_NEXT);
export const FLOW_DONE = {
  start(st, kind) {
    if (kind === 'many') return { lead: 'Порядок в делах — тоже начало.', html: '', bind: practiceEnv.bind };
    return practiceEnv.next(st.branch === 'tiny' ? [['shake', 'чтобы разогнать вялость'], ['needs', 'когда непонятно, чего не хватает']] : [['focus', 'когда хочется поработать подольше и без отвлечений']]);
  },
  problem(st, kind, saved) {
    const rec = practiceEnv.next([['start', 'чтобы сделать первый шаг прямо сейчас'], ['focus', 'когда шагу нужно время и сосредоточенность']]);
    const bind = s => {
      rec.bind(s);
      const m = $('[data-mine-plan]', s);
      if (m) m.addEventListener('click', () => practiceEnv.mine('/moe/saved/decision_/'));
    };
    if (kind === 'noact') return { lead: 'Не всё нужно решать. Иногда достаточно понять, что от тебя зависит, а что нет.', html: '', bind };
    return {
      lead: saved ? 'План сохранён в «Моё».' : 'План не сохранён. Его можно составить заново.',
      html: (saved ? '<button class="btn btn-primary btn-wide done-plan" type="button" data-mine-plan>Открыть план в «Моё»</button>' : '') + rec.html,
      bind
    };
  },
  grief() {
    return practiceEnv.next([['support', 'чтобы собрать, на кого и на что можно опереться'], ['exhale', 'когда внутри тяжело и хочется выдохнуть']]);
  },
  timeout(st, kind, saved) {
    const recHTML = list => practiceEnv.next(list).html;
    const bindRecs = s => practiceEnv.bind(s);
    if (kind === 'plan') {
      const main = String(st.main || '').trim();
      const steps = [main ? `Замечаешь знак: ${esc(main.toLowerCase())}.` : 'Замечаешь, что начинаешь закипать.', saved ? 'Открываешь «Тайм-аут» → «Я ещё в разговоре»: твоя фраза уже подставлена.' : 'Открываешь «Тайм-аут» → «Я ещё в разговоре».', 'Говоришь её и уходишь.'];
      return {
        lead: saved ? 'План сохранён в «Моё».' : 'План не сохранён. Его можно составить заново.',
        html: (saved ? '<button class="btn btn-primary btn-wide done-plan" type="button" data-mine-plan>Открыть план в «Моё»</button>' : '')
          + `<h3 class="rec-h">Как им пользоваться</h3><ol class="done-steps">${steps.map(t => `<li>${t}</li>`).join('')}</ol>`
          + recHTML([['ifthen', 'когда нужно отработать фразу заранее'], ['ask', 'когда нужно сказать о своём спокойно']]),
        bind(s) {
          bindRecs(s);
          const m = $('[data-mine-plan]', s);
          if (m) m.addEventListener('click', () => practiceEnv.mine('/moe/saved/timeout_/'));
        }
      };
    }
    const hasPlan = validRecord('vdoh-timeout', jget('vdoh-timeout', null));
    return {
      lead: 'Пауза сделана. Разговор можно продолжить спокойнее.',
      html: (hasPlan ? '' : '<h3 class="rec-h">Подготовь план на следующий раз</h3><p class="sh-lead">Тогда в ссоре фраза и способы остыть уже будут под рукой.</p><button class="btn btn-primary btn-wide done-plan" type="button" data-plan-bridge>Составить план</button>')
        + recHTML([['letter', 'когда хочется высказать то, что не вышло сказать'], ['exhale', 'когда внутри ещё неспокойно']]),
      bind(s) {
        bindRecs(s);
        const b = $('[data-plan-bridge]', s);
        if (b) b.addEventListener('click', () => { flowState.start = 'sign'; $('[data-again]', s).click(); });
      }
    };
  }
};
export const FLOW_PRELOAD = {
  start(st) {
    const seed = flowState.seed;
    if (!seed) return;
    Object.assign(st, { task: seed, first: seed, act: seed });
    flowState.seed = null; flowState.start = 'method';
  },
  timeout(st) {
    const r = jget('vdoh-timeout', null);
    if (!r || !validRecord('vdoh-timeout', r) || !String(r.phrase || '').trim()) { Object.assign(st, { noPlan: '1', mins: 20, after: '20 минут' }); return; }
    Object.assign(st, { planPhrase: r.phrase, mins: r.mins || 20, after: r.after || '20 минут', planYa: r.ya || '', planCool: cleanLines(r.cool) });
  }
};

export function supportMapHTML(m) {
  const groups = [['people', 'Люди'], ['places', 'Места'], ['acts', 'Занятия'], ['things', 'Вещи']];
  const all = groups.flatMap(([k, n]) => (m[k] || []).filter(Boolean).map(t => ({ t, g: n })));
  const R = [70, 118];
  const nodes = all.map((x, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, all.length), r = R[i % 2];
    return { ...x, x: 150 + r * Math.cos(a), y: 150 + r * Math.sin(a) };
  });
  return `<div class="smap"><svg viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="70" class="sm-ring"/><circle cx="150" cy="150" r="118" class="sm-ring"/>
      ${nodes.map(n => `<line x1="150" y1="150" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}" class="sm-line"/>`).join('')}
      <circle cx="150" cy="150" r="24" class="sm-me"/><text x="150" y="156" class="sm-me-t">я</text>
      ${nodes.map(n => `<circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="6" class="sm-dot"/>`).join('')}
    </svg></div>
    <div class="sm-groups">${groups.map(([k, n]) => (m[k] || []).filter(Boolean).length ? `<div><h3 class="mini-h">${n}</h3><div class="fig-marks">${m[k].filter(Boolean).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>` : '').join('')}</div>`;
}
