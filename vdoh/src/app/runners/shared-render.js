import { jget, jset, MINE_BLOCKS } from '../core/storage.js';
import { esc, fmtTime } from '../core/format.js';
import { toast } from '../core/ui.js';
import { practiceEnv } from '../practice/env.js';
import { INTRO_EXTRA, savedIntro } from '../practice/config.js';
import { practiceURL } from '../catalog/cards.js';
import { cleanLines, decisionHTML, decisionRecord, FLOW_EMPTY, FLOW_HOOK, futureAt, NOT_SAVED_NOTE, supportMapHTML, timeoutRecord } from './shared-flow.js';
import { MINE_GLYPH, mineCount, planHTML, timeoutPlanHTML } from '../mine/kit.js';
import { dayKey } from '../mine/dates.js';
import { GLYPH } from '../../data/catalog.js';
import { byId } from '../../data/practices.js';

Object.assign(FLOW_HOOK, {
  plan(st) { if (FLOW_EMPTY.plan(st)) return true; if (!jset('vdoh-plan-hard', { t: Date.now(), signs: st.signs || [], self: st.self || [], people: st.people || [], pros: st.pros || [], safe: st.safe || [], why: st.why || '' })) return false; toast('План сохранён. Он в «Моём» и на экране «Если накрыло».'); return true; },
  future(st) {
    return jset('vdoh-future', [...jget('vdoh-future', []), { t: Date.now(), at: futureAt(st.when), text: st.text }]);
  }
});
const griefTelHTML = () => { const tel = practiceEnv.tel(); return tel.length ? `<ul class="gr-tel">${tel.map(a => `<li><a href="${esc(a.href)}"><span class="num">${esc(a.num)}</span><span class="what">${esc(a.what)}</span></a></li>`).join('')}</ul>` : ''; };
export const recsHTML = list => practiceEnv.block('Что может помочь', list).html;
export const RENDERERS = {
  support: st => FLOW_EMPTY.support(st) ? NOT_SAVED_NOTE : supportMapHTML(st), plan: st => FLOW_EMPTY.plan(st) ? NOT_SAVED_NOTE : planHTML(st),
  timeout: st => FLOW_EMPTY.timeout(st) ? NOT_SAVED_NOTE : timeoutPlanHTML(timeoutRecord(st)),
  decision: st => decisionHTML(decisionRecord(st)),
  recs: (st, x) => recsHTML(x.recs || []),
  grief: st => {
    const care = [].concat(st.bridge || []).map(c => String(c || '').trim()).filter(Boolean);
    return `${care.length ? `<h3 class="rec-h">На ближайшие часы</h3><ul class="gr-care">${care.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
        ${FLOW_EMPTY.grief(st) ? '' : '<p class="dp-saved">Письмо сохранено в «Моё»</p><button class="btn btn-ghost btn-wide" type="button" data-mine-grief>Открыть в «Моём»</button>'}
        <section class="gr-help" aria-labelledby="grHelpH"><h3 id="grHelpH">Когда может понадобиться помощь</h3>
          <ul class="gr-signs"><li>Месяцами не становится хоть немного легче.</li><li>Трудно спать, есть, работать, заботиться о себе.</li><li><b>Появляются мысли о том, чтобы не жить. Позвони прямо сейчас.</b></li></ul>
          ${griefTelHTML()}
          <p class="gr-note">Психологи и психотерапевты умеют бережно работать с горем.</p>
          <button class="btn btn-ghost btn-wide" type="button" data-help>Все телефоны помощи</button>
        </section>`;
  },
  griefTel: () => { const tel = griefTelHTML(); return tel ? `<section class="gr-help gr-help-tel" aria-label="Телефоны доверия">${tel}</section>` : ''; },
  evening: st => {
    const done = cleanLines(st.done), letN = cleanLines(st.let).length, morning = String(st.morning || '').trim(), kind = String(st.kind || '').trim();
    const card =(h, body) => `<section class="ev-card"><h3>${h}</h3>${body}</section>`;
    const WHY = { relax: 'Минута дыхания, чтобы замедлиться', pmr: 'Напрячь и отпустить мышцы по очереди', cocoon: 'Тихий звук, пока засыпаешь', heavy: 'Тепло и тяжесть, тело расслабляется', shuffle: 'Спокойные слова вместо тревожных мыслей', wheel: 'Назвать чувства, чтобы стало яснее', dump: 'Выписать мысли, чтобы они не крутились' };
    const base = Array.isArray(st.recs) ? st.recs : ['relax', 'pmr', 'cocoon'];
    const first = letN > 1 ? [base[0], 'shuffle', base[1]] : base;
    const ids = [...first, 'relax', 'cocoon', 'pmr'].filter((id, k, a) => a.indexOf(id) === k && practiceEnv.has(id)).slice(0, 3);
    const link = id => { const p = byId[id]; return `<li><a class="rec" href="${practiceURL(p)}" data-rec="${id}"><svg class="rec-glyph glyph" viewBox="0 0 56 56" aria-hidden="true">${GLYPH[id]}</svg><span><span class="rec-name">${esc(p.title)}</span><span class="rec-why">${WHY[id]}</span></span><span class="rec-time">${p.durationLabel || (p.durationSeconds ? fmtTime(p.durationSeconds) : p.min + ' мин')}</span></a></li>`; };
    const entry = jget('vdoh-diary', {})[dayKey()];
    const diary = `<li><a class="rec" href="/moe/diary/" data-diary><svg class="rec-glyph glyph" viewBox="0 0 56 56" aria-hidden="true">${MINE_GLYPH.diary}</svg><span><span class="rec-name">${entry ? 'Дополнить запись в Дневнике настроения' : 'Сделать запись в Дневнике настроения'}</span><span class="rec-why">Отметь, как ты сейчас. Это займёт минуту.</span></span><span class="rec-time">1 мин</span></a></li>`;
    return `<div class="ev-sum">${done.length ? card('Получилось', `<ul class="ev-done">${done.map(v => `<li>${esc(v)}</li>`).join('')}</ul>`) : `<p class="sh-lead">${st.calm ? 'Тихие дни тоже бывают. Сегодня можно просто закончить день.' : 'Бывают дни, когда главное — дожить до вечера. Это тоже результат.'}</p>`}
        ${morning ? card('Утром', `<p>${esc(morning)}</p>`) : ''}${kind ? card('Доброе слово себе', `<p>${esc(kind)}</p>`) : ''}
        ${letN ? `<p class="sh-note">Отпущено мыслей: ${letN}. Они нигде не сохранены.</p>` : ''}
        <h3 class="rec-h">Что дальше</h3><ul class="rec-list">${diary}${ids.map(link).join('')}</ul></div>`;
  },
  scenSum: (st, x) => {
    const txt = v => String(v || '').trim(), num = v => typeof v === 'number' ? v : null;
    const NAME = { worst: 'Худший исход', real: 'Средний исход', best: 'Лучший исход' };
    const P = { worst: num(st.pWorst), real: num(st.pReal), best: num(st.pBest) };
    const WHY = { worst: [st.worstWhy, 'Что может к этому привести'], best: [st.bestWhy, 'Что может этому поспособствовать'] };
    const TEXT = { worst: st.worst, real: st.real, best: st.best };
    const BR = [['worst', 'M30 24Q30 14 6 8', 6], ['real', 'M30 24V8', 30], ['best', 'M30 24Q30 14 54 8', 54]];
    const mini = k => `<svg class="sc-mini" viewBox="0 0 60 36" aria-hidden="true" focusable="false"><path d="M30 34V24"/>${BR.map(([b, d, cx]) => `<path${b === k ? ' class="on"' : ''} d="${d}"/><circle${b === k ? ' class="on"' : ''} cx="${cx}" cy="8" r="4"/>`).join('')}</svg>`;
    const meter = v => v === null ? '' : `<div class="sc-meter" role="img" aria-label="Вероятность ${v} из 10"><span class="sc-seg" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i${i < v ? ' class="f"' : ''}></i>`).join('')}</span><b aria-hidden="true">${v} из 10</b></div>`;
    const card = (k, hero) => {
      const [why, whyH] = WHY[k] || [];
      return `<div class="sc-card${hero ? ' sc-hero' : ''}"><div class="sc-head"><h3 class="sc-name">${NAME[k]}</h3>${mini(k)}</div><p class="sc-txt">${esc(txt(TEXT[k]))}</p>${meter(P[k])}${txt(why) ? `<div class="sc-why"><small>${whyH}</small><p>${esc(txt(why))}</p></div>` : ''}</div>`;
    };
    const top = NAME[st.pk] ? st.pk : '', others = ['worst', 'best'].filter(k => k !== top);
    return `<h2 class="sh-h sh-h-sm" tabindex="-1" data-focus>Три сценария</h2>
        <blockquote class="voice-quote"${x.label ? ` data-label="${esc(x.label)}"` : ''}>${esc(txt(st.about))}</blockquote>
        ${top ? `<h3 class="sc-sec">Кажется наиболее вероятным</h3>${card(top, true)}` : ''}
        ${txt(st.now) ? `<h3 class="sc-sec">Что я могу сделать сейчас</h3><div class="sc-card sc-act"><p class="sc-txt">${esc(txt(st.now))}</p></div>` : ''}
        <h3 class="sc-sec">${top ? 'Другие сценарии' : 'Сценарии'}</h3><div class="sc-list">${others.map(k => card(k, false)).join('')}</div>
        ${txt(st.support) ? `<h3 class="sc-sec">Опоры, если будет всё плохо</h3><div class="sc-card sc-sup"><p class="sc-txt">${esc(txt(st.support))}</p></div>` : ''}`;
  },
  thoughtSum: (st, x) => {
    const a = +st.belief, b = +st.belief2, d = a - b;
    const verdict = d >= 3 ? 'Вера в мысль заметно ослабла. Это сделал твой разбор.' : d > 0 ? 'Вера в мысль немного ослабла. Это уже сдвиг.' : d === 0 ? 'Пока без изменений — так бывает. К мысли можно вернуться позже.' : 'Вера в мысль выросла. Иногда разбор задевает — можно сделать паузу.';
    const list = v => String(v || '').split(',').map(t => t.trim()).filter(Boolean);
    const chips = (h, items) => items.length ? `<h3 class="tr-h">${h}</h3><div class="tr-chips">${items.map(t => `<span class="tr-chip">${esc(t)}</span>`).join('')}</div>` : '';
    const fact = (h, v) => v && String(v).trim() ? `<div class="tr-fact"><b>${h}</b>${esc(String(v).trim())}</div>` : '';
    const facts = fact('Ситуация', st.sit) + fact('Факты «за»', st.pro) + fact('Факты «против»', st.con);
    return `<div class="tr-hero" role="group" aria-label="Вера в мысль: было ${a}, стало ${b} из 10">
          <h2 class="tr-kicker" tabindex="-1" data-focus>Вера в мысль</h2>
          <div class="tr-nums" aria-hidden="true"><span>${a}<small>/10</small></span><span class="tr-arrow">→</span><span class="tr-to">${b}<small>/10</small></span></div>
          <div class="tr-track" aria-hidden="true"><i class="tr-seg${d < 0 ? ' up' : ''}" style="left:${Math.min(a, b) * 10}%;width:${Math.abs(d) * 10}%"></i><i class="tr-dot a" style="left:${a * 10}%"></i><i class="tr-dot b" style="left:${b * 10}%"></i></div>
          <div class="tr-scale" aria-hidden="true"><span>совсем не верю</span><span>верю полностью</span></div>
          <p class="tr-verdict">${verdict}</p>
        </div>
        <div class="tr-pair"><div class="tr-card tr-was"><h3>Было</h3><p>${esc(st.th)}</p></div>
          ${String(st.bal || '').trim() ? `<div class="tr-link" aria-hidden="true">↓</div><div class="tr-card tr-now"><h3>Стало</h3><p>${esc(String(st.bal).trim())}</p></div>` : ''}</div>
        ${chips('Чувства', list(st.feel))}${chips('Шаблоны мышления', [].concat(st.dist || []))}
        ${facts ? `<h3 class="tr-h">Что показали факты</h3><div class="tr-facts">${facts}</div>` : ''}
        <p class="tr-saved"><i aria-hidden="true"></i>Сохранено в «Моё → Разборы мыслей»</p>
        ${d <= 0 ? `<p class="sh-note">Если стало тревожнее, остановись и вернись к дыханию или «5-4-3-2-1».</p>${recsHTML(x.recs || [])}` : ''}`;
  },
};

export function savedIntros(open) {
  for (const b of MINE_BLOCKS) {
    INTRO_EXTRA[b.key] = () => {
      if (!mineCount(b) && !(b.key === 'wave' && (jget('vdoh-fund',0) || jget('vdoh-deferred',[]).length))) return null;
      return savedIntro(b, open);
    };
  }
  INTRO_EXTRA.thought_ = INTRO_EXTRA.thoughts;
}
