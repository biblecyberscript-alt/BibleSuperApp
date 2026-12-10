import { play, campaign } from '../../formats/game/narrative/pilate20/sim.mjs';
const T = campaign.rome.target;
function rnd(s){let x=s>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let v=Math.imul(x^x>>>15,1|x);v^=v+Math.imul(v^v>>>7,61|v);return((v^v>>>14)>>>0)/4294967296}}
const cards={random:(n,r)=>r()<.5?1:0,yes:()=>1,no:()=>0,honest:(n,r)=>n.honest_choice!==undefined?n.honest_choice:(r()<.5?1:0)};
const led={all:f=>f.remittances.filter(x=>!x.required).map(x=>x.key),none:f=>[],cheapest:f=>{const o=f.remittances.filter(x=>!x.required).sort((a,b)=>a.amount-b.amount);return o.slice(0,1).map(x=>x.key)},bread_phys:f=>['bread','physician']};
const N=+process.argv[2]||1500;
for(const cs of Object.keys(cards))for(const ls of Object.keys(led)){
 let w=[],ok=0,fr=[],ml=[[],[],[]],dem={};
 for(let s=1;s<=N;s++){const r=rnd(s*7+1);const g=play(s);let res=g.next(),n=0,mi=0;
  while(!res.done){const f=res.value;let rep;n++;
   if(f.kind==='card')rep=cards[cs](f.node,r);
   if(f.kind==='ledger'){rep=led[ls](f);ml[mi++]?.push?.(0);}
   res=g.next(rep);}
  const v=res.value;w.push(v.wallet);if(v.wallet>=T)ok++;fr.push(n);
  v.ledgers.forEach((l,i)=>ml[i].push(l.wallet));
  const dk=v.demotion?v.demotion.key+':'+v.demotion.type:'none';dem[dk]=(dem[dk]||0)+1;}
 const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(0);w.sort((a,b)=>a-b);
 console.log(cs.padEnd(7),ls.padEnd(10),'Рим avg',avg(w),'min',w[0],'p50',w[N>>1],'max',w[N-1],'>=245:',(100*ok/N).toFixed(0)+'%','кадров',avg(fr),'кошелёк после мес.',ml.map(a=>avg(a.filter(x=>x!==0))).join('/'));
}
