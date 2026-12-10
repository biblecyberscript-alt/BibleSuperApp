import fs from 'fs';
const file = process.argv[2]; const D = JSON.parse(fs.readFileSync(file, 'utf8'));
global.window = {}; (0, eval)(fs.readFileSync('data/john-v1.js', 'utf8'));
const T = {}; let ALL = '';
for (const c of window.BSA_TEXT.chapters) for (const v of c.verses) { T[v.id] = v.t; ALL += v.t + '\n'; }
const ent = fs.readFileSync('data/entities-v3.js', 'utf8');
const ids = new Set([...ent.matchAll(/"([a-z]+:[a-z0-9-]+)"/g)].map(m => m[1]));
const errs = []; const E = (m) => errs.push(m);
const num = id => { const p = id.split('.'); return [+p[1], +p[2]]; };
const cmp = (a, b) => { const x = num(a), y = num(b); return x[0] - y[0] || x[1] - y[1]; };
const range = ref => { const m = ref.match(/^JHN\.(\d+)\.(\d+)(?:-(\d+))?$/); return m ? {ch: +m[1], a: +m[2], b: +(m[3] || m[2])} : null; };
const inEv = (ev, vid) => { const r = range(ev.ref), [c, v] = num(vid); return c === r.ch && v >= r.a && v <= r.b; };
const quotes = (s, w) => { for (const m of s.matchAll(/«([^»]+)»/g)) if (!ALL.includes(m[1])) E(`${w}: цитата не найдена в Ин: «${m[1]}»`); };
const len = (s, n, w) => { if (s.length > n) E(`${w}: длина ${s.length} > ${n}`); };
const evs = Object.fromEntries(D.events.map(e => [e.id, e])); const qs = D.questions; const fs_ = Object.fromEntries(D.facts.map(f => [f.factId, f]));
const stepIds = new Set(D.steps.map(s => s.id));
// главы
for (const [c, ch] of Object.entries(D.chapters)) { len(ch.title, 28, 'ch' + c + '.title'); const t = ch.thought.text.length; if (t < 160 || t > 320) E(`ch${c}.thought длина ${t}`); quotes(ch.thought.text, 'ch' + c); ch.thought.refs.forEach(r => { if (!T[r]) E('ref ' + r); }); }
// шаги
for (const c of Object.keys(D.chapters)) {
  const st = D.steps.filter(s => s.chapter == c).sort((a, b) => cmp(a.from, b.from));
  const n = window.BSA_TEXT.chapters[c - 1].verses.length;
  if (!st.length) { E('нет шагов гл.' + c); continue; }
  if (st[0].from !== `JHN.${c}.1`) E('шаги гл.' + c + ': не с 1');
  if (st[st.length - 1].to !== `JHN.${c}.${n}`) E('шаги гл.' + c + ': не до ' + n);
  for (let i = 1; i < st.length; i++) if (num(st[i].from)[1] !== num(st[i - 1].to)[1] + 1) E('дыра между ' + st[i - 1].id + ' и ' + st[i].id);
}
for (const s of D.steps) { len(s.title, 40, s.id); const h = s.hook.default; len(h.text, 120, s.id + '.hook'); if (!h.text.includes('?')) E(s.id + ': hook без ?'); quotes(h.text, s.id); if (!T[s.from] || !T[s.to]) E(s.id + ' from/to'); }
// события
for (const e of D.events) {
  const w = e.id; const r = range(e.ref); if (!r) E(w + ': ref');
  len(e.title, 32, w + '.title'); if (!stepIds.has(e.step)) E(w + ': step'); else { const s = D.steps.find(x => x.id === e.step); if (!(cmp(s.from, `JHN.${r.ch}.${r.a}`) <= 0 && cmp(s.to, `JHN.${r.ch}.${r.b}`) >= 0)) E(w + ': вне своего шага'); }
  (e.core || []).forEach(c => { if (!ids.has(c)) E(w + ': core нет ' + c); });
  (e.people || []).forEach(p => { if (!ids.has(p)) E(w + ': person нет ' + p); });
  if (!T[e.key.ref] || !T[e.key.ref].includes(e.key.text)) E(w + ': key не подстрока'); len(e.key.text, 60, w + '.key'); if (!inEv(e, e.key.ref)) E(w + ': key вне события');
  len(e.thought.text, 320, w + '.thought'); quotes(e.thought.text, w);
  const addr = [...e.thought.text.matchAll(/\((\d+):(\d+)/g)]; if (!addr.length) E(w + ': нет адресов');
  e.thought.refs.forEach(x => { if (!T[x] || !inEv(e, x)) E(w + ': thought ref вне события ' + x); });
  for (const a of addr) if (!(+a[1] === r.ch && +a[2] >= r.a && +a[2] <= r.b)) E(w + ': адрес в thought вне события ' + a[0]);
  if (e.question) {
    const q = qs[e.question]; if (!q) { E(w + ': нет вопроса'); } else {
      if (!T[q.verseId] || !inEv(e, q.verseId)) E(e.question + ': verseId вне события'); else if (!T[q.verseId].includes(q.lines)) E(e.question + ': lines не подстрока');
      if (q.options.length !== 2) E(e.question + ': не 2 варианта'); q.options.forEach(o => len(o, 22, e.question + ' opt'));
      quotes(q.text, e.question); quotes(q.reply.text, e.question);
      if (!q.reply.refs.length || !/\(\d+:\d+/.test(q.reply.text)) E(e.question + ': нет адреса в реплике');
      q.reply.refs.forEach(x => { if (!T[x]) E('reply ref ' + x); else if (cmp(x, `JHN.${r.ch}.${r.b}`) > 0) E(e.question + ': спойлер ' + x); });
      for (const a of q.reply.text.matchAll(/\((\d+):(\d+)/g)) if (+a[1] > r.ch || (+a[1] === r.ch && +a[2] > r.b)) E(e.question + ': адрес после события ' + a[0]);
      const [c, v] = num(q.verseId); const want = (c > 20 || (c === 20 && v >= 31)) ? 'choice' : (c > 19 || (c === 19 && v >= 30)) ? 'cross' : (c > 8 || (c === 8 && v >= 34)) ? 'sin' : 'love';
      if (q.truth !== 'truth:' + want) E(e.question + ': truth ' + q.truth + ' ждали ' + want);
    }
  }
  const nf = (e.facts || []).length; if (nf < 1 || nf > 3) E(w + ': фактов ' + nf);
  (e.facts || []).forEach(f => { if (!fs_[f]) E(w + ': нет факта ' + f); else if (fs_[f].event !== e.id) E(f + ': event не совпадает'); });
}
// пересечения событий
for (const a of D.events) for (const b of D.events) if (a.id < b.id && a.chapter === b.chapter) { const x = range(a.ref), y = range(b.ref); if (x.a <= y.b && y.a <= x.b) E(`пересечение ${a.id} / ${b.id}`); }
for (const q of Object.keys(qs)) if (!D.events.some(e => e.question === q)) E('вопрос без события ' + q);
// факты
for (const f of D.facts) {
  const e = evs[f.event]; if (!e) { E(f.factId + ': нет события'); continue; }
  if (!T[f.verseId] || !T[f.verseId].includes(f.phrase)) E(f.factId + ': phrase не подстрока'); if (!inEv(e, f.verseId)) E(f.factId + ': verseId вне события');
  if (f.about && !ids.has(f.about)) E(f.factId + ': about нет ' + f.about);
  if (f.about && !['events', 'mission', 'life', 'legacy'].includes(f.cat)) E(f.factId + ': cat');
  if (!f.body.length || f.body.length > 2) E(f.factId + ': body абзацев ' + f.body.length);
  f.body.forEach(b => quotes(b, f.factId));
  if (!f.sources.length) E(f.factId + ': нет sources');
  f.sources.forEach(s => { if (s.text) E(f.factId + ': поле text'); if (s.john && !T[s.john]) E(f.factId + ': john ' + s.john); });
}
const idsAll = [...D.steps.map(s => s.id), ...D.events.map(e => e.id), ...D.facts.map(f => f.factId), ...Object.keys(qs)]; idsAll.forEach((x, i) => { if (idsAll.indexOf(x) !== i) E('дубль id ' + x); });
console.log(`шагов ${D.steps.length}, событий ${D.events.length}, вопросов ${Object.keys(qs).length}, фактов ${D.facts.length}`);
console.log(errs.length ? errs.join('\n') + `\nОШИБОК: ${errs.length}` : 'ОШИБОК: 0');
process.exit(errs.length ? 1 : 0);
