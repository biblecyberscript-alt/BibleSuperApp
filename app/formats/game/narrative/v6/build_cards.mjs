// Собирает читаемый ../CARDS.md из A/B/C JSON. Запуск: node build_cards.mjs
import fs from 'fs';
const dir = new URL('.', import.meta.url);
const rd = f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
const A = rd('A_deputy.json'), B = rd('B_posts.json'), C = rd('C_falls.json');
const SC = ['Нач', 'Храм', 'Нар', 'Казна'];
const eff = e => (e || []).map((v, i) => v ? `${SC[i]} ${v > 0 ? '+' : ''}${v}` : '').filter(Boolean).join(', ') || '—';
const side = (s, a) => s ? `| ${a} | ${s.label} | ${eff(s.effects)}${s.purse ? `, кошелёк ${s.purse > 0 ? '+' : ''}${s.purse}` : ''} | ${s.outcomeBy ? `outcomeBy **${s.outcomeBy}** · ` : ''}${s.outcome || ''}${(s.setFlags || []).length ? ` · флаги: ${s.setFlags.map(f => '`' + f + '`').join(', ')}` : ''}${(s.notes || []).length ? ` · дело: ${s.notes.join(', ')}` : ''}${s.mission ? ` · приказ ${s.mission}` : ''}${s.carry ? ` · перенос: ${JSON.stringify(s.carry)}` : ''} |` : '';
const say = l => typeof l === 'string' ? l : `${l.by ? `**${l.by}:** ` : ''}${l.text ?? l.caption}`;
const who = c => c.speaker ? [c.speaker.role, c.speaker.name].filter(Boolean).join(' ') : '';
let out = [];
const card = c => {
  out.push(`#### ${c.id} · ${who(c)}${c.cont ? ' · продолжение визита' : ''}${c.spare ? ' · запасная' : ''}${c.vtype ? ` · ${c.vtype}` : ''}${c.pressure ? ` · давление: ${c.pressure.join(', ')}` : ''}`);
  if (c.beat) out.push(`- beat: \`${c.beat}\``);
  if (c.prop) out.push(`- prop: ${c.prop}`);
  if (c.requires) out.push(`- условие: \`${c.requires}\``);
  if (c.shiftRule) out.push(`- **Правило смены:** «${c.shiftRule}»`);
  if (c.text) out.push(`- text: «${c.text}»`);
  (c.variants || []).forEach(v => out.push(`- при \`${v.when}\`: ${v.speaker ? `${who(v)} · ` : ''}«${v.text}»${v.ask ? ` · ask: «${v.ask}»` : ''}`));
  if (c.quote) out.push(`- выписка: *${c.quote.by}* «${c.quote.text}» (${c.quote.ref})`);
  if (c.preLines) c.preLines.forEach(l => out.push(`- до ведомости: ${say(l)}`));
  if (c.lines) c.lines.forEach(l => out.push(`- ${say(l)}`));
  (c.lineEvents || []).forEach(({ when, lines, notes }) => {
    out.push(`- при \`${when}\``);
    lines.forEach(line => out.push(`  - ${say(line)}`));
    if (notes?.length) out.push(`  - дело: ${notes.join(', ')}`);
  });
  if (c.panels) {
    const transfers = C.cards.filter(transfer => transfer.cutscene === c.id);
    for (const transfer of transfers.length ? transfers : [null]) {
      const fill = text => text.replace(/\{(\w+)\}/g, (token, key) => transfer?.bindings?.[key] ?? token);
      if (transfer) out.push(`- \`${transfer.id}\``);
      const indent = transfer ? '  ' : '';
      c.panels.forEach((p, i) => out.push(`${indent}- кадр ${i + 1}: ${p.by ? `**${fill(p.by)}:** ` : ''}${fill(p.caption)} — *${fill(p.shows)}*`));
    }
  }
  if (c.ask) out.push(`- **ask: «${c.ask}»**`);
  if (c.left || c.right) { out.push('', '| | Вариант | Эффекты | Исход |', '|---|---|---|---|', side(c.left, '←'), side(c.right, '→')); }
  if (c.effects && !c.left) out.push(`- эффект: ${eff(c.effects)}`);
  if (c.purse && !c.left) out.push(`- кошелёк: ${c.purse} денариев`);
  if (c.routeLines) for (const [post, line] of Object.entries(c.routeLines)) out.push(`- \`${post}\`: ${say(line)}`);
  if (c.kind === 'note') {
    for (const [post, b] of Object.entries(c.bringer ?? {})) out.push(`- приносит (\`${post}\`): ${[b.role, b.name].filter(Boolean).join(' ')} — «${c.line?.[post] ?? ''}»`);
    (c.drawing ?? []).forEach(d => out.push(`- рисунок при \`${d.when}\`: *${d.shows}* — подпись «${d.caption}»`));
  }
  if (c.fatherLetter) {
    const f = c.fatherLetter;
    out.push(`- **письмо отца** (${who({ speaker: f.from })}):`);
    [...(f.lines ?? []), ...(f.base ?? [])].forEach(l => out.push(`  - «${l}»`));
    if (f.quote) out.push(`  - выписка: *${f.quote.by}* «${f.quote.text}» (${f.quote.ref})`);
    (f.inserts ?? []).forEach(x => out.push(`  - при \`${x.when}\`: «${x.text}»`));
    if (f.close) out.push(`  - «${f.close}»`);
  }
  (c.familyLines ?? []).forEach(l => out.push(`- семья при \`${l.when}\`: ${say(l)}`));
  if (c.doctorCosts) out.push(`- Лекарь в месяц (денарии): ${Object.entries(c.doctorCosts).map(([post, cost]) => `\`${post}\` ${cost}`).join(', ')}`);
  if (c.letter) { out.push(`- письмо (${who({ speaker: c.letter.from })}): «${c.letter.base}»`); (c.letter.inserts || []).forEach(x => out.push(`  - при \`${x.when}\`: «${x.text}»`)); }
  for (const n of ['left', 'right']) if (c[n]?.familyLine) out.push(`- дом 2 после ${n === 'left' ? '←' : '→'}: ${say(c[n].familyLine)}`);
  for (const n of ['left', 'right']) if (c[n]?.next) out.push(`- ${n === 'left' ? '←' : '→'} продолжение: \`${c[n].next}\``);
  if (c.authorNote) out.push(`- *для авторов:* ${c.authorNote}${c.ref ? ` (${c.ref})` : ''}`);
  out.push('');
};
const sec = (t, list) => { if (!list.length) return; out.push(`### ${t}`, ''); list.sort((a, b) => (a.shift || 0) - (b.shift || 0) || (a.order || 99) - (b.order || 99) || (a.spare ? 1 : 0) - (b.spare ? 1 : 0)).forEach(card); };
out.push('# «Слон в претории» (рабочее название): карточки прототипа v6', '',
  '**Статус: v6 УТВЕРЖДЕНО Самуилом 2026-11-27.** Сюжет — [SCENARIO.md](SCENARIO.md). Утверждённая v5 — `archive/CARDS_v5.md`. Собрано скриптом `v6/build_cards.mjs` из `v6/A_deputy.json`, `B_posts.json`, `C_falls.json`. Правки вносить в JSON, потом пересобрать. Правила — [NARRATIVE.md](NARRATIVE.md). Эффекты: [Начальство, Храм, Народ, Казна].', '');
