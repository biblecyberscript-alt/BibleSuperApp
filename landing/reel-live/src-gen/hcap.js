// кадры для блока «Как это работает» (390×844 @2x), слова → линии, цифры остаются
const {chromium}=require('playwright');
const G=require('/tmp/sh/greek.js'), ICONS=require('/tmp/sh/icons.js'), fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const R={};
const rect=async(sel,key)=>{const r=await p.evaluate(s=>{const e=typeof s==='string'?document.querySelector(s):null;if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2),Math.round(q.width),Math.round(q.height),Math.round(q.y)]},sel);R[key]=r;return r;};
const greek=async()=>{await p.evaluate(G,'body');await p.evaluate(G.ent);await p.waitForTimeout(250);};
const shot=async n=>{await p.screenshot({path:`/tmp/shots/h2-${n}.png`});console.log('shot',n);};
await p.goto('http://localhost:8765/reel.html?clip=mission');
await p.waitForFunction(()=>document.documentElement.dataset.reelReady==='mission',null,{timeout:20000});
await p.evaluate(()=>{window.__d={};addEventListener('message',e=>{if(e.data&&e.data.missionDone)window.__d[e.data.missionDone]=1})});
const go=async(k,w)=>{await p.evaluate(k=>{window.__d[k]=0;postMessage({mission:k},'*')},k);await p.waitForFunction(k=>window.__d[k],k,{timeout:12000}).catch(()=>console.log('to',k));await p.waitForTimeout(w)};
await p.waitForTimeout(1200);
// 1. читалка + путеводитель
await go('guide',1000);
await greek();
R.ent=await p.evaluate(()=>{const e=[...document.querySelectorAll('#rscroll [data-act=ent]')].find(x=>x.dataset.id==='place:mt-gerizim'&&x.getBoundingClientRect().top>60);const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]});
R.gl=await p.evaluate(()=>{const ls=[...document.querySelectorAll('.gsh .lw')].filter(x=>{const q=x.getBoundingClientRect();return q.top>600&&q.top<700&&q.width>40});const e=ls[1]||ls[0];e.style.setProperty('background','#B8E026','important');e.style.setProperty('color','#B8E026','important');e.style.opacity='1';e.style.boxShadow='0 0 10px rgba(184,224,38,.7)';const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]});
await rect('.gsh .gsheet','gsheet');
await shot('guide');
await p.evaluate(()=>document.querySelectorAll('.gsh').forEach(h=>h.style.visibility='hidden'));await p.waitForTimeout(200);
R.tools=await p.evaluate(()=>[...document.querySelectorAll('#rscroll .gm')].map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]}).filter(a=>a[1]>110&&a[1]<760));
await shot('reader');
// 2. карточка Петра
await p.evaluate(()=>{const v=document.querySelector('#rscroll .v[data-vid="JHN.4.6"] p')||document.querySelector('#rscroll .v p');const s=document.createElement('span');s.dataset.act='ent';s.dataset.id='person:peter';s.textContent='Пётр';s.style.display='none';v.appendChild(s);s.click();});
await p.waitForTimeout(1600);await greek();
await rect('.ptile[data-id=plinks]','plinks');await rect('.ptile[data-id=pchron]','pchron');
R.psheet=await p.evaluate(()=>{let e=document.querySelector('.ptile');while(e&&e.getBoundingClientRect().height<500)e=e.parentElement;return e?Math.round(e.getBoundingClientRect().top):null});
await shot('peter');
// 3. связи
await p.click('.ptile[data-id=plinks]');await p.waitForTimeout(1400);await greek();
R.links_any=await p.evaluate(()=>{const c=[...document.querySelectorAll('button,[data-act]')].filter(e=>{const q=e.getBoundingClientRect();return q.top>300&&q.top<700&&q.width>100&&e.offsetParent});const e=c[0];if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]});
await shot('links');
// 4. хронология: назад к карточке → «Хроника»
await p.evaluate(()=>{const e=document.querySelector('[data-act=back],.back,[aria-label*=Назад]');if(e)e.click();});await p.waitForTimeout(1100);
if(!await p.$('.ptile[data-id=pchron]')){await p.evaluate(()=>{const s=document.querySelector('[data-id="person:peter"]');s&&s.click();});await p.waitForTimeout(1500);}
await p.click('.ptile[data-id=pchron]').catch(e=>console.log('no pchron'));await p.waitForTimeout(1500);await greek();
R.chron_any=await p.evaluate(()=>{const c=[...document.querySelectorAll('.lw')].filter(e=>{const q=e.getBoundingClientRect();return q.top>300&&q.top<620&&q.width>50});const e=c[0];if(!e)return null;e.style.setProperty('background','#B8E026','important');e.style.setProperty('color','#B8E026','important');e.style.opacity='1';e.style.boxShadow='0 0 10px rgba(184,224,38,.7)';const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]});
await shot('chron');
// 5. иллюстрация в трёх стилях
await go('ill',1300);await greek();await rect('.viewer [data-act=vnext]','vnext');await shot('ill0');
for(const k of [1,2]){await p.click('.viewer [data-act=vnext]');await p.waitForTimeout(700);await p.click('.viewer [data-act=vnext]');await p.waitForTimeout(1600);await greek();await shot('ill'+k);}
// 6. главная → игры
await p.evaluate(()=>BSA_UI.runStep(6));await p.waitForTimeout(1500);
for(let i=0;i<2;i++){await p.getByText('Пропустить').first().click({timeout:600}).catch(()=>{});}
await p.evaluate(()=>{const s=[...document.querySelectorAll('.scroll')].find(x=>x.offsetParent&&x.dataset.key==='home');if(s)s.scrollTop=0;});
await p.evaluate(ICONS,'data:image/webp;base64,'+fs.readFileSync('/tmp/shots/map-tile.webp').toString('base64'));await p.waitForTimeout(600);
await greek();await rect('.wc[data-id="bsa.game"]','gtile');await shot('home');
await p.click('.wc[data-id="bsa.game"]');await p.waitForTimeout(2200);
R.grow=await p.evaluate(()=>{const e=[...document.querySelectorAll('button,[data-act],a')].find(x=>/Пилата/.test(x.textContent));if(!e)return null;e.dataset.hwg=1;const q=e.getBoundingClientRect();return [Math.round(q.x+q.width/2),Math.round(q.y+q.height/2)]});
await greek();await shot('glist');
await p.click('[data-hwg]');await p.waitForTimeout(2200);
await greek();await rect('button.pri','gpri');await shot('splash');
await p.click('button.pri');await p.waitForTimeout(2600);await greek();
await rect('.sp-card','card');
await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.style.visibility='hidden';});await p.waitForTimeout(200);await shot('gbg');
await p.evaluate(()=>{const st=document.createElement('style');st.textContent='html,body{background:transparent!important}body *{visibility:hidden!important}.sp-card,.sp-card *{visibility:visible!important}';document.head.appendChild(st);});
await p.waitForTimeout(200);await p.screenshot({path:'/tmp/shots/h2-card.png',omitBackground:true});
fs.writeFileSync('/tmp/shots/h2-rects.json',JSON.stringify(R,null,1));console.log(JSON.stringify(R));
await b.close()})();
