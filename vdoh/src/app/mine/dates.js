export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const diaryDate = k => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10), 12);
export const diaryValidDate = k => /^\d{4}-\d{2}-\d{2}$/.test(k || '') && dayKey(diaryDate(k)) === k;
export const diaryLabel = (k, full = false) => diaryDate(k).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', ...(full ? { year: 'numeric', weekday: 'long' } : {}) });
export const diaryWeekday = k => diaryDate(k).toLocaleDateString('ru-RU', { weekday: 'long' });
export const diaryNumber = (v, min, max) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && Number.isFinite(+v) && +v >= min && +v <= max;
export const diaryURL = k => '/moe/diary/' + k + '/';
export const DIARY_SEED_KEY = 'vdoh-diary-seed';
