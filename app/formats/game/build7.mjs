// Сборка v7: node formats/game/build7.mjs → index.js (src/game7.js + narrative/v7/data/{common,S1..S4}.json).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const read = n => JSON.parse(readFileSync(new URL('narrative/v7/data/' + n + '.json', here), 'utf8').replace(/^﻿/, ''));
const DROP = new Set(['authorNote', 'note', 'notes', 'wants', 'hides', 'source']);
const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === 'object'
  ? Object.fromEntries(Object.entries(x).filter(([k]) => !DROP.has(k)).map(([k, v]) => [k, strip(v)])) : x;
const shifts = [1, 2, 3, 4].filter(n => existsSync(new URL('narrative/v7/data/S' + n + '.json', here))).map(n => strip(read('S' + n)));
const common = read('common'); for (const c of Object.values(common.characters || {})) { delete c.wants; delete c.hides; }
for (const [k, c] of Object.entries(common.characters || {})) if (c.portrait && c.portrait !== 'pilate' && c.portrait !== 'none' && !existsSync(new URL('assets/' + c.portrait + '.webp', here))) { console.log('нет портрета', c.portrait, '→ narod (' + k + ')'); c.portrait = 'narod'; }
const data = { common: strip(common), shifts };
const src = readFileSync(new URL('src/game7.js', here), 'utf8');
const out = src.replace('/*@DATA*/null', JSON.stringify(data));
writeFileSync(new URL(process.argv[2] || 'index.js', here), out);
console.log('index.js', Math.round(out.length / 1024), 'КБ, смен:', shifts.length);
