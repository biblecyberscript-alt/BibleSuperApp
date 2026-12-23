// кадры для анимированной карусели (настоящий текст), 390×844 @2x
const {chromium}=require('playwright');
const ICONS=require('/tmp/sh/icons.js'), fs=require('fs');
const OUT='/tmp/car2/';fs.mkdirSync(OUT,{recursive:true});
const R={};
const rects=(p,sel)=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}),sel);
const r1=async(p,sel)=>(await rects(p,sel))[0]||null;
const byText=(p,txt,root)=>p.evaluate(([t,r])=>{const w=document.querySelector(r||'body');const e=[...w.querySelectorAll('button,a,[data-act]')].filter(x=>x.getClientRects().length).find(x=>x.textContent.trim()===t||x.textContent.trim().startsWith(t));if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]},[txt,root]);
async function open(b,clip){const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 await p.goto('http://localhost:8765/reel.html?clip='+(clip||'mission'));
 await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});
 await p.evaluate(()=>{window.__d={};addEventListener('message',e=>{if(e.data&&e.data.missionDone)window.__d[e.data.missionDone]=1})});
 await p.waitForTimeout(1500);return p;}
const shot=async(p,n,o)=>{await p.screenshot(Object.assign({path:OUT+n+'.png'},o||{}));console.log('shot',n);};
const go=async(p,k,w)=>{await p.evaluate(k=>{window.__d[k]=0;postMessage({mission:k},'*')},k);await p.waitForFunction(k=>window.__d[k],k,{timeout:12000}).catch(()=>console.log('to',k));await p.waitForTimeout(w)};
const only=async(p,sel)=>{await p.evaluate(s=>{const st=document.createElement('style');st.id='onlyst';st.textContent='html,body{background:transparent!important}body *{visibility:hidden!important}'+s+','+s+' *{visibility:visible!important}';document.head.appendChild(st);},sel);await p.waitForTimeout(200);};
const unonly=p=>p.evaluate(()=>{const s=document.getElementById('onlyst');s&&s.remove()});
(async()=>{const b=await chromium.launch();
let p=await open(b);
// ---- читалка, ссылки, путеводитель, карточка Петра
R.reader={ent:await p.evaluate(()=>[].concat(...[...document.querySelectorAll('#rscroll [data-act=ent]')].map(e=>[...e.getClientRects()].map(q=>[Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]))).filter(a=>a[1]>100&&a[1]<780)),
 gi:await r1(p,'#rscroll .gm[data-id=mount-gerizim]'), place:await p.evaluate(()=>{const e=[...document.querySelectorAll('#rscroll [data-act=ent]')].find(x=>x.dataset.id==='place:mt-gerizim'&&x.getBoundingClientRect().top>100);const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})};
await shot(p,'reader');
// навбар отдельно (с прозрачностью)
R.nav=await r1(p,'.nav, nav, .tabbar, .bnav');
await go(p,'guide',1200);
R.guide={sheet:await r1(p,'.gsh .gsheet'),x:await r1(p,'.gsh .gcx'),pk:await r1(p,'.gsh .gpk')};
await shot(p,'guide');
await p.click('.gsh .gcx',{force:true});await p.waitForTimeout(900);
await p.evaluate(()=>{const v=document.querySelector('#rscroll .v[data-vid="JHN.4.6"] p')||document.querySelector('#rscroll .v p');const s=document.createElement('span');s.dataset.act='ent';s.dataset.id='person:peter';s.textContent='Пётр';s.style.display='none';v.appendChild(s);s.click();});
await p.waitForTimeout(1600);
R.peter={tiles:await rects(p,'.ptile'),x:await byText(p,'Закрыть')};
R.peter.x2=await p.evaluate(()=>{const e=document.elementFromPoint(361,142);const b=e&&e.closest('button');if(!b)return null;const q=b.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height),b.className]});
await shot(p,'peter');
await p.click('.ptile[data-id=plinks]');await p.waitForTimeout(1500);
R.links={back:await p.evaluate(()=>{const e=document.querySelector('[data-act=back],.back,[aria-label*=Назад]');if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})};
await shot(p,'links');
await p.evaluate(()=>{const e=document.querySelector('[data-act=back],.back,[aria-label*=Назад]');if(e)e.click();});await p.waitForTimeout(1200);
if(!await p.$('.ptile[data-id=pchron]')){await p.evaluate(()=>{const s=document.querySelector('[data-id="person:peter"]');s&&s.click();});await p.waitForTimeout(1500);}
await p.click('.ptile[data-id=pchron]').catch(e=>console.log('no pchron'));await p.waitForTimeout(1500);
R.chron={back:await p.evaluate(()=>{const e=document.querySelector('[data-act=back],.back,[aria-label*=Назад]');if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})};
await shot(p,'chron');
await p.close();fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
// ---- ачивка (вопрос → ответ → «Понятно»)
p=await open(b);
await p.evaluate(()=>BSA_UI.openAsk('q:4-9','JHN.4.9'));await p.waitForTimeout(900);
await p.click('[data-act=askgo]',{force:true}).catch(e=>console.log('noaskgo'));await p.waitForTimeout(1200);
await p.click('[data-act=askdone]',{force:true}).catch(e=>console.log('noaskdone'));await p.waitForTimeout(700);
R.ach=await r1(p,'.ach');console.log('ach',R.ach);
if(R.ach){await only(p,'.ach');await shot(p,'ach',{omitBackground:true});await unonly(p);}
await p.close();fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
// ---- место → карта → Капернаум → факты
p=await open(b);
await p.evaluate(()=>{const e=[...document.querySelectorAll('#rscroll [data-act=ent]')].find(x=>x.dataset.id==='place:mt-gerizim'&&x.getBoundingClientRect().top>100);e.click();});
await p.waitForTimeout(1600);
R.pl={onmap:await byText(p,'На карте')};await shot(p,'pl');
await p.getByText('На карте').first().click({force:true});await p.waitForTimeout(3500);
await shot(p,'mapA');
await p.mouse.click(357,535);await p.waitForTimeout(2200);
await shot(p,'mapZ');
await p.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({bsaMap:{place:'place:capernaum'}},'*'));
await p.waitForTimeout(3800);
R.mapC={more:await p.frameLocator('iframe').getByText('Подробнее',{exact:true}).first().boundingBox()};
await shot(p,'mapC');
await p.frameLocator('iframe').getByText('Подробнее',{exact:true}).first().click({force:true});await p.waitForTimeout(2000);
R.plC={facts:await byText(p,'Факты о локации'),x:await byText(p,'Закрыть')};
await shot(p,'plC');
await p.getByText('Факты о локации').first().click({force:true});await p.waitForTimeout(1600);
R.facts={tabs:await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&/^(Власть|Вера|Быт)/.test(e.textContent.trim())).map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]}))};
await shot(p,'facts1');
for(const [k,re] of [[2,/^Вера/],[3,/^Быт/]]){await p.locator('button',{hasText:re}).first().click({force:true});await p.waitForTimeout(1100);await shot(p,'facts'+k);}
await p.close();fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
// ---- читалка сверху → иллюстрация в стилях
p=await open(b);
await p.evaluate(()=>{const s=document.getElementById('rscroll');s.scrollTop=0;});await p.waitForTimeout(1200);
R.rtop={img:await p.evaluate(()=>{const s=document.getElementById('rscroll');const im=[...s.querySelectorAll('img,[data-act=viewer],[data-act=img],.cover,.ill')].filter(e=>e.getClientRects().length).map(e=>{const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height),e.tagName+'.'+e.className+'['+(e.dataset.act||'')+']']});return im.slice(0,6)})};
await shot(p,'rtop');
await go(p,'ill',1500);R.ill={vnext:await r1(p,'.viewer [data-act=vnext]'),back:await p.evaluate(()=>{const e=document.querySelector('.viewer [data-act=back],.viewer .back,.viewer [aria-label*=Назад],.viewer [aria-label*=Закрыть]');if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})};
await shot(p,'ill0');
for(const k of [1,2,3,4]){await p.click('.viewer [data-act=vnext]');await p.waitForTimeout(1800);await shot(p,'ill'+k);}
await p.close();fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
// ---- Мастерская
p=await open(b);
await p.evaluate(()=>BSA_UI.runStep(7));await p.waitForTimeout(1500);
for(let i=0;i<2;i++){await p.getByText('Пропустить').first().click({timeout:600}).catch(()=>{});}
await p.addStyleTag({content:'.scroll[data-key=workshop] .wfeat{display:none!important}'});
await p.evaluate(()=>{const s=document.querySelector('.scroll[data-key=workshop]');if(s)s.scrollTop=0;});await p.waitForTimeout(500);
await p.evaluate(()=>{const w=document.querySelector(".scroll[data-key=workshop]");const bs=[...w.querySelectorAll("button,span,div")];const add=bs.find(e=>e.children.length<=1&&e.textContent.trim()==="Добавить");const inst=bs.find(e=>/Установлен/.test(e.textContent)&&e.textContent.trim().length<14&&e!==add);if(add)add.dataset.hwAdd=1;if(inst)inst.dataset.hwInst=1;});
R.shop={add:await r1(p,'[data-hw-add]')};await shot(p,'shopA');
R.shop.inst=await p.evaluate(()=>{const a=document.querySelector("[data-hw-add]"),i=document.querySelector("[data-hw-inst]");if(!a||!i)return null;const c=i.cloneNode(true);a.replaceWith(c);const q=c.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]});
await p.waitForTimeout(250);await shot(p,'shopB');
// ---- Главная → игры
await p.evaluate(()=>BSA_UI.runStep(6));await p.waitForTimeout(1500);
for(let i=0;i<2;i++){await p.getByText('Пропустить').first().click({timeout:600}).catch(()=>{});}
await p.evaluate(()=>{const s=[...document.querySelectorAll('.scroll')].find(x=>x.offsetParent&&x.dataset.key==='home');if(s)s.scrollTop=0;});
await p.evaluate(ICONS,'data:image/webp;base64,'+fs.readFileSync('/tmp/shots/map-tile.webp').toString('base64'));await p.waitForTimeout(700);
R.home={wc:await rects(p,'.wc'),ic:await p.evaluate(()=>[...document.querySelectorAll('.wc')].map(e=>{const c=e.firstElementChild;const q=c.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})),game:await r1(p,'.wc[data-id="bsa.game"]')};
await shot(p,'home');
await p.click('.wc[data-id="bsa.game"]');await p.waitForTimeout(2200);
R.glist={row:await p.evaluate(()=>{const e=[...document.querySelectorAll('button,[data-act],a')].find(x=>/Пилата/.test(x.textContent));e.dataset.hwg=1;const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})};
await shot(p,'glist');
await p.click('[data-hwg]');await p.waitForTimeout(2200);
R.splash={btns:await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>e.className+':'+e.textContent.trim().slice(0,20)+':'+[Math.round(e.getBoundingClientRect().x),Math.round(e.getBoundingClientRect().y),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)].join(',')))};
await shot(p,'splash');
const okc=await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.getClientRects().length&&/Продолжить/.test(x.textContent)&&x.getBoundingClientRect().width>0);if(e){e.click();return 'cont';}const b=[...document.querySelectorAll('button.pri')].find(x=>x.getClientRects().length);if(b){b.click();return 'pri';}return 'none'});console.log('splash',okc);
await p.waitForTimeout(2800);
R.game={card:await r1(p,'.sp-card'),x:await p.evaluate(()=>{const e=document.elementFromPoint(28,76);const b=e&&e.closest('button');if(!b)return null;const q=b.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]})};
await shot(p,'game');
await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.style.visibility='hidden';});await p.waitForTimeout(200);await shot(p,'gbg');
await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.style.visibility='';});
await only(p,'.sp-card');await shot(p,'card',{omitBackground:true});await unonly(p);
await p.close();fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
// ---- высокая читалка для прокрутки
p=await b.newPage({viewport:{width:390,height:2600},deviceScaleFactor:2});
await p.goto('http://localhost:8765/reel.html?clip=mission');
await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});await p.waitForTimeout(2500);
await p.evaluate(()=>{const s=document.getElementById('rscroll');s.scrollTop=Math.max(0,s.scrollTop-200);});await p.waitForTimeout(800);
R.tall={ent:await p.evaluate(()=>[].concat(...[...document.querySelectorAll('#rscroll [data-act=ent]')].map(e=>[...e.getClientRects()].map(q=>[Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]))).filter(a=>a[1]>0&&a[1]<2600)),top:await p.evaluate(()=>{const s=document.getElementById('rscroll');return Math.round(s.getBoundingClientRect().top)})};
await shot(p,'tall');
await p.close();fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));
fs.writeFileSync(OUT+'rects.json',JSON.stringify(R,null,0));console.log(JSON.stringify(R).slice(0,3000));
await b.close()})();
