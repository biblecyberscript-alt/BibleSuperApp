// Сборка кампании «20 историй»: node formats/game/build20.mjs [выход] → index.js.
// Логика партии берётся дословно из narrative/pilate20/sim.mjs (эталон), данные — из pilate20/data/campaign.json.
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const read = p => readFileSync(new URL(p, here), 'utf8').replace(/^﻿/, '');
const campaign = JSON.parse(read('narrative/pilate20/data/campaign.json'));
for (const n of campaign.nodes) { delete n.source_heading; for (const c of n.choices) delete c.source_effect; }
let sim = read('narrative/pilate20/sim.mjs');
const fin = sim.slice(sim.indexOf('export function finalText'), sim.indexOf('async function interactive'));
sim = sim.slice(0, sim.indexOf('export function simulate')) + fin;
sim = sim.replace(/^import .*$/gm, '')
  .replace(/^export const campaign = .*$/m, 'const campaign = DATA;')
  .replace(/^export /gm, '');
const snap = 'return { ...frame, screen: outcomes.screens, month, day };';
if (!sim.includes(snap)) throw new Error('sim.mjs изменился: не найден event()');
sim = sim.replace(snap, 'return { ...frame, screen: outcomes.screens, month, day, live: { stats: { ...stats }, wallet, role, monthCards, flags: { ...flags }, money: moneyEntries.slice(), agents: agents.map(agent => ({ index: agent.index, busy: agent.busy, pts: agent.pts, rank: agent.rank })) } };');
const src = read('src/game20.js');
const out = src.replace('/*@DATA*/null', JSON.stringify(campaign)).replace('/*@SIM*/', sim);
writeFileSync(new URL(process.argv[2] || 'index.js', here), out);
console.log((process.argv[2] || 'index.js'), Math.round(out.length / 1024), 'КБ, карт:', campaign.nodes.length);
