// Сборка формата: node formats/game/build.mjs
// src/game.js + narrative/v6/{A_deputy,B_posts,C_falls}.json → index.js (данные вшиты, служебные поля убраны).
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const read = n => JSON.parse(readFileSync(new URL('narrative/v6/' + n + '.json', here), 'utf8').replace(/^﻿/, ''));
const DROP = new Set(['authorNote', 'motive', 'pressure', 'selfcheck', 'vtype', 'source']);
const strip = x => Array.isArray(x) ? x.map(strip) : x && typeof x === 'object'
  ? Object.fromEntries(Object.entries(x).filter(([k]) => !DROP.has(k)).map(([k, v]) => [k, strip(v)])) : x;
const data = { A: strip(read('A_deputy')), B: strip(read('B_posts')), C: strip(read('C_falls')) };
const src = readFileSync(new URL('src/game.js', here), 'utf8');
if (!src.includes('/*@DATA*/null')) throw new Error('Нет метки /*@DATA*/null в src/game.js');
const out = src.replace('/*@DATA*/null', JSON.stringify(data));
writeFileSync(new URL('index.js', here), out);
console.log('index.js', Math.round(out.length / 1024), 'КБ');
