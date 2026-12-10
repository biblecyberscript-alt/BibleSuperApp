// Сверка движка формата с симулятором: node formats/game/test_engine.mjs [партий на стиль]
// Решения из трасс sim.mjs (свайпы, приказы, ведомость) прогоняются через движок index.js; итог должен совпасть.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { loadGame, play } from './narrative/v6/sim.mjs';

const N = Number(process.argv[2] || 1500);
const store = {};
let impl = null;
const BSA = { register(m, i) { impl = i; }, extensions: () => [], storage: { get: (a, k, d) => store[k] ?? d, set: (a, k, v) => (store[k] = v, true) },
  progress: { summary: () => ({ journey: [{ chapterId: 'JHN.18' }], chapters: { read: 21, total: 21 } }) } };
const ctx = { window: { BSA } };
vm.runInNewContext(readFileSync(new URL('index.js', import.meta.url), 'utf8'), ctx);
const E = ctx.window.BSA_GAME;
const game = loadGame();
const sorted = s => [...s].sort().join(',');

function drive(trace) {
  const swipes = trace.filter(x => x.card), missions = trace.filter(x => x.mission), sents = trace.filter(x => x.sent),
    homes = trace.filter(x => x.home);
  const ses = E.session();
  let later = null, guard = 0;
  while (ses.screen.kind !== 'finale') {
    assert.ok(guard++ < 400, 'Зацикливание');
    const sc = ses.screen, S = ses.S;
    if (later && S.mission && S.at === later.at && sc.kind === 'card') {
      assert.ok(ses.act({ t: 'send', team: later.team }), 'send later'); later = null; continue;
    }
    let a;
    if (sc.kind === 'card') {
      const sw = swipes.shift();
      assert.equal(sc.id, sw.card, 'порядок карт');
      a = { t: 'swipe', side: sw.side };
    } else if (sc.kind === 'order') {
      const m = missions.shift();
      if (m.branch === 'now') a = { t: 'send', team: sents.shift().team.map(n => E.AGENTS.indexOf(n)) };
      else {
        a = { t: 'defer' };
        if (m.branch === 'later') later = { at: S.mission.opened + S.mission.data.deadlineCards - 1, team: sents.shift().team.map(n => E.AGENTS.indexOf(n)) };
      }
    } else if (sc.kind === 'ledger') a = { t: 'ledger', checked: homes.shift().checked };
    else a = { t: 'tap' };
    assert.ok(ses.act(a), 'действие отклонено: ' + sc.kind + ' ' + JSON.stringify(a));
  }
  assert.equal(swipes.length, 0, 'остались свайпы');
  return ses;
}

let games = 0;
for (let style = 0; style < 5; style++) for (const layout of [undefined, 0, 1, 2, 3]) {
  for (let party = 0; party < N / 5; party++) {
    const st = play(game, style, party, true, undefined, layout ?? undefined);
    const ses = drive(st.trace), S = ses.S;
    const tag = `стиль ${style} раскладка ${layout} партия ${party}`;
    assert.equal(S.post, st.post, tag + ' post');
    assert.equal(S.purse, st.purse, tag + ' purse');
    assert.equal(JSON.stringify(S.scales), JSON.stringify(st.scales), tag + ' scales');
    assert.equal(S.illness, st.illness, tag + ' illness');
    assert.equal(sorted(S.family), sorted(st.family), tag + ' family');
    assert.equal(sorted(S.flags), sorted(st.flags), tag + ' flags');
    assert.equal(S.notes.size, st.notes.size, tag + ' notes');
    assert.equal(S.turns, st.turns, tag + ' turns');
    assert.equal(JSON.stringify(S.ending.letter), JSON.stringify(st.ending.letter), tag + ' letter');
    assert.equal(JSON.stringify(S.ending.father), JSON.stringify(st.ending.father), tag + ' father');
    games++;
  }
}
// Команды формата через хранилище: старый путь «Да/Нет» доходит до финала.
let steps = 0;
while (!impl.pages({ chapterId: 'JHN.18' }).sections[0].finished) {
  assert.ok(impl.commands.choose({ chapterId: 'JHN.18', choice: steps % 3 ? 'yes' : 'no' }), 'choose'); assert.ok(++steps < 300);
}
const sec = impl.pages({ chapterId: 'JHN.18' }).sections[0];
assert.equal(sec.screen.kind, 'finale');
assert.ok(impl.commands.restart({ chapterId: 'JHN.18' }));
assert.equal(impl.pages({ chapterId: 'JHN.18' }).sections[0].screen.kind, 'cutscene');
console.log(`OK: ${games} партий совпали с sim.mjs; старый путь «Да/Нет» — ${steps} шагов до финала (${sec.ending}).`);
