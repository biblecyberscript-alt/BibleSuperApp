// Сверка движка (index.js, кампания «20 историй») с эталоном narrative/pilate20/sim.mjs: node formats/game/test_engine20.mjs [партий на стиль]
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { simulate, styles } from './narrative/pilate20/sim.mjs';
const tmp = fileURLToPath(new URL('_test20_index.js', import.meta.url));
execSync('node "' + fileURLToPath(new URL('build20.mjs', import.meta.url)) + '" _test20_index.js');
const store = {};
const BSA = { register() {}, storage: { get: (a, k, d) => store[k] ?? d, set: (a, k, v) => (store[k] = v, true) }, progress: { summary: () => ({ journey: [], chapters: { read: 21, total: 21 } }) } };
const ctx = { window: { BSA }, console, Date, Math, JSON };
vm.runInNewContext(readFileSync(tmp, 'utf8'), ctx);
const E = ctx.window.BSA_GAME;
const runs = +(process.argv[2] || 2000);
let bad = 0, games = 0, screens = 0, extras = 0;
const sig = f => f.kind + ':' + (f.node ? f.node.id : '') + ':' + JSON.stringify(f.live ? [f.live.stats, f.live.wallet] : [f.stats, f.wallet]);
for (const style of styles) for (let seed = 1; seed <= runs; seed++) {
  const ref = simulate(style, seed, true).frames;
  const s = E.session(seed);
  for (let i = 0; i < ref.length; i++) {
    for (let k = 0; s.extra && k < 10; k++) { const x = s.screen; s.act(x.input === 'swipe' ? { t: 'swipe', side: 'left' } : { t: 'tap' }); extras++; }
    const f = ref[i], g = s.frame, scr = s.screen;
    if (f.kind !== g.kind || (f.node && f.node.id) !== (g.node && g.node.id) || (f.kind === 'ledger' && (f.wallet !== g.wallet)) || (f.kind === 'final' && f.wallet !== g.wallet)) {
      if (bad++ < 5) console.log('расхождение', style, seed, i, f.kind, f.node && f.node.id, '≠', g.kind, g.node && g.node.id);
      break;
    }
    screens++;
    if (f.kind === 'final') break;
    let a;
    if (scr.input === 'swipe') a = { t: 'swipe', side: f.selected === 1 ? 'right' : 'left' };
    else if (scr.input === 'ledger') a = { t: 'ledger', checked: scr.items.map(x => x.id) };
    else if (scr.input === 'order') a = { t: 'send', team: [f.selected] };
    else a = { t: i % 2 ? 'swipe' : 'tap', side: 'left' };
    if (!s.act(a)) { if (bad++ < 5) console.log('отказ действия', style, seed, i, f.kind); break; }
  }
  games++;
}
// журнал: повтор с записанным зерном даёт тот же экран
const r1 = E.replay([{ t: 'seed', seed: 77, v: E.VERSION }, { t: 'tap' }, { t: 'swipe', side: 'right' }]);
const s2 = E.session(77); s2.act({ t: 'tap' }); s2.act({ t: 'swipe', side: 'right' });
if (r1.screen.id !== s2.screen.id) { bad++; console.log('повтор журнала расходится'); }
console.log('доп. экранов', extras); console.log('партий', games, 'экранов', screens, 'расхождений', bad);
process.exitCode = bad ? 1 : 0;
