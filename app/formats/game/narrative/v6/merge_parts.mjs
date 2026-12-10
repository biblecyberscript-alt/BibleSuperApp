// Сводит части parts/*.json в A_deputy.json, B_posts.json, C_falls.json v6.
// Существующие id заменяются целиком, новые добавляются в файл по месту.
// Запуск: node merge_parts.mjs
import fs from 'node:fs';

const dir = new URL('.', import.meta.url);
const read = name => JSON.parse(fs.readFileSync(new URL(name, dir), 'utf8').replace(/^﻿/, ''));
const files = { A: 'A_deputy.json', B: 'B_posts.json', C: 'C_falls.json' };
const data = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, read(f)]));
const where = card => card.kind === 'card' && card.post !== 'deputy' ? 'B'
  : (card.kind === 'card' || card.kind === 'loophole') ? 'A'
  : card.id === 'note_drawing_1' ? 'A' : 'C';

let replaced = 0;
let added = 0;
for (const name of fs.readdirSync(new URL('parts/', dir)).filter(f => f.endsWith('.json')).sort()) {
  const part = read('parts/' + name);
  for (const card of part.cards) {
    const home = Object.keys(data).find(k => data[k].cards.some(c => c.id === card.id));
    if (home) {
      const list = data[home].cards;
      list[list.findIndex(c => c.id === card.id)] = card;
      replaced++;
    } else {
      const list = data[where(card)].cards;
      const anchor = card.id.replace(/_[bc]$/, '');
      const at = list.findIndex(c => c.id === anchor);
      // Продолжение ставим сразу после основной карточки визита.
      if (at >= 0) list.splice(at + 1 + list.slice(at + 1).filter(c => c.id.startsWith(anchor + '_')).length, 0, card);
      else list.push(card);
      added++;
    }
  }
  if (part.missions) data.A.missions = part.missions;
  console.log(name + ': ' + part.cards.length);
}
for (const [k, f] of Object.entries(files)) fs.writeFileSync(new URL(f, dir), JSON.stringify(data[k], null, 2) + '\n');
console.log(`заменено ${replaced}, добавлено ${added}`);