const k = (arr, f) => arr.cards.filter(f);
out.push('## Вступление'); sec('Катсцена', k(C, c => c.kind === 'cutscene' && /intro/.test(c.id)));
out.push('## Заместитель: смены 1–2');
sec('Смена 1', k(A, c => c.kind === 'card' && c.shift === 1)); sec('Смена 2', k(A, c => (c.kind === 'card' || c.kind === 'note') && c.shift === 2));
out.push('### Приказы', '', '```json', JSON.stringify(A.missions, null, 1), '```', '');
out.push('## Падение'); sec('Звонки', k(C, c => c.kind === 'notice')); sec('События-причины и кризис', k(C, c => c.kind === 'event'));
sec('Лазейки', k(A, c => c.kind === 'loophole')); sec('Патовые сцены', k(C, c => c.kind === 'pat')); sec('Приказы о переводе', k(C, c => c.kind === 'transfer'));
sec('Катсцена перевода', k(C, c => c.kind === 'cutscene' && !/intro/.test(c.id)));
const P = { toll: 'Мытарь', gate: 'Начальник караула', temple: 'Посредник при Храме', market: 'Надзиратель рынка', held: '«Удержался» (заместитель)' };
out.push('## Смена 3'); for (const p in P) sec(P[p], k(B, c => c.post === p));
out.push('## Дом и рисунки', '', '### Ведомость', '',
  '| Статья | Заместитель и «Удержался» | Нижние должности | Когда |', '|---|---|---|---|');
