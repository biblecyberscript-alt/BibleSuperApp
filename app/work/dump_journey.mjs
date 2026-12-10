// Выдача «Пути» для экранов: node work/dump_journey.mjs 1,2,3,4,10 [chapter]
import {readFileSync, readdirSync} from 'node:fs'; import vm from 'node:vm';
const root = new URL('../', import.meta.url), src = p => readFileSync(new URL(p, root), 'utf8');
const files = ['data/john-v1.js', 'data/entities-v3.js', 'core/sdk.js', ...readdirSync(new URL('formats/', root), {withFileTypes: true}).filter(e => e.isDirectory()).map(e => 'formats/' + e.name + '/index.js').sort()];
const vals = new Map(), window = {localStorage: {getItem: k => vals.get(k) || null, setItem: (k, v) => vals.set(k, v)}, console}; window.window = window;
const ctx = vm.createContext({window}); for (const f of files) vm.runInContext(src(f), ctx);
const B = window.BSA; (process.argv[2] || '').split(',').filter(Boolean).forEach(c => B.progress.markRead('JHN.' + c));
const ch = process.argv[3]; const j = B.zone('pages', Object.assign({page: 'journey'}, ch ? {chapterId: 'JHN.' + ch} : {})).find(p => p.id === 'journey').journey;
const o = JSON.parse(JSON.stringify(j));
console.log(JSON.stringify(Object.assign({}, o, {nodes: o.nodes.length, segments: o.segments.length}), null, 1));
console.log(o.nodes.map(n => [n.id, n.kind, n.state, n.chapter, n.stage, n.title, (n.refs||[]).map(r=>r.label).join(' · '), n.place, (n.participants||[]).length, (n.facts||[]).map(f=>f.open?'F':'?').join(''), n.dispute?'D':''].join(' | ')).join('\n'));
console.log(JSON.stringify(o.nodes.find(n=>n.id===(process.argv[4]||"event:jhn-4-well"))));
