const {chromium}=require('playwright');const fs=require('fs');const OUT='/tmp/car6/';const R={};
async function open(b){const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 await p.goto('http://localhost:8765/reel.html?clip=mission');
 await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});
 await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});
 await p.waitForTimeout(1500);return p;}
const rect=(p,fn)=>p.evaluate(fn);
(async()=>{const b=await chromium.launch();let p=await open(b);
// 1) мастерская: «Путь в силуэтах» вместо «Ключевые стихи»
await p.evaluate(()=>BSA_UI.runStep(7));await p.waitForTimeout(1500);
for(let i=0;i<2;i++){await p.getByText('Пропустить').first().click({timeout:600}).catch(()=>{});}
await p.addStyleTag({content:`.scroll[data-key=workshop] .wfeat{display:none!important}
.wit .li{color:#68D4CB!important;background:rgba(104,212,203,.12)!important;box-shadow:inset 0 0 0 1px rgba(104,212,203,.28)!important;border-radius:13px!important}
.wit .li svg{stroke:currentColor!important}.wit .li svg *{stroke:currentColor}
.wlist .wit:nth-child(3n+2) .li{color:#E9B95C!important;background:rgba(233,185,92,.12)!important;box-shadow:inset 0 0 0 1px rgba(233,185,92,.28)!important}
.wlist .wit:nth-child(3n) .li{color:#AE9CF5!important;background:rgba(174,156,245,.12)!important;box-shadow:inset 0 0 0 1px rgba(174,156,245,.28)!important}`});
await p.evaluate(()=>{const it=document.querySelector('.wit[data-id="bsa.keyverses"]');
 it.querySelector('.li svg').innerHTML='<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>';
 const bb=it.querySelector('.t b');const sh=bb.querySelector('.shield').outerHTML;bb.innerHTML='Визуальный <span class="nw">путь'+sh+'</span>';
 it.querySelector('.t .d').textContent='Параллакс-путешествие по событиям главы';
 const s=document.querySelector('.scroll[data-key=workshop]');if(s)s.scrollTop=0;});
await p.waitForTimeout(600);
R.add=await p.evaluate(()=>{const e=document.querySelector('.wit[data-id="bsa.keyverses"] .add');const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]});
await p.screenshot({path:OUT+'shop.png'});console.log('add',R.add);
await p.close();if(process.env.ONLY){await b.close();return;}
// 2) Пётр: блок «Семья»
p=await open(b);
await p.evaluate(()=>BSA_UI.goRead(5,'JHN.5.6'));await p.waitForTimeout(1800);
await p.evaluate(()=>{const v=document.querySelector('#rscroll .v[data-vid="JHN.5.6"] p')||document.querySelector('#rscroll .v p');const s=document.createElement('span');s.dataset.act='ent';s.dataset.id='person:peter';s.textContent='Пётр';s.style.display='none';v.appendChild(s);s.click();});
await p.waitForTimeout(1700);
R.tiles=await p.evaluate(()=>[...document.querySelectorAll('.ptile')].map(e=>{const q=e.getBoundingClientRect();return [e.dataset.id,Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}));console.log(JSON.stringify(R.tiles));
const fam=R.tiles.find(t=>/fam/.test(t[0]))||R.tiles[0];
await p.click('.ptile[data-id='+fam[0]+']');await p.waitForTimeout(1500);await p.screenshot({path:OUT+'family.png'});
await p.close();
// 3) шторка области Галилея в читалке (Ин 4)
p=await open(b);
R.gal=await p.evaluate(()=>[...document.querySelectorAll('#rscroll [data-act=ent]')].filter(x=>/galil/.test(x.dataset.id)).map(x=>{const q=x.getBoundingClientRect();return [x.dataset.id,Math.round(q.y)]}).slice(0,6));console.log(JSON.stringify(R.gal));
await p.evaluate(()=>{const e=[...document.querySelectorAll('#rscroll [data-act=ent]')].find(x=>/galil/.test(x.dataset.id)&&x.getBoundingClientRect().top>100);e.click();});
await p.waitForTimeout(2500);await p.screenshot({path:OUT+'pl.png'});
R.onmap=await p.evaluate(()=>{const e=[...document.querySelectorAll('button,a,[data-act]')].find(x=>/На карте/.test(x.textContent)&&x.getClientRects().length);if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]});console.log('onmap',R.onmap);
fs.writeFileSync(OUT+'r.json',JSON.stringify(R));
await b.close()})();
