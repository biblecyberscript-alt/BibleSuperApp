// Подбор цели «Рим»: распределение кошелька в конце партии по стилям. node rome_tune.mjs [партий]
import { play } from './sim.mjs';
const money = ch => ch.effects.find(e => e.type === 'money')?.delta ?? 0;
function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let v = Math.imul(s ^ s >>> 15, 1 | s); v ^= v + Math.imul(v ^ v >>> 7, 61 | v); return ((v ^ v >>> 14) >>> 0) / 4294967296; }; }
function pick(style, node, r) {
  if (node.choices[0].label === node.choices[1].label) return 0;
  if (style === 'honest' && node.honest_choice !== undefined) return node.honest_choice;
  if (style === 'greedy') { const [l, rr] = node.choices.map(money); if (l !== rr) return Number(rr > l); if (node.greedy_choice !== undefined) return node.greedy_choice; }
  return r() < .5 ? 0 : 1;
}
function run(style, send, seed) {
  const r = rnd(seed ^ 0x730B55A3), g = play(seed); let x = g.next(), w;
  while (!x.done) { const f = x.value; if (f.kind === 'final') w = f.wallet; x = g.next(f.kind === 'card' ? pick(style, f.node, r) : f.kind === 'ledger' ? (send ? undefined : []) : undefined); }
  return w;
}
const N = +(process.argv[2] || 3000), rows = { 'жадный без пересылок': ['greedy', false], 'жадный с пересылками': ['greedy', true], 'честный': ['honest', true] };
const res = Object.fromEntries(Object.entries(rows).map(([k, [st, se]]) => [k, Array.from({ length: N }, (_, i) => run(st, se, i + 1))]));
for (const t of (process.argv[3] || "195,196,197,198,199,200,201,202,203,204,260,270,280,290,300").split(",").map(Number)) console.log(t, Object.entries(res).map(([k, a]) => k + ' ' + (100 * a.filter(w => w >= t).length / N).toFixed(1) + '%').join(' · '));
