const fs = require('fs'), path = require('path');
const C = require('./compose');
const pins = require('./pins');
const keys = process.argv.slice(2);
const DEST = path.join(C.OUT, 'pins');
const num = k => String(pins.findIndex(p => p.key === k) + 1).padStart(2, '0');
for (const k of keys) {
  const p = pins.find(x => x.key === k);
  const dir = path.join(DEST, num(k) + ' ' + p.title.replace(/:/g, ' —').replace(/[?<>"|*\\/]/g, ''));
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(C.OUT, 'pinterest', k + '-video.mp4');
  const name = k + '.mp4';
  fs.copyFileSync(src, path.join(dir, name));
  const cardSrc = path.join(C.OUT, 'pinterest', k + '-card.png');
  const hasCard = fs.existsSync(cardSrc);
  if (hasCard) fs.copyFileSync(cardSrc, path.join(dir, k + '.png'));
  const txt = `НАЗВАНИЕ (до 100 знаков, сейчас ${p.ptitle.length})
${p.ptitle}

ОПИСАНИЕ (до 500 знаков, сейчас ${p.pdesc.length})
${p.pdesc}

ДОСКА, В КОТОРУЮ ДОБАВИТЬ ПИН
${p.board}

ССЫЛКА
${p.link}

АЛЬТЕРНАТИВНЫЙ ТЕКСТ (необязательно, до 500 знаков, сейчас ${(p.palt || '').length})
${p.palt || ''}

ФАЙЛЫ
${name}${hasCard ? '\n' + k + '.png' : ''}
`;
  fs.writeFileSync(path.join(dir, 'пин.txt'), '﻿' + txt.replace(/\n/g, '\r\n'));
  console.log(dir);
}
