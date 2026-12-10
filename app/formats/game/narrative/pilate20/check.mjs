import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

export const sourceUrl = new URL('./source/BSA_Pilate_20_Stories.md', import.meta.url);
export const dataUrl = new URL('./data/campaign.json', import.meta.url);

// Strip the Markdown quotation delimiters. Everything inside them is kept verbatim.
export function parseSource(text) {
  const nodes = [];
  const stories = [];
  let current = null;
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const story = /^## ([PG]\d+)\. (.+)$/.exec(line);
    if (story) stories.push({ id: story[1], title: story[2], start: story[1] + '_A' });

    if (line.startsWith('### ')) {
      current = null;
      const heading = /^### ((?:[PG]\d+_[A-Z]+|F\d+|R\d+(?:_[A-Z]+)?)) — (.+)$/.exec(line);
      if (!heading || heading[1] === 'R03') continue;
      current = { id: heading[1], heading: heading[2], text: null, choices: [] };
      nodes.push(current);
      continue;
    }

    const epilogue = /^- `([PG]\d+_E\d+)` — (.+?): «(.+)»\.$/.exec(line);
    if (epilogue) {
      nodes.push({ id: epilogue[1], heading: epilogue[2], text: epilogue[3], choices: [] });
      continue;
    }
    if (!current) continue;
    const quotation = /^«(.+)»\.?$/.exec(line);
    if (quotation && current.text === null) current.text = quotation[1];
    const choice = /^- (Нет|Да|\*\*(?:Наказать|Простить)\*\* \((?:слева|справа)\)) → `([^\x60]+)`\. Эффект: (.+)$/.exec(line);
    if (choice) current.choices.push({
      label: choice[1].replace(/^\*\*(.+)\*\* .+$/, '$1'),
      next: choice[2],
      source_effect: choice[3],
    });
  }
  return { nodes, stories };
}

