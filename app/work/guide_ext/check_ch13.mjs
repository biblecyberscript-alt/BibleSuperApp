import fs from 'fs';
const file=process.argv[2]; const d=JSON.parse(fs.readFileSync(file,'utf8'));
globalThis.window={};
new Function('window',fs.readFileSync('data/john-v1.js','utf8'))(window);
new Function('window',fs.readFileSync('data/entities-v3.js','utf8'))(window);
const V={}, CH={}; for(const c of window.BSA_TEXT.chapters){CH[c.n]=c.verses.length; for(const v of c.verses)V[v.id]=v.t;}
const ALL=Object.values(V).join(' ').toLowerCase();
const ents=window.BSA_ENTITIES.entities, evIds=new Set(window.BSA_ENTITIES.events.map(e=>e.id));
const err=[]; const E=(m)=>err.push(m);
const vn=id=>+id.split('.')[2], vc=id=>+id.split('.')[1];
const len=(s,n,w)=>{if(s.length>n)E(`${w}: длина ${s.length}>${n}`)};
const sub=(t,vid,w)=>{ if(!V[vid]) return E(`${w}: нет стиха ${vid}`); if(!V[vid].includes(t)) E(`${w}: не подстрока ${vid}: «${t}»`)};
const quotes=(t,w)=>{for(const m of t.matchAll(/«([^»]+)»/g)){const q=m[1].replace(/[.,;:!?…]+$/,'').toLowerCase(); if(!ALL.includes(q)) E(`${w}: цитата не из Ин «${m[1]}»`)}};
const range=r=>{const m=r.match(/^JHN\.(\d+)\.(\d+)-(\d+)$/); return [+m[1],+m[2],+m[3]]};
const adr=(t,lastV,ch,w)=>{ // не ссылаться на стихи после конца события
  for(const m of t.matchAll(/\((\d+):(\d+)(?:–(\d+))?/g)){ if(+m[1]===ch && Math.max(+m[2],+(m[3]||0))>lastV) E(`${w}: спойлер ${m[0]}`)}};
const refsOK=(refs,w)=>refs.forEach(r=>{if(!V[r])E(`${w}: ref ${r}`)});
for(const [c,x] of Object.entries(d.chapters)){const w='ch'+c; len(x.title,28,w+' title'); if(x.thought.text.length<160||x.thought.text.length>320)E(`${w} thought ${x.thought.text.length}`); quotes(x.thought.text,w); refsOK(x.thought.refs,w);}
const steps=d.steps; const byCh={};
for(const s of steps){const w=s.id; len(s.title,40,w); (byCh[s.chapter]??=[]).push(s);
  const h=s.hook.default.text; if(h.length>120||!h.includes('?'))E(`${w} hook`);}
for(const c of Object.keys(d.chapters)){const L=byCh[c]; if(!L){E('нет шагов '+c);continue}
  let prev=0; for(const s of L){ if(vn(s.from)!==prev+1)E(`${s.id} дыра: from ${s.from}, ожидался ${prev+1}`); if(vc(s.from)!=c||vc(s.to)!=c)E(s.id+' глава'); prev=vn(s.to)}
  if(prev!==CH[c])E(`гл ${c}: шаги до ${prev} из ${CH[c]}`)}
const stepIds=new Set(steps.map(s=>s.id)), evById={}, factById={};
const evsByCh={};
for(const e of d.events){evById[e.id]=e; const w=e.id; len(e.title,32,w+' title'); const [c,a,b]=range(e.ref);
  if(c!==e.chapter)E(w+' chapter'); if(!stepIds.has(e.step))E(w+' step');
  const st=steps.find(s=>s.id===e.step); if(st&&(a<vn(st.from)||b>vn(st.to)))E(w+' вне шага');
  (evsByCh[c]??=[]).push([a,b,w]);
  for(const k of e.core)if(!evIds.has(k)&&!ents[k])E(w+' core '+k);
  for(const p of e.people)if(!ents[p])E(w+' person '+p);
  len(e.key.text,60,w+' key'); sub(e.key.text,e.key.ref,w+' key'); if(vc(e.key.ref)!==c||vn(e.key.ref)<a||vn(e.key.ref)>b)E(w+' key вне события');
  const t=e.thought.text; len(t,320,w+' thought'); quotes(t,w); adr(t,b,c,w); refsOK(e.thought.refs,w); e.thought.refs.forEach(r=>{if(vc(r)===c&&vn(r)>b)E(w+' ref спойлер '+r)});
  if(e.question&&!d.questions[e.question])E(w+' нет вопроса');
  for(const f of e.facts)if(!d.facts.find(x=>x.factId===f))E(w+' нет факта '+f);
  if(e.facts.length<1||e.facts.length>3)E(w+' фактов '+e.facts.length)}
for(const [c,L] of Object.entries(evsByCh)){L.sort((x,y)=>x[0]-y[0]);for(let i=1;i<L.length;i++)if(L[i][0]<=L[i-1][1])E('перекрытие '+L[i][2]); if(L.length<1||L.length>3)E('событий '+L.length)}
for(const [id,q] of Object.entries(d.questions)){const w=id; const e=d.events.find(x=>x.question===id); if(!e){E(w+' без события');continue}
  const [c,a,b]=range(e.ref); sub(q.lines,q.verseId,w+' lines'); if(vc(q.verseId)!==c||vn(q.verseId)<a||vn(q.verseId)>b)E(w+' стих вне события');
  if(q.options.length!==2)E(w+' варианты'); q.options.forEach(o=>len(o,22,w+' opt'));
  quotes(q.reply.text,w); adr(q.reply.text,b,c,w); refsOK(q.reply.refs,w); if(!/\(\d+:\d+/.test(q.reply.text))E(w+' нет адреса');
  quotes(q.text,w); const n=vn(q.verseId); const exp=(c===8&&n>=34||c>8)&&!(c>19||c===19&&n>=30)?'truth:sin':null; if(q.truth!=='truth:sin')E(w+' truth '+q.truth)}
for(const f of d.facts){factById[f.factId]=f; const w=f.factId; const e=evById[f.event]; if(!e){E(w+' событие');continue}
  const [c,a,b]=range(e.ref); sub(f.phrase,f.verseId,w+' phrase'); if(vc(f.verseId)!==c||vn(f.verseId)<a||vn(f.verseId)>b)E(w+' стих вне события');
  if(f.about&&!ents[f.about])E(w+' about '+f.about); if(!e.facts.includes(w))E(w+' не в событии');
  f.body.forEach(b=>quotes(b,w)); if(!f.sources.length)E(w+' источники');
  for(const s of f.sources){ if(s.text)E(w+' text в источнике'); if(s.john&&!V[s.john])E(w+' john '+s.john)}}
console.log(err.length?err.join('\n'):'OK');
console.log(`steps ${steps.length}, events ${d.events.length}, questions ${Object.keys(d.questions).length}, facts ${d.facts.length}`);
process.exit(err.length?1:0);
