import fs from 'fs';
import vm from 'vm';
const root = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const win = {}; const ctx = vm.createContext({window: win});
for (const f of ['data/john-v1.js', 'data/entities-v3.js']) vm.runInContext(fs.readFileSync(decodeURIComponent(root) + f, 'utf8'), ctx);
const T = win.BSA_TEXT, E = win.BSA_ENTITIES;
const file = process.argv[2]; const D = JSON.parse(fs.readFileSync(file, 'utf8'));
let errs = 0; const err = m => { errs++; console.log('ERR', m); };
const verse = id => { const m = /^JHN\.(\d+)\.(\d+)$/.exec(id || ''); if (!m) return null; const c = T.chapters[+m[1] - 1]; const v = c && c.verses[+m[2] - 1]; return v ? v.t : null; };
const vn = id => +id.split('.')[2], cn = id => +id.split('.')[1];
const norm = s => s.toLowerCase().replace(/[\[\]]/g, '');
const allText = []; for (const c of T.chapters) for (const v of c.verses) allText.push(norm(v.t));
const inJohn = q => { const n = norm(q).replace(/[.,;:!?…\s]+$/g, '').trim(); return allText.some(t => t.includes(n)); };
const sub = (s, id) => { const t = verse(id); return t && t.includes(s); };
const quotes = (s, where) => { for (const m of s.matchAll(/«([^»]+)»/g)) if (!inJohn(m[1])) err(`${where}: цитата не из Ин: «${m[1]}»`); };
const len = (s, max, where, min = 0) => { if (s.length > max || s.length < min) err(`${where}: длина ${s.length} (${min}-${max})`); };
const coreIds = new Set(E.events.map(e => e.id));
const ents = E.entities;
const rng = ref => { const m = /^JHN\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(ref); return m ? [+m[1], +m[2], +(m[3] || m[2])] : null; };
const refLater = (r, ch, end) => { const m = /^JHN\.(\d+)\.(\d+)/.exec(r); return m && (+m[1] > ch || (+m[1] === ch && +m[2] > end)); };
const textRefs = s => [...s.matchAll(/\((\d+):(\d+)(?:[–-](\d+))?(?:,\s*\d+:\d+)*/g)];
const chapters = Object.keys(D.chapters).map(Number);
for (const [c, ch] of Object.entries(D.chapters)) { len(ch.title, 28, 'chapter ' + c + ' title'); len(ch.thought.text, 320, 'chapter ' + c + ' thought', 160); quotes(ch.thought.text, 'ch' + c); for (const r of ch.thought.refs) if (!verse(r)) err('ch ref ' + r); }
// steps
for (const c of chapters) {
  const st = D.steps.filter(s => s.chapter === c); if (!st.length) { err('нет шагов ' + c); continue; }
  const last = T.chapters[c - 1].verses.length; let exp = 1;
  for (const s of st) {
    if (!verse(s.from) || !verse(s.to) || cn(s.from) !== c || cn(s.to) !== c) err('step ' + s.id);
    if (vn(s.from) !== exp) err(`step ${s.id}: дыра/перекрытие, from ${vn(s.from)} ожидалось ${exp}`);
    exp = vn(s.to) + 1;
    for (const [k, h] of Object.entries(s.hook)) { len(h.text, 120, s.id + ' hook'); if (!h.text.includes('?')) err(s.id + ' hook без ?'); }
  }
  if (exp !== last + 1) err(`ch ${c}: шаги кончаются на ${exp - 1}, в главе ${last}`);
}
const evIds = new Set(D.events.map(e => e.id)), stIds = new Set(D.steps.map(s => s.id));
const factMap = Object.fromEntries(D.facts.map(f => [f.factId, f]));
const usedFacts = new Set(), usedQ = new Set();
for (const c of chapters) { const evs = D.events.filter(e => e.chapter === c); if (evs.length < 1 || evs.length > 3) err('ch ' + c + ' событий ' + evs.length); let prevEnd = 0;
  for (const e of evs.sort((a, b) => rng(a.ref)[1] - rng(b.ref)[1])) { const r = rng(e.ref); if (!r || r[0] !== c) { err(e.id + ' ref'); continue; } if (r[1] <= prevEnd) err(e.id + ' перекрытие'); prevEnd = r[2]; } }
for (const e of D.events) {
  const r = rng(e.ref); const inEv = id => id && /^JHN\.(\d+)\.(\d+)$/.test(id) && cn(id) === r[0] && vn(id) >= r[1] && vn(id) <= r[2];
  len(e.title, 32, e.id + ' title'); if (!/^ev:\d+-[a-z0-9-]+$/.test(e.id)) err(e.id + ' id');
  const st = D.steps.find(s => s.id === e.step); if (!st) err(e.id + ' step'); else if (!(vn(st.from) <= r[1] && vn(st.to) >= r[1])) err(e.id + ' начало вне шага');
  for (const c of e.core) if (!coreIds.has(c)) err(e.id + ' core ' + c);
  for (const p of e.people) if (!ents[p]) err(e.id + ' person ' + p);
  len(e.key.text, 60, e.id + ' key'); if (!sub(e.key.text, e.key.ref)) err(e.id + ' key не подстрока'); if (!inEv(e.key.ref)) err(e.id + ' key вне события');
  len(e.thought.text, 320, e.id + ' thought'); quotes(e.thought.text, e.id + ' thought');
  for (const rr of e.thought.refs) { if (!verse(rr)) err(e.id + ' thought ref ' + rr); else if (refLater(rr, r[0], r[2])) err(e.id + ' спойлер ' + rr); }
  for (const m of textRefs(e.thought.text)) if (+m[1] === r[0] && (+m[2] > r[2] || (m[3] && +m[3] > r[2]))) err(e.id + ' спойлер в тексте ' + m[0]);
  if (e.question) { usedQ.add(e.question); const q = D.questions[e.question]; if (!q) err(e.id + ' нет вопроса'); else {
    if (!inEv(q.verseId)) err(e.question + ' вне события'); if (!sub(q.lines, q.verseId)) err(e.question + ' lines не подстрока');
    if (q.options.length !== 2) err(e.question + ' вариантов != 2'); q.options.forEach(o => len(o, 22, e.question + ' option'));
    quotes(q.reply.text, e.question + ' reply'); for (const rr of q.reply.refs) { if (!verse(rr)) err(e.question + ' reply ref ' + rr); else if (refLater(rr, r[0], r[2])) err(e.question + ' спойлер ' + rr); }
    for (const m of textRefs(q.reply.text)) if (+m[1] === r[0] && (+m[2] > r[2] || (m[3] && +m[3] > r[2]))) err(e.question + ' спойлер в тексте ' + m[0]);
    if (q.reply.refs.length === 0 || !/\(\d+:\d+/.test(q.reply.text)) err(e.question + ' reply без адреса');
    const want = 'truth:sin'; if (q.truth !== want) err(e.question + ' truth ' + q.truth);
    if (!/^[A-ЯЁ]/.test(q.text) && false) err('q text'); } }
  if (!e.facts || e.facts.length < 1 || e.facts.length > 3) err(e.id + ' фактов ' + (e.facts || []).length);
  for (const f of e.facts || []) { usedFacts.add(f); const F = factMap[f]; if (!F) { err(e.id + ' нет факта ' + f); continue; } if (F.event !== e.id) err(f + ' event != ' + e.id); if (!inEv(F.verseId)) err(f + ' вне события'); }
}
for (const [k] of Object.entries(D.questions)) if (!usedQ.has(k)) err('вопрос не используется ' + k);
for (const F of D.facts) {
  if (!usedFacts.has(F.factId)) err('факт не используется ' + F.factId);
  if (!sub(F.phrase, F.verseId)) err(F.factId + ' phrase не подстрока');
  if (F.about && !ents[F.about]) err(F.factId + ' about ' + F.about);
  if (F.about && !['events', 'mission', 'life', 'legacy'].includes(F.cat)) err(F.factId + ' cat');
  F.body.forEach(b => quotes(b, F.factId + ' body'));
  for (const s of F.sources) { if (s.text) err(F.factId + ' source text запрещён'); if (s.john && !verse(s.john)) err(F.factId + ' source john ' + s.john); if (!s.ref || !s.title) err(F.factId + ' source'); }
}
console.log(`шагов ${D.steps.length}, событий ${D.events.length}, вопросов ${Object.keys(D.questions).length}, фактов ${D.facts.length}; ошибок ${errs}`);
process.exit(errs ? 1 : 0);
