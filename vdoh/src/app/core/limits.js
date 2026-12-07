import { allowReplace, jget, SAVE_LIMITS } from './storage.js';
import { askConfirm } from './popup.js';

export const LIMIT_TEXT = 'Достигнут лимит записей. Заменить старейшую запись новой? Отмена сохранит прежние записи и текущий ввод.';
export const atLimit = k => !!SAVE_LIMITS[k] && jget(k, []).length >= SAVE_LIMITS[k];
export function withReplace(keys, run) {
  keys.forEach(k => allowReplace.add(k));
  try { return run(); } finally { keys.forEach(k => allowReplace.delete(k)); }
}
export function withLimit(k, run) {
  if (!atLimit(k)) return run();
  askConfirm(LIMIT_TEXT, 'Заменить старейшую').then(yes => { if (yes) withReplace([k], run); });
  return false;
}
