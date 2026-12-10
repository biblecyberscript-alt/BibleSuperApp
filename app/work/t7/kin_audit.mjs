// Текстовая проверка подписей родства по всем героям с деревом: node work/t7/kin_audit.mjs [out.json]
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import {fileURLToPath} from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const R = p => fs.readFileSync(path.join(root, p), 'utf8');
let reg; const win = {}; win.BSA = { entities: { data: () => ({ entities: {}, mentions: [] }) }, register: (m, h) => { reg = h; } };
vm.runInNewContext(R('data/characters-v2.js'), { window: win });
vm.runInNewContext(R('formats/dossier/index.js'), { window: win });
const src = R('core/app-v3.js'), a = src.indexOf('function famTree('), b = src.indexOf('/* ---------- Карточка персонажа v2');
const ctx = { ui: {}, avatarOf: () => '', ent: id => ({ name: id.replace('person:', '') }), esc: s => String(s), result: null, famCnt: {}, famHinted: false, window: {innerWidth: 390} };
vm.runInNewContext(src.slice(a, b) + '\nresult = famTree;', ctx);
const out = {}; let rod = 0, desc = 0, n = 0, ppl = 0;
for (const k of Object.keys(win.BSA_CHARS)) {
  const blk = (reg['reader.entity']({ entityId: 'person:' + k }) || {}).block; if (!blk || !blk.familyTree) continue;
  const h = ctx.result(blk.familyTree, 'person:' + k); n++;
  const labs = {}; for (const m of h.matchAll(/<span>([^<]*)<\/span><em>([^<]*)<\/em>/g)) { labs[m[1]] = m[2]; if (/^родственник/.test(m[2])) rod++; if (m[2].length > 22) desc++; ppl++; }
  out[k] = labs;
}
console.log('деревьев', n, 'подписей', ppl, 'родственник', rod, 'длинных(>22)', desc);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
