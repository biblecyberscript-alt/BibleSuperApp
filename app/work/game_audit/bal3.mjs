import { play, campaign } from '../../formats/game/narrative/pilate20/sim.mjs';
function rnd(s){let x=s>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let v=Math.imul(x^x>>>15,1|x);v^=v+Math.imul(v^v>>>7,61|v);return((v^v>>>14)>>>0)/4294967296}}
const cards={random:(n,r)=>r()<.5?1:0,yes:()=>1,honest:(n,r)=>n.honest_choice!==undefined?n.honest_choice:(r()<.5?1:0)};
const led={all:f=>f.remittances.filter(x=>!x.required).map(x=>x.key),bread_phys:f=>['bread','physician'],none:f=>[]};
const N=800,W={};
for(const cs in cards)for(const ls in led){const a=[];for(let s=1;s<=N;s++){const r=rnd(s*7+1);const g=play(s);let res=g.next();while(!res.done){const f=res.value;let rep;if(f.kind==='card')rep=cards[cs](f.node,r);if(f.kind==='ledger')rep=led[ls](f);res=g.next(rep);}a.push(res.value.wallet);}W[cs+'/'+ls]=a;}
for(const T of [245,230,215,200]){console.log('цель',T);for(const cs in cards)console.log(' ',cs.padEnd(7),Object.keys(led).map(ls=>ls+' '+(100*W[cs+'/'+ls].filter(x=>x>=T).length/N).toFixed(0)+'%').join(' | '));}
