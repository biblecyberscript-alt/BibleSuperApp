const {chromium}=require('playwright');const fs=require('fs');const OUT='/tmp/car2/';
const R=JSON.parse(fs.readFileSync(OUT+'rects.json'));
const save=()=>fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
const rr=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]},sel);
async function open(b,vh){const p=await b.newPage({viewport:{width:390,height:vh||844},deviceScaleFactor:2});
 await p.goto('http://localhost:8765/reel.html?clip=mission');
 await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});
 await p.evaluate(()=>{window.__d={};addEventListener('message',e=>{if(e.data&&e.data.missionDone)window.__d[e.data.missionDone]=1})});
 await p.waitForTimeout(1500);return p;}
const shot=async(p,n,o)=>{await p.screenshot(Object.assign({path:OUT+n+'.png'},o||{}));console.log('shot',n);};
const go=async(p,k,w)=>{await p.evaluate(k=>{window.__d[k]=0;postMessage({mission:k},'*')},k);await p.waitForFunction(k=>window.__d[k],k,{timeout:12000}).catch(()=>console.log('to',k));await p.waitForTimeout(w)};
const only=async(p,sel)=>{await p.evaluate(s=>{const st=document.createElement('style');st.id='onlyst';st.textContent='html,body{background:transparent!important}body *{visibility:hidden!important}'+s+','+s+' *{visibility:visible!important}';document.head.appendChild(st);},sel);await p.waitForTimeout(250);};
const unonly=p=>p.evaluate(()=>{const s=document.getElementById('onlyst');s&&s.remove()});
const SEC=(process.env.SEC||'peter,guide,ach,map,game,tall').split(',');
(async()=>{const b=await chromium.launch();let p;
if(SEC.includes('peter')){p=await open(b);
 await p.evaluate(()=>BSA_UI.goRead(5,'JHN.5.6'));await p.waitForTimeout(1800);
 await shot(p,'reader5');
 await p.evaluate(()=>{const v=document.querySelector('#rscroll .v[data-vid="JHN.5.6"] p')||document.querySelector('#rscroll .v p');const s=document.createElement('span');s.dataset.act='ent';s.dataset.id='person:peter';s.textContent='Пётр';s.style.display='none';v.appendChild(s);s.click();});
 await p.waitForTimeout(1700);await shot(p,'peter5');R.peter5={tiles:await p.evaluate(()=>[...document.querySelectorAll('.ptile')].map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}))};
 await p.click('.ptile[data-id=plinks]');await p.waitForTimeout(1500);await shot(p,'links5');
 await p.evaluate(()=>{const e=document.querySelector('[data-act=back],.back,[aria-label*=Назад]');if(e)e.click();});await p.waitForTimeout(1200);
 if(!await p.$('.ptile[data-id=pchron]')){await p.evaluate(()=>{const s=document.querySelector('[data-id="person:peter"]');s&&s.click();});await p.waitForTimeout(1500);}
 await p.click('.ptile[data-id=pchron]');await p.waitForTimeout(1500);await shot(p,'chron5');
 await p.close();save();}
if(SEC.includes('guide')){p=await open(b);
 await go(p,'guide',1400);
 R.pk=await rr(p,'.gsh .gpkw');R.pk2=await rr(p,'.gsh .gpk');
 await only(p,'.gsh .gpkw');await shot(p,'pk',{omitBackground:true});await unonly(p);
 await p.evaluate(()=>document.querySelectorAll('.gsh .gpkw').forEach(e=>e.style.visibility='hidden'));await p.waitForTimeout(250);
 await shot(p,'guideNM');await p.close();save();}
if(SEC.includes('ach')){p=await open(b);
 await p.evaluate(()=>BSA_UI.openAsk('q:4-9','JHN.4.9'));await p.waitForTimeout(900);
 await p.click('[data-act=askgo]',{force:true});await p.waitForTimeout(1200);
 await p.click('[data-act=askdone]',{force:true});await p.waitForTimeout(500);
 await p.evaluate(()=>{const a=document.querySelector('.ach');a.style.animation='none';a.classList.remove('out');const r=a.querySelector('.ring');const sp=r.querySelector('span')||r;sp.innerHTML='<span class="mascot mhead" style="width:44px;height:44px;display:block;border-radius:50%;overflow:hidden"><img src="assets/guide/icon-head.webp" alt="" style="width:100%;height:100%;object-fit:cover"></span>';sp.style.background='#2B3A41';});
 await p.waitForTimeout(900);R.ach=await rr(p,'.ach');
 await only(p,'.ach');await shot(p,'ach2',{omitBackground:true});await unonly(p);await p.close();save();}