function verify() {
  const campaign = JSON.parse(readFileSync(dataUrl, 'utf8'));
  const sourceText = readFileSync(sourceUrl, 'utf8');
  const source = parseSource(sourceText);
  const errors = [];
  const check = (ok, msg) => { if (!ok) errors.push(msg); };
  const same = (actual, expected, msg) => {
    try { assert.deepEqual(actual, expected); } catch { errors.push(msg); }
  };
  const byId = new Map(campaign.nodes.map(node => [node.id, node]));
  const sourceById = new Map(source.nodes.map(node => [node.id, node]));
  const continued = {
    F01: 'F02', F02: 'F03', F03: 'R01', R02_PUNISH: 'F05', R02_FORGIVE: 'F05',
  };
  const expectedFamilyTiming = {
    F01: [7, 12], F02: [7, 12], F03: [3, 7], F04: [0, 0], F05: [0, 0],
    R01: [2, 10], R02_PUNISH: [4, 8], R02_FORGIVE: [4, 8],
  };
  const keys = ['pilate', 'treasury', 'order', 'communities'];
  same(Object.keys(campaign.initial_stats), keys, 'Порядок и имена шкал');
  check(Object.values(campaign.initial_stats).every(value => value === 50), 'Старт шкал');
  same(campaign.stories, source.stories, 'Список историй и завязок');
  check(byId.size === campaign.nodes.length, 'Дубликаты ID в данных');
  check(sourceById.size === source.nodes.length, 'Дубликаты ID в источнике');
  for (const node of source.nodes) check(byId.has(node.id), `${node.id}: отсутствует в данных`);
  for (const node of campaign.nodes) {
    const { id, choices, min_other_cards_before_next: min, max_other_cards_before_next: max } = node;
    const author = sourceById.get(id);
    if (!author) { errors.push(`${id}: отсутствует в источнике`); continue; }
    const epilogue = /^[PG]\d+_E\d+$/.test(id);
    const family = /^[FR]/.test(id);
    const expectedRole = epilogue || family ? 'any' : id.startsWith('P') ? 'deputy_prefect' : 'gate_chief';
    const storyId = id.match(/^[PG]\d+|^[FR]/)[0];
    check(node.required_role === expectedRole && node.story_id === storyId, `${id}: роль или story_id`);
    check(node.terminal === (epilogue || id === 'F04' || id === 'F05'), `${id}: terminal`);
    check(node.start === (id.endsWith('_A') || id === 'F01'), `${id}: start`);
    check(author.text && node.text === author.text, `${id}: текст отличается от источника`);
    check(node.source_heading === author.heading, `${id}: подпись из источника`);
    check(node.speaker && node.speaker_role && /^[a-z][a-z0-9_]+$/.test(node.portrait_key), `${id}: говорящий или портрет`);
    check(Number.isInteger(min) && Number.isInteger(max) && min >= 0 && max >= min, `${id}: интервал`);
    if (node.terminal) same([min, max], [0, 0], `${id}: задержка у завершения`);
    if (family) same([min, max], expectedFamilyTiming[id], `${id}: задержка семейной линии`);
    if (!epilogue && !family) check(min >= 1 && max <= 12, `${id}: задержка служебной линии`);
    check(Array.isArray(choices) && choices.length === 2, `${id}: число свайпов`);
    if (choices?.length !== 2) continue;
    if (author.choices.length) {
      same(choices.map(({ label, next, source_effect }) => ({ label, next, source_effect })), author.choices, `${id}: ответы или переходы отличаются от источника`);
    } else {
      same(choices[0], choices[1], `${id}: разные результаты свайпов`);
      check(choices[0].label === 'Далее' && choices[0].next === (continued[id] ?? null), `${id}: пассивный переход`);
    }
    for (const choice of choices) {
      check(choice.next === null || byId.has(choice.next), `${id}: неверный next ${choice.next}`);
      check(node.terminal === (choice.next === null), `${id}: завершение перехода`);
      if (choice.next && byId.has(choice.next) && !family) {
        check(byId.get(choice.next).story_id === storyId, `${id}: переход в другую историю`);
      }
      const effects = choice.effects;
      check(Array.isArray(effects), `${id}: effects`);
      if (!Array.isArray(effects)) continue;
      const limit = family ? 4 : 3;
      check(effects.length <= limit && (effects.length > 0 || !author.choices.length), `${id}: число эффектов`);
      const affected = new Set();
      for (const effect of effects) {
        const key = `${effect.type}:${effect.key ?? ''}`;
        check(!affected.has(key), `${id}: повторный эффект ${key}`);
        affected.add(key);
        if (effect.type === 'flag') {
          check(/^[a-z][a-z0-9_]+$/.test(effect.key) && ['number', 'string', 'boolean'].includes(typeof effect.value), `${id}: флаг ${effect.key}`);
        } else if (effect.type === 'stat') {
          check(!family && !epilogue && keys.includes(effect.key) && [5, 10, 15].includes(Math.abs(effect.delta)), `${id}: эффект шкалы`);
        } else if (effect.type === 'money') {
          check(!family && !epilogue && Number.isInteger(effect.delta) && Math.abs(effect.delta) >= 10 && Math.abs(effect.delta) <= 60 && effect.label, `${id}: кошелёк`);
        } else check(false, `${id}: неизвестный эффект ${effect.type}`);
      }
    }
  }
  same(campaign.nodes.find(node => node.id === 'R01')?.choices.map(choice => choice.other_cards), [[5, 10], [2, 5]], 'Задержки двух маршрутов R01');
  same(campaign.nodes.find(node => node.id === 'F01')?.trigger, { type: 'after_opening', other_cards: [5, 8] }, 'Условие F01');
  same(campaign.nodes.find(node => node.id === 'F04')?.trigger, {
    type: 'once_after_flags', flags: ['family_rome_plan_known', 'demoted'], ordinary_cards: [2, 5],
  }, 'Условие F04');
  same(campaign.nodes.find(node => node.id === 'F05')?.requires, ['family_rome_plan_known', 'family_jesus_rumor_heard'], 'Условие F05');
  for (const variant of byId.get('F04')?.text_variants ?? []) {
    check(sourceText.includes(`«${variant.text}»`) && byId.get('F04').text.includes(variant.replace),
      `F04: неподтверждённый вариант ${variant.when}`);
  }
  const graphReached = new Set();
  function visit(id, path = new Set()) {
    if (path.has(id)) { errors.push(`${id}: цикл`); return; }
    if (!byId.has(id) || graphReached.has(id)) return;
    const nextPath = new Set([...path, id]);
    for (const choice of byId.get(id).choices) if (choice.next) visit(choice.next, nextPath);
    graphReached.add(id);
  }
  for (const id of [...source.stories.map(story => story.start), 'F01', 'F04']) visit(id);
  for (const id of byId.keys()) check(graphReached.has(id), `${id}: недостижим в графе`);
  console.log(`${errors.length} проблем. ${byId.size} карточек, ${campaign.nodes.filter(node => node.terminal && /^[PG]/.test(node.id)).length} эпилогов, ${source.nodes.filter(node => node.choices.length && /^[PG]/.test(node.id)).length} служебных узлов решений.`);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) verify();
