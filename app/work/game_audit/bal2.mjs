import { play, campaign } from '../../formats/game/narrative/pilate20/sim.mjs';
const base=JSON.parse(JSON.stringify({r:campaign.remittances,t:campaign.rome.target}));
function rnd(s){let x=s>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let v=Math.imul(x^x>>>15,1|x);v^=v+Math.imul(v^v>>>7,61|v);return((v^v>>>14)>>>0)/4294967296}}
const cards={random:(n,r)=>r()<.5?1:0,yes:()=>1,honest:(n,r)=>n.honest_choice!==undefined?n.honest_choice:(r()<.5?1:0)};
const led={all:f=>f.remittances.filter(x=>!x.required).map(x=>x.key),cheapest:f=>{const o=f.remittances.filter(x=>!x.required).sort((a,b)=>a.amount-b.amount);return o.slice(0,1).map(x=>x.key)},none:f=>[]};
function run(name,mut,T){campaign.remittances=JSON.parse(JSON.stringify(base.r));campaign.rome.target=T;mut(campaign.remittances);
 const N=800,out=[];
 for(const cs of Object.keys(cards)){const row=[];for(const ls of Object.keys(led)){let ok=0,tot=0;
  for(let s=1;s<=N;s++){const r=rnd(s*7+1);const g=play(s);let res=g.next();while(!res.done){const f=res.value;let rep;if(f.kind==='card')rep=cards[cs](f.node,r);if(f.kind==='ledger')rep=led[ls](f);res=g.next(rep);}
   tot+=res.value.wallet;if(res.value.wallet>=T)ok++;}
  row.push(ls+' '+(100*ok/N).toFixed(0)+'% ('+(tot/N).toFixed(0)+')');}
  out.push(cs.padEnd(7)+row.join(' | '));}
 console.log('== '+name+' target '+T);console.log(out.join('\n'));}






run('хлеб+лекарь обязательны, цель 215',r=>{r[1].required=true;r[3].required=true;},215);
run('хлеб+лекарь обязательны, цель 190',r=>{r[1].required=true;r[3].required=true;},190);
