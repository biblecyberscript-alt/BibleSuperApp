import { play, campaign } from '../../formats/game/narrative/pilate20/sim.mjs';
const N8=new Map(campaign.nodes.map(n=>[n.id,n]));
const mon=(id)=>N8.get(id).choices.flatMap(c=>c.effects).filter(e=>e.type==='money');
const orig={P13_A:60,P13_D:-60,P08_F:30};
function setB(a,d,f){mon('P13_A').forEach(e=>e.delta=a);mon('P13_D').forEach(e=>e.delta=d);mon('P08_F').forEach(e=>e.delta=f);}
function rnd(s){let x=s>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let v=Math.imul(x^x>>>15,1|x);v^=v+Math.imul(v^v>>>7,61|v);return((v^v>>>14)>>>0)/4294967296}}
const cards={random:(n,r)=>r()<.5?1:0,yes:()=>1,honest:(n,r)=>n.honest_choice!==undefined?n.honest_choice:(r()<.5?1:0)};
const led={all:f=>f.remittances.filter(x=>!x.required).map(x=>x.key),bread_phys:f=>['bread','physician'],none:f=>[]};
const N=800;
for(const [nm,a,d,f,T] of [['база',60,-60,30,245],['взятки 30/15',30,-30,15,245],['взятки 30/15, цель 200',30,-30,15,200],['взятки 30/15, цель 215',30,-30,15,215]]){
 setB(a,d,f);console.log(nm);
 for(const cs in cards){const row=[];for(const ls in led){let ok=0,t=0;for(let s=1;s<=N;s++){const r=rnd(s*7+1);const g=play(s);let res=g.next();while(!res.done){const fr=res.value;let rep;if(fr.kind==='card')rep=cards[cs](fr.node,r);if(fr.kind==='ledger')rep=led[ls](fr);res=g.next(rep);}t+=res.value.wallet;if(res.value.wallet>=T)ok++;}row.push(ls+' '+(100*ok/N).toFixed(0)+'% ('+(t/N).toFixed(0)+')');}console.log(' ',cs.padEnd(7),row.join(' | '));}}
