import fs from 'fs';
const root=decodeURIComponent(new URL('../../', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/,'$1');  // корень app/
global.window={};
for(const f of ['data/entities-v3.js','data/john-v1.js']) new Function('window',fs.readFileSync(root+f,'utf8'))(window);
const E=window.BSA_ENTITIES.entities, EV=window.BSA_ENTITIES.events;
const evIds=new Set((Array.isArray(EV)?EV:Object.entries(EV).map(([k,v])=>({id:k,...v}))).map(e=>e.id));
const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let errs=0; const err=m=>{errs++;console.log('ERR',m)};
const verse=id=>{const m=/^JHN\.(\d+)\.(\d+)$/.exec(id);if(!m){err('bad verse '+id);return ''}const c=window.BSA_TEXT.chapters[+m[1]-1];const v=c&&c.verses[+m[2]-1];if(!v){err('no verse '+id);return ''}return v.t};
const num=id=>+id.split('.')[2], chp=id=>+id.split('.')[1];
const norm=s=>s.replace(/ё/g,'е').replace(/Ё/g,'Е').replace(/[\[\]]/g,'').replace(/[–—]/g,'-').replace(/\s+/g,' ').toLowerCase();
const has=(v,s)=>norm(v).includes(norm(s));
const range=r=>{const m=/^JHN\.(\d+)\.(\d+)-(\d+)$/.exec(r);return m?[+m[1],+m[2],+m[3]]:null};
const len=(s,max,what)=>{if(s.length>max)err(`${what} len ${s.length}>${max}: ${s.slice(0,40)}`)};
const lenr=(s,a,b,what)=>{if(s.length<a||s.length>b)err(`${what} len ${s.length} not in ${a}-${b}`)};
const quotes=(t,what,maxCh)=>{for(const m of t.matchAll(/«([^»]+)»/g)){const q=norm(m[1]).replace(/[.,!?;:\s]+$/,'');let found=false;for(let c=1;c<=21&&!found;c++)for(const v of window.BSA_TEXT.chapters[c-1].verses)if(norm(v.t).includes(q)){found=true;break}if(!found)err(`${what} quote not in John: «${m[1]}»`)}};
const refsOk=(o,what,endCh,endV)=>{for(const r of o.refs||[]){verse(r);}
  // spoilers: addresses (c:v) in text
  };
const spoil=(t,ev,what)=>{const [c,a,b]=range(ev.ref);for(const m of t.matchAll(/\((?:[^)]*?)\)/g)){for(const x of m[0].matchAll(/(\d+):(\d+)(?:[–-](\d+))?/g)){const cc=+x[1],v1=+x[2],v2=x[3]?+x[3]:v1;if(cc>c||(cc===c&&Math.max(v1,v2)>b))err(`${what} spoiler address ${x[0]}`)}}};
// chapters
for(const [c,o] of Object.entries(d.chapters)){len(o.title,28,'ch title');lenr(o.thought.text,160,320,'ch'+c+' thought');quotes(o.thought.text,'ch'+c);o.thought.refs.forEach(verse)}
// steps
const steps=new Map();
for(const s of d.steps){steps.set(s.id,s);len(s.hook.default.text,120,s.id+' hook');if(!s.hook.default.text.includes('?'))err(s.id+' hook no ?');verse(s.from);verse(s.to)}
for(const c of new Set(d.steps.map(s=>s.chapter))){const ss=d.steps.filter(s=>s.chapter===c);let exp=1;for(const s of ss){if(num(s.from)!==exp)err(`step ${s.id} gap from ${s.from} exp ${exp}`);exp=num(s.to)+1}const n=window.BSA_TEXT.chapters[c-1].verses.length;if(exp-1!==n)err(`ch${c} steps end ${exp-1} != ${n}`)}
// questions
const qs=d.questions;const factsById=new Map(d.facts.map(f=>[f.factId,f]));
const people=s=>{if(!E[s])err('missing entity '+s)};
for(const ev of d.events){
  const [c,a,b]=range(ev.ref);const inEv=id=>chp(id)===c&&num(id)>=a&&num(id)<=b;
  if(!steps.has(ev.step))err(ev.id+' step missing');else{const st=steps.get(ev.step);if(st.chapter!==c||num(st.from)>a||num(st.to)<b)err(ev.id+' outside step')}
  len(ev.title,32,ev.id+' title');
  const kv=verse(ev.key.ref);len(ev.key.text,60,ev.id+' key');if(!has(kv,ev.key.text))err(ev.id+' key not substring');if(!inEv(ev.key.ref))err(ev.id+' key outside');
  lenr(ev.thought.text,1,320,ev.id+' thought');quotes(ev.thought.text,ev.id);spoil(ev.thought.text,ev,ev.id+' thought');
  for(const r of ev.thought.refs){verse(r);if(!inEv(r)&&!(chp(r)<c||(chp(r)===c&&num(r)<a)))err(ev.id+' thought ref after '+r)}
  ev.core.forEach(k=>{if(!evIds.has(k))err(ev.id+' core missing '+k)});ev.people.forEach(people);
  const nOtherEv=d.events.filter(e=>e.chapter===c);
  if(ev.question){const q=qs[ev.question];if(!q){err(ev.id+' no q');}else{const qv=verse(q.verseId);if(!inEv(q.verseId))err(ev.question+' verse outside');if(!has(qv,q.lines))err(ev.question+' lines not substring');if(q.options.length!==2)err(ev.question+' options!=2');q.options.forEach(o=>len(o,22,ev.question+' opt'));quotes(q.reply.text,ev.question);spoil(q.reply.text,ev,ev.question+' reply');q.reply.refs.forEach(verse);
    if(!/\d+:\d+/.test(q.reply.text))err(ev.question+' reply no address');
    const n=chp(q.verseId)*1000+num(q.verseId);const exp=n>=20031?'truth:choice':n>=19030?'truth:cross':n>=8034?'truth:sin':'truth:love';if(q.truth!==exp)err(ev.question+' truth '+q.truth+' exp '+exp)}}
  if(!(ev.facts.length>=1&&ev.facts.length<=3))err(ev.id+' facts count');
  for(const f of ev.facts){const ft=factsById.get(f);if(!ft)err(ev.id+' fact missing '+f);else if(ft.event!==ev.id)err(f+' event mismatch')}
}
// overlap
for(const c of new Set(d.events.map(e=>e.chapter))){const es=d.events.filter(e=>e.chapter===c).map(e=>range(e.ref)).sort((x,y)=>x[1]-y[1]);for(let i=1;i<es.length;i++)if(es[i][1]<=es[i-1][2])err('overlap ch'+c)}
for(const f of d.facts){const ev=d.events.find(e=>e.id===f.event);if(!ev){err(f.factId+' no event');continue}const [c,a,b]=range(ev.ref);const v=verse(f.verseId);if(!(chp(f.verseId)===c&&num(f.verseId)>=a&&num(f.verseId)<=b))err(f.factId+' verse outside event');if(!has(v,f.phrase))err(f.factId+' phrase not substring');
  if(f.about)people(f.about);if(f.about&&!f.cat)err(f.factId+' about w/o cat');f.body.forEach(t=>quotes(t,f.factId));if(f.body.length<1||f.body.length>2)err(f.factId+' body paras');
  for(const s of f.sources){if(s.text)err(f.factId+' source has text');if(s.john)verse(s.john);if(!s.ref||!s.title)err(f.factId+' source incomplete')}}
console.log(`steps ${d.steps.length}, events ${d.events.length}, questions ${Object.keys(qs).length}, facts ${d.facts.length}, errors ${errs}`);
process.exit(errs?1:0);
