import { esc, fmtTime } from '../core/format.js';
import { HEART } from '../core/icons.js';
import { catalogEnv } from './env.js';
import { GLYPH } from '../../data/catalog.js';

export const glyphSVG = (inner, vb = '0 0 56 56', cls = 'glyph') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
export const practiceURL = p => `/praktiki/${p.slug}/`;
export function cardHTML(p, k = 0) {
  const { Fav } = catalogEnv;
  return `<li style="position:relative;--k:${k}">
      <a class="pcard" href="${practiceURL(p)}">
        ${glyphSVG(GLYPH[p.id] || GLYPH.exhale)}
        <span class="pcard-title">${esc(p.title)}</span>
        <span class="pcard-desc">${esc(p.short || p.desc)}</span>
        <span class="pcard-meta"><span>${p.durationLabel || (p.durationSeconds ? fmtTime(p.durationSeconds) : p.min + ' мин')}</span>${p.quiet ? '<span class="q">незаметно</span>' : ''}</span>
      </a>
      <button class="pcard-fav" type="button" data-fav="${p.id}" aria-pressed="${Fav.has(p.id)}" aria-label="${Fav.has(p.id) ? 'Убрать из избранного' : 'В избранное'}: ${esc(p.title)}">${HEART}</button>
    </li>`;
}
