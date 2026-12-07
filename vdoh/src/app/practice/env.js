export const practiceEnv = {
  open() {},
  has: () => false,
  recs: () => '',
  bind() {},
  block(head, list) {
    const html = practiceEnv.recs(list);
    return { html: html ? `<h3 class="rec-h">${head}</h3>${html}` : '', bind: s => practiceEnv.bind(s) };
  },
  next: list => practiceEnv.block('Что может помочь дальше', list),
  help() {},
  mine() {},
  tel: () => []
};
