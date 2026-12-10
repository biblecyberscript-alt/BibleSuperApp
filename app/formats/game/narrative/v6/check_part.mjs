// Проверка части v6: механика совпадает с v5, лимиты текста, голос героя, цитаты.
// Запуск: node check_part.mjs parts/<блок>.json
import fs from 'node:fs';

const dir = new URL('.', import.meta.url);
const read = (name, base = dir) => JSON.parse(fs.readFileSync(new URL(name, base), 'utf8').replace(/^﻿/, ''));
const v5 = new Map(['A_deputy.json', 'B_posts.json', 'C_falls.json']
  .flatMap(name => read('../v5/' + name).cards).map(card => [card.id, card]));
const johnRaw = fs.readFileSync(new URL('../../../../data/john-v1.js', dir), 'utf8');
const john = JSON.parse(johnRaw.trim().replace(/^window\.BSA_TEXT=/, '').replace(/;$/, ''));
const verses = new Map(john.chapters.flatMap(ch => ch.verses.map(v => [v.id, v.t])));
const NEW_FLAGS = new Set(['samaritan_admitted', 'numerius_doctor', 'search_sent', 'father_greeting', 'heard_sychar']);
const words = text => text.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu)?.length ?? 0;
const HERO = /(^|[\s«(—-])(я|мне|меня|мной|мой|моя|моё|мои|моего|моей|моих)(?=[\s,.!?:;»)]|$)/iu;
const NARRATOR = /вы видите|перед вами|что вы сделаете|решайте/iu;

const file = process.argv[2];
if (!file) throw new Error('Укажи файл части');
const part = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
let problems = 0;
const bad = (where, why) => { problems++; console.log(where + ': ' + why); };
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const ids = new Set(part.cards.map(card => card.id));

function line(where, value, { hero = true } = {}) {
  if (value == null) return;
  if (typeof value === 'string') {
    if (value.length > 200) bad(where, `строка ${value.length}/200`);
    if (hero && HERO.test(value)) bad(where, 'голос героя («я/мой») в строке-документе — нужен объект {by, text}');
    return;
  }
  const text = value.text ?? value.caption;
  if (typeof text !== 'string') return bad(where, 'нет text/caption');
  if (text.length > 200) bad(where, `строка ${text.length}/200`);
  if (hero && value.by == null && HERO.test(text)) bad(where, 'голос героя без говорящего');
}

function side(card, name) {
  const s = card[name];
  const where = card.id + '.' + name;
  const n = words(s.label ?? '');
  if (n < 1 || n > 3 || (s.label ?? '').length > 24 || /^(да|нет)[.!]?$/iu.test(s.label)) bad(where + '.label', `«${s.label}» — нужно 1–3 слова, ≤24`);
  if ((s.outcome ?? '').length > 160) bad(where + '.outcome', `длина ${s.outcome.length}/160`);
  if (!s.outcomeBy && !/^Журнал\./u.test(s.outcome ?? '')) bad(where + '.outcome', 'нет outcomeBy и не «Журнал.»');
  if (/\d/.test(s.outcome ?? '')) bad(where + '.outcome', 'цифры в исходе');
  if (s.next && !ids.has(s.next) && !v5.has(s.next)) bad(where + '.next', `нет карточки ${s.next}`);
  if (s.familyLine) line(where + '.familyLine', s.familyLine);
  if ('homeLine' in s) bad(where, 'homeLine убран в v6 — familyLine {by, text}');
}

function textCard(card) {
  for (const [i, entry] of [card, ...(card.variants ?? [])].entries()) {
    const where = card.id + (i ? `.variants[${i - 1}]` : '');
    const t = entry.text ?? '';
    if (t.length > 260) bad(where, `text ${t.length}/260`);
    const n = words(t);
    if (n < 12 || n > 45) bad(where, `слов ${n}, нужно 12–45`);
    if (NARRATOR.test(t + ' ' + (entry.ask ?? ''))) bad(where, 'рассказчик');
  }
  if ((card.ask ?? '').length > 130) bad(card.id + '.ask', `длина ${card.ask.length}/130`);
  if (!card.beat || !card.prop || !card.motive) bad(card.id, 'нужны beat, prop, motive');
  side(card, 'left');
  side(card, 'right');
}

const MECH_TOP = ['kind', 'post', 'shift', 'order', 'spare', 'requires', 'scale', 'edge', 'transferTo', 'threshold',
  'comparison', 'oncePerShift', 'dispatch', 'cutscene', 'fromPost', 'ref', 'doctorCosts', 'romeTarget', 'purse', 'effects'];
