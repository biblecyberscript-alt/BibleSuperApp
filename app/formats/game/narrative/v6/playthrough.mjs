// Пять сквозных прохождений (по одному на путь) как читаемый сценарий: ../PLAYTHROUGHS.md
// Запуск: node playthrough.mjs
import fs from 'node:fs';
import { loadGame, play } from './sim.mjs';

const game = loadGame();
const say = l => typeof l === 'string' ? l : `**${l.by}:** ${l.text ?? l.caption}`;
const who = s => s ? [s.role, s.name].filter(Boolean).join(' ') : '';
const POSTS = { toll: 'Застава (мытарь)', gate: 'Овечьи ворота', temple: 'Стол при Храме', market: 'Рынок Кесарии', held: '«Удержался»' };
const SHIFT = { 1: 'Смена 1 · заместитель', 2: 'Смена 2 · заместитель', 3: 'Смена 3' };

// Ищем по партии случайного стиля на каждый путь, с поиском и хотя бы одним продолжением.
const found = {};
for (let party = 0; Object.keys(found).length < 5 && party < 20000; party++) {
  const state = play(game, 4, party, true);
  if (found[state.post]) continue;
  if (!state.flags.has('search_' + state.post)) continue;
  found[state.post] = state;
}

const out = ['# Пять прохождений v6', '',
  'Собрано `v6/playthrough.mjs` из данных v6: случайный игрок, по одной партии на путь. Так игра читается подряд. ← / → — выбор игрока.', ''];
for (const post of Object.keys(POSTS)) {
  const state = found[post];
  if (!state) continue;
  out.push(`## ${POSTS[post]}`, '');
  let shift = 0;
  for (const t of state.trace) {
    if (t.shift !== shift && t.card) { shift = t.shift; out.push(`### ${SHIFT[shift]}${shift === 3 ? ' · ' + POSTS[post] : ''}`, ''); }
    if (t.card) {
      const card = game.byId.get(t.card);
      out.push(`**${who(t.speaker)}**${card.cont ? ' (продолжает)' : ''}: «${t.text}»`);
      if (t.quote) out.push(`> *${t.quote.by}* «${t.quote.text}»`);
      out.push(`*${t.ask}*  `, `${t.side === 'left' ? '←' : '→'} **${t.label}** — ${t.outcomeBy ? `${t.outcomeBy}: «${t.outcome}»` : t.outcome}`, '');
    } else if (t.note) {
      out.push(`🖍 *Рисунок Ноа* — ${who(t.by)}: подпись «${t.caption}»`, '');
    } else if (t.home) {
      const ru = id => game.ledger.items.concat(game.ledger.extras).find(item => item.id === id)?.label ?? id;
      const ill = { sick: 'больна', worse: 'хуже', easier: 'легче', grave: 'тяжело' };
      out.push(`### Дом ${t.home.at(-1)}`, '', `*Ведомость:* оплачено — ${t.checked.map(ru).join(', ') || '—'}; не оплачено — ${t.unpaid.map(ru).join(', ') || '—'}; дочь — ${ill[t.illness] ?? '—'}.`, '');
      t.lines.forEach(l => out.push(`- ${l}`));
      out.push('');
    } else if (t.event) {
      const card = game.byId.get(t.event);
      if (card?.kind === 'cutscene') {
        out.push(`### Катсцена \`${t.event}\``, '');
        const transfer = game.byId.get('transfer_' + state.post);
        const fill = s => (s ?? '').replace(/\{(\w+)\}/g, (m, k) => transfer?.bindings?.[k] ?? m);
        card.panels.forEach(p => out.push(`- ${p.by ? `**${fill(p.by)}:** ` : ''}${fill(p.caption)} — *${fill(p.shows)}*`));
        out.push('');
      } else if (card && /^(cause_|crisis_|transfer_|notice_|dep_mission)/.test(t.event)) {
        out.push(`📄 \`${t.event}\`: ${(card.lines ?? []).map(say).join(' ')}`, '');
      }
    }
  }
  const e = state.ending;
  out.push('### Концовка «Дело с именем»', '', ...e.lines.map(l => `- ${l}`), '', '**Письмо начальника:**', ...e.letter.map(l => `> ${l}`), '',
    '**Письмо отца:**', ...e.father.map(l => `> ${l}`), '', e.family ? `${e.family}` : '', '');
}
fs.writeFileSync(new URL('../PLAYTHROUGHS.md', import.meta.url), out.join('\n'));
console.log('PLAYTHROUGHS.md', out.length, 'строк, путей', Object.keys(found).length);