const { items, extras, chains, tier, move, defaults } = C.ledger;
for (const item of items) {
  const [id, field] = item.costByPost?.split('.') ?? [];
  const byPost = id ? C.cards.find(c => c.id === id)[field] : null;
  const price = level => [item.cost, ...(item.costIf ?? []).map(entry => entry.cost)]
    .map(cost => typeof cost === 'number' ? cost : cost[level]).join(' / ');
  const lowerPrices = byPost ? Object.entries(byPost).filter(([post]) => tier[post] !== tier.held)
    .map(([post, cost]) => `${P[post]} — ${cost}`).join(' · ') : price(tier.toll);
  const when = [item.locked ? 'Обязательно' : '', item.fromHome ? `С дома ${item.fromHome}` : '',
    ...(item.costIf ?? []).map(entry => `снижение при \`${entry.when}\``)].filter(Boolean).join(' · ');
  out.push(`| ${item.label} | ${byPost?.held ?? price(tier.deputy)} | ${lowerPrices} | ${when || 'Каждый отработанный месяц'} |`);
}
out.push(`| ${C.ledger.rows.move} | — | ${move} | Обязательно при переводе в доме 2 |`, '',
  `В доме 2 жильё, хлеб и масло идут по уровню прожитого месяца. Снятие галочек при нехватке денег идёт с разовой траты, затем ${defaults.uncheckOrder.map(id => items.find(item => item.id === id).label.toLowerCase()).join(' → ')}.`, '',
  '| Дом | Разовая трата | Цена | Последствие |', '|---|---|---|---|');
for (const extra of extras) {
  out.push(`| ${extra.home} | ${extra.label} | ${extra.cost} | ${extra.effect} ${extra.setFlags.map(flag => `\`${flag}\``).join(', ')} |`);
}
out.push('', '| Статья | Шаг 1 | Шаг 2 | Шаг 3 (кампания) |', '|---|---|---|---|');
for (const item of items) {
  const steps = chains[item.chain].map(step => `${step.word} (\`${step.set}\`)${step.note ? ` ${step.note}` : ''}`);
  out.push(`| ${item.label} | ${steps.join(' | ')} |`);
}
out.push('', C.ledger.easier, '');
sec('Дом', k(C, c => c.kind === 'home'));
sec('Рисунок Ноа в смене 3', k(C, c => c.kind === 'note'));
out.push('## Концовки'); sec('Концовки', k(C, c => c.kind === 'ending'));
out.push('## Новые записи дела', '', '| ID | Текст | Стих |', '|---|---|---|');
[...(A.records || []), ...(B.records || []), ...(C.records || [])].forEach(r => out.push(`| ${r.id} | ${r.text} | ${r.ref || ''} |`));
fs.writeFileSync(new URL('../CARDS.md', dir), out.join('\n') + '\n');
console.log('CARDS.md lines', out.length);