const MECH_SIDE = ['effects', 'purse', 'mission', 'carry', 'notes'];

for (const card of part.cards) {
  const old = v5.get(card.id);
  const mech = /mechNote/.test(card.authorNote ?? '');
  if (old) {
    for (const key of MECH_TOP) if (!same(card[key], old[key]) && !mech) bad(card.id + '.' + key, 'механика отличается от v5');
    if (!same(card.quote?.ref, old.quote?.ref) && !mech) bad(card.id + '.quote', 'ref цитаты отличается от v5');
    for (const name of ['left', 'right']) {
      if (!old[name]) continue;
      for (const key of MECH_SIDE) if (!same(card[name][key], old[name][key]) && !mech) bad(`${card.id}.${name}.${key}`, 'механика отличается от v5');
      const extra = (card[name].setFlags ?? []).filter(f => !(old[name].setFlags ?? []).includes(f));
      const lost = (old[name].setFlags ?? []).filter(f => !(card[name].setFlags ?? []).includes(f));
      if (lost.length && !mech) bad(`${card.id}.${name}.setFlags`, 'потеряны флаги ' + lost.join(','));
      for (const f of extra) if (!NEW_FLAGS.has(f)) bad(`${card.id}.${name}.setFlags`, 'новый флаг не из SCENARIO §7: ' + f);
    }
    const oldWhen = (old.variants ?? []).map(v => v.when);
    for (const w of oldWhen) if (!(card.variants ?? []).some(v => v.when === w) && !mech) bad(card.id + '.variants', 'потерян вариант ' + w);
  } else if (card.kind === 'card' && !card.cont) {
    bad(card.id, 'новая карточка без cont: true (основные слоты — только из v5)');
  }
  if (card.quote) {
    if (!verses.get(card.quote.ref)?.includes(card.quote.text)) bad(card.id + '.quote', 'цитата не дословна');
    if (!card.quote.by) bad(card.id + '.quote', 'нет атрибуции');
  }
  if (card.left && card.right) textCard(card);
  if (card.cont) {
    for (const name of ['left', 'right']) {
      const s = card[name];
      if (s.effects?.some(v => Math.abs(v) > 5)) bad(card.id + '.' + name, 'у продолжения эффект больше 5');
      if (Math.abs(s.purse ?? 0) > 10) bad(card.id + '.' + name, 'у продолжения кошелёк больше 10');
    }
  }
  if ('thoughts' in card) bad(card.id, 'thoughts удалены в v6');
  if ('heroLine' in card) bad(card.id, 'heroLine удалён в v6');
  if (card.kind === 'ending' && 'homeLine' in card) bad(card.id, 'homeLine удалён — familyLines');
  const intro = card.id === 'cutscene_intro';
  (card.lines ?? []).forEach((l, i) => line(`${card.id}.lines[${i}]`, l));
  (card.lineEvents ?? []).forEach((e, i) => (e.lines ?? []).forEach((l, j) => line(`${card.id}.lineEvents[${i}][${j}]`, l)));
  Object.entries(card.routeLines ?? {}).forEach(([k, l]) => line(`${card.id}.routeLines.${k}`, l));
  (card.panels ?? []).forEach((p, i) => line(`${card.id}.panels[${i}]`, p, { hero: !intro }));
  (card.familyLines ?? []).forEach((l, i) => line(`${card.id}.familyLines[${i}]`, l));
  if (card.letter) [card.letter.base, ...(card.letter.inserts ?? []).map(x => x.text)].forEach((l, i) => line(`${card.id}.letter[${i}]`, l, { hero: false }));
  if (card.fatherLetter) {
    const f = card.fatherLetter;
    [...(f.lines ?? []), ...(f.base ?? []), ...(f.inserts ?? []).map(x => x.text), f.close].forEach((l, i) => line(`${card.id}.fatherLetter[${i}]`, l, { hero: false }));
    if (f.quote && !verses.get(f.quote.ref)?.includes(f.quote.text)) bad(card.id + '.fatherLetter.quote', 'цитата не дословна');
  }
  if (card.kind === 'note') {
    Object.entries(card.line ?? {}).forEach(([k, l]) => line(`${card.id}.line.${k}`, l, { hero: false }));
    (card.drawing ?? []).forEach((d, i) => line(`${card.id}.drawing[${i}]`, d.caption, { hero: false }));
  }
}

console.log(`${file}: карточек ${part.cards.length}, проблем ${problems}`);
process.exitCode = problems ? 1 : 0;
