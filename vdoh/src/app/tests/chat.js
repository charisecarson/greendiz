import { esc } from '../core/format.js';

export const AVA = '<span class="msg-ava" aria-hidden="true"><svg><use href="#ava"/></svg></span>';
export const botMsg = (html, cont, cls = '') => `<div class="msg${cont ? ' cont' : ''}">${AVA}<div class="bubble ${cls}">${html}</div></div>`;
export function recItemsHTML(items) {
  return `<ul class="rec-list">${items.map(r => {
    const inner = `
      <svg class="rec-glyph glyph" viewBox="0 0 56 56" aria-hidden="true">${r.glyph}</svg>
      <span><span class="rec-name">${esc(r.title)}</span><span class="rec-why">Помогает, ${esc(r.why)}</span></span>
      <span class="rec-time">${esc(r.time)}</span>`;
    return `<li>${r.href ? `<a class="rec" href="${esc(r.href)}" data-rec="${esc(r.id)}">${inner}</a>` : `<button class="rec" type="button" data-rec="${esc(r.id)}">${inner}</button>`}</li>`;
  }).join('')}</ul>`;
}