if(SEC.includes('map')){p=await open(b);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('#rscroll [data-act=ent]')].find(x=>x.dataset.id==='place:mt-gerizim'&&x.getBoundingClientRect().top>100);e.click();});
 await p.waitForTimeout(1600);R.plmap=await p.evaluate(()=>{const e=[...document.querySelectorAll('.sheet img,.sheet canvas,.sheet iframe,.sheet .map, .sheet [class*=map]')].filter(x=>x.getClientRects().length).map(x=>{const q=x.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height),x.tagName+'.'+x.className]});return e.slice(0,5)});
 await p.getByText('На карте').first().click({force:true});await p.waitForTimeout(3500);
 const fr=p.frames().find(f=>/map\/index/.test(f.url()));
 R.regs=await fr.evaluate(()=>Object.keys(byKey).filter(k=>k.startsWith('region:'))).catch(e=>String(e));
 console.log('regs',JSON.stringify(R.regs).slice(0,1500));
 const want=['region:galilee','region:samaria','region:judea','region:perea'];let i=0;
 for(const k of want){if(Array.isArray(R.regs)&&!R.regs.includes(k)){console.log('no',k);continue;}
  await p.evaluate(k=>document.querySelector('iframe').contentWindow.postMessage({bsaMap:{place:k}},'*'),k);await p.waitForTimeout(3200);await shot(p,'reg'+(i++));}
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({bsaMap:{place:'place:capernaum'}},'*'));await p.waitForTimeout(3800);await shot(p,'city');
 await p.close();save();}
if(SEC.includes('game')){p=await open(b);
 await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});await p.waitForTimeout(1500);
 await p.evaluate(()=>BSA_UI.runStep(6));await p.waitForTimeout(1500);
 for(let i=0;i<2;i++){await p.getByText('Пропустить').first().click({timeout:600}).catch(()=>{});}
 await p.click('.wc[data-id="bsa.game"]');await p.waitForTimeout(2200);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('button,[data-act],a')].find(x=>/Пилата/.test(x.textContent));e.click()});await p.waitForTimeout(2200);
 await shot(p,'splash2');
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button.pri')].find(x=>x.getClientRects().length);b.click()});await p.waitForTimeout(3000);
 const name=()=>p.evaluate(()=>{const c=document.querySelector('.sp-card');return c?c.textContent.trim().slice(0,40):''});
 const cap=async(n,dir)=>{
  R['card'+n]=await rr(p,'.sp-card');
  await p.evaluate(()=>{document.querySelector('.sp-card').style.visibility='hidden'});await p.waitForTimeout(200);await shot(p,'gbg'+n);
  await p.evaluate(()=>{document.querySelector('.sp-card').style.visibility=''});
  await only(p,'.sp-card');await shot(p,'cardA'+n,{omitBackground:true});await unonly(p);
  const c=R['card'+n];const cx=c[0]+c[2]/2,cy=c[1]+c[3]/2;
  await p.mouse.move(cx,cy);await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(cx+dir*k*12,cy,{steps:2});}
  await p.waitForTimeout(250);
  await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.dataset.tf=c.style.transform;c.style.transform='none';c.style.transition='none'});await p.waitForTimeout(150);
  await only(p,'.sp-card');await shot(p,'cardB'+n,{omitBackground:true});await unonly(p);
  await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.style.transform=c.dataset.tf;c.style.transition=''});
  await p.mouse.up();await p.waitForTimeout(600);
 };
 const swipe=async(dir)=>{const c=await rr(p,'.sp-card');const cx=c[0]+c[2]/2,cy=c[1]+c[3]/2;await p.mouse.move(cx,cy);await p.mouse.down();for(let k=1;k<=22;k++){await p.mouse.move(cx+dir*k*12,cy,{steps:2});}await p.mouse.up();await p.waitForTimeout(2600);};
 const n1=await name();console.log('card1',n1);
 await cap(1,1);await swipe(1);
 let n2=await name(),guard=0;while(n2.slice(0,12)===n1.slice(0,12)&&guard++<6){await swipe(1);n2=await name();}
 console.log('card2',n2);
 await cap(2,-1);
 await p.close();save();}
if(SEC.includes('tall')){p=await open(b,2600);
 await p.waitForTimeout(1000);await p.evaluate(()=>{const s=document.getElementById('rscroll');s.scrollTop=Math.max(0,s.scrollTop-200);});await p.waitForTimeout(800);
 R.tallgm=await p.evaluate(()=>[...document.querySelectorAll('#rscroll .gm')].map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}).filter(a=>a[1]>0&&a[1]<2600));
 R.tallent2=await p.evaluate(()=>[].concat(...[...document.querySelectorAll('#rscroll [data-act=ent]')].map(e=>{const cs=getComputedStyle(e);return [...e.getClientRects()].map(q=>[Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height),(cs.textDecorationStyle==='dotted'?1:0)])})).filter(a=>a[1]>0&&a[1]<2600));
 console.log(JSON.stringify(R.tallgm),JSON.stringify(R.tallent2));
 await p.close();save();}
await b.close()})();
