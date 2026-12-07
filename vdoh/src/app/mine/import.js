import { IGNORED_KEYS, OBSOLETE_KEYS } from '../core/dom.js';
import { isObj } from '../core/storage.js';
import { toast } from '../core/ui.js';
import { askConfirm } from '../core/popup.js';
import { validStoredValue } from './valid.js';
import { mineTransaction } from './base.js';

const importProblem = key => key === 'vdoh-drafts' ? 'Повреждён черновик в файле «Вдоха».' : key === 'vdoh-evenings' ? 'Повреждены вечерние записи в файле «Вдоха».' : key === 'vdoh-results' ? 'Повреждены результаты тестов в файле «Вдоха».' : 'Повреждены данные в файле «Вдоха».';
export async function mineImport(e) {
  const input=e.currentTarget,file=input.files[0];input.value='';if(!file)return;
  try {if(file.size>32*1024*1024)throw Error();const data=JSON.parse(await file.text());if(!isObj(data)||data.app!=='vdoh'||![1].includes(data.v)||!isObj(data.items))throw Error();const entries=Object.entries(data.items).filter(([k])=>!OBSOLETE_KEYS.includes(k)&&!IGNORED_KEYS.includes(k));if(!entries.length || entries.some(([k,v])=>!/^vdoh-[a-z0-9-]+$/.test(k)||typeof v!=='string'))throw Error();
    for (const [k, raw] of entries) {
      if (['vdoh-theme','vdoh-psound','vdoh-snd','vdoh-vib','vdoh-viz','vdoh-char','vdoh-tip-words'].includes(k)) { if (raw.length > 100) throw Error(); continue; }
      let value; try { value = JSON.parse(raw); } catch (error) { throw Error(importProblem(k)); }
      if (!validStoredValue(k, value)) throw Error(importProblem(k));
    }
    if(!await askConfirm(`Будут заменены данные следующих ключей:\n${entries.map(([k])=>k).join('\n')}\n\nЗаписи не объединяются. Ключи, которых нет в файле, останутся. Продолжить?`,'Заменить данные'))return;
    if(!mineTransaction(Object.fromEntries(entries)))return;toast('Данные загружены. Обновляю страницу…');setTimeout(()=>location.replace('/moe/'),1200);
  }catch(error){toast(/^Поврежд/.test(error.message) ? error.message + ' Данные не изменены.' : 'Не удалось прочитать файл «Вдоха». Данные не изменены.');}
}
