// Проход партии «Слон в претории» по движку: какие сцены приходят и какие у них поля. node work/dump_game.mjs [seed]
import {readFileSync} from 'node:fs'; import vm from 'node:vm';
const root = new URL('../', import.meta.url), src = p => readFileSync(new URL(p, root), 'utf8');
const vals = new Map(), window = {localStorage: {getItem: k => vals.get(k) || null, setItem: (k, v) => vals.set(k, v)}, BSA_ENTITIES: {entities: {}, mentions: [], routes: [], events: []}, console};
const ctx = vm.createContext({window, Date, console});
for (const f of ['core/sdk.js', ...['dossier','game','illustrations','map','research'].map(x => 'formats/' + x + '/index.js')]) vm.runInContext(src(f), ctx, {filename: f});
const B = window.BSA; B.demo.enableAll(); B.demo.readAll();
try { B.setEnabled('bsa.game', true); } catch (e) {}
const get = () => JSON.parse(JSON.stringify(B.zone('pages', {chapterId: 'JHN.18'}).filter(p => p.formatId === 'bsa.game')[0].sections[0]));
let seed = +(process.argv[2] || 1); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const seen = {}; let n = 0;
while (n++ < 400) {
  const g = get(), s = g.screen; if (!s) { console.log('no screen', Object.keys(g)); break; }
  const k = s.kind + (s.tone ? ':' + s.tone : '') + (s.hand ? ':' + s.hand : '');
  if (!seen[k]) { seen[k] = 1; console.log('=== ' + k, JSON.stringify(s).slice(0, 700)); if (n === 1) console.log('HUD', JSON.stringify(g.hud), '\nTABLE', JSON.stringify(g.table), '\nAGENTS', JSON.stringify(g.agents).slice(0, 400), '\nCASE', JSON.stringify(g.case).slice(0, 200)); }
  let a;
  switch (s.input) {
    case 'swipe': a = {t: 'swipe', side: rnd() < .5 ? 'left' : 'right'}; break;
    case 'order': a = rnd() < .7 ? {t: 'send', team: g.agents.map((x, i) => x.free ? i : -1).filter(i => i >= 0).slice(0, (s.slots || []).length || 1)} : {t: 'defer'}; break;
    case 'ledger': a = {t: 'ledger', checked: s.items.filter(() => rnd() < .6).map(i => i.id)}; break;
    case 'finale': console.log('FINALE reached at', n, 'ending', g.ending); process.exit(0);
    default: a = {t: 'tap'};
  }
  const ok = B.command('bsa.game', 'act', {chapterId: 'JHN.18', action: a});
  if (ok === false) { console.log('REJECTED', s.input, JSON.stringify(a)); break; }
}
