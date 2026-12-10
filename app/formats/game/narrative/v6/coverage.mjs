// Какие условия (`when`) ни разу не срабатывают за много партий — мёртвый текст.
// Запуск: node coverage.mjs [партий на стиль]
import { loadGame, play } from './sim.mjs';

const games = Number(process.argv[2] ?? 4000);
const game = loadGame();
const hits = new Map();
for (const card of game.byId.values()) {
  const groups = { variants: card.variants, lineEvents: card.lineEvents, letter: card.letter?.inserts,
    father: card.fatherLetter?.inserts, family: card.familyLines, drawing: card.drawing };
  for (const [group, list] of Object.entries(groups)) {
    for (const entry of list ?? []) {
      const key = `${card.id} · ${group} · ${entry.when}`;
      hits.set(key, 0);
      const test = entry.matches;
      entry.matches = state => {
        const ok = test(state);
        if (ok) hits.set(key, hits.get(key) + 1);
        return ok;
      };
    }
  }
}
for (let style = 0; style < 5; style++) for (let party = 0; party < games; party++) play(game, style, party, true);
const dead = [...hits].filter(([, n]) => n === 0).map(([key]) => key);
console.log(`условий ${hits.size}, ни разу не сработали ${dead.length}:`);
dead.forEach(key => console.log('  ' + key));
