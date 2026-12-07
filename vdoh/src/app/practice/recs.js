import { fmtTime } from '../core/format.js';
import { GLYPH } from '../../data/catalog.js';

export const recInfo = p => ({ id: p.id, title: p.title, slug: p.slug, glyph: GLYPH[p.id], time: p.durationLabel || (p.durationSeconds ? fmtTime(p.durationSeconds) : p.min + ' мин') });
