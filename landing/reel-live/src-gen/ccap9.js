const {chromium}=require('playwright');const fs=require('fs');const OUT='/tmp/car5/';
const R={};
(async()=>{const b=await chromium.launch();
let p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.goto('http://localhost:8765/reel.html?clip=mission');
await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});
await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.reelReady,null,{timeout:20000});await p.waitForTimeout(1500);
// игра
await p.evaluate(()=>BSA_UI.runStep(6));await p.waitForTimeout(1500);
for(let i=0;i<2;i++){await p.getByText('Пропустить').first().click({timeout:600}).catch(()=>{});}
await p.click('.wc[data-id="bsa.game"]');await p.waitForTimeout(2200);
await p.evaluate(()=>{const e=[...document.querySelectorAll('button,[data-act],a')].find(x=>/Пилата/.test(x.textContent));e.click()});await p.waitForTimeout(2200);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button.pri')].find(x=>x.getClientRects().length);b.click()});await p.waitForTimeout(3000);
await p.addStyleTag({content:'.sp-sc .sc > :not(.ic):not(.lab):not(.dot){display:none!important}.sp-sc .dot::before,.sp-sc .dot::after{display:none!important}'});
const rr=s=>p.evaluate(s=>{const e=document.querySelector(s);const q=e.getBoundingClientRect();return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]},s);
const name=()=>p.evaluate(()=>{const c=document.querySelector('.sp-card');return c?c.textContent.trim().slice(0,30):''});
const only=async(sel)=>{await p.evaluate(s=>{const st=document.createElement('style');st.id='onlyst';st.textContent='html,body{background:transparent!important}body *{visibility:hidden!important}'+s+','+s+' *{visibility:visible!important}';document.head.appendChild(st);},sel);await p.waitForTimeout(250);};
const unonly=()=>p.evaluate(()=>{const s=document.getElementById('onlyst');s&&s.remove()});
const plain=async dir=>{const c=await rr('.sp-card');const cx=c[0]+c[2]/2,cy=c[1]+c[3]/2;await p.mouse.move(cx,cy);await p.mouse.down();for(let k=1;k<=22;k++){await p.mouse.move(cx+dir*k*12,cy,{steps:2});}await p.mouse.up();await p.waitForTimeout(2600);};
let n=await name(),g=0;while(!/старейшина/i.test(n)&&g++<6){await plain(1);n=await name();}
const cap=async(tag,dir)=>{
 R['card'+tag]=await rr('.sp-card');
 await p.screenshot({path:OUT+'top0'+tag+'.png'});
 await p.evaluate(()=>{document.querySelector('.sp-card').style.visibility='hidden'});await p.waitForTimeout(200);await p.screenshot({path:OUT+'gbg'+tag+'.png'});
 await p.evaluate(()=>{document.querySelector('.sp-card').style.visibility=''});
 await only('.sp-card');await p.screenshot({path:OUT+'cardA'+tag+'.png',omitBackground:true});await unonly();
 const c=R['card'+tag];const cx=c[0]+c[2]/2,cy=c[1]+c[3]/2;
 await p.mouse.move(cx,cy);await p.mouse.down();for(let k=1;k<=9;k++){await p.mouse.move(cx+dir*k*12,cy,{steps:2});}
 await p.waitForTimeout(350);await p.screenshot({path:OUT+'dots'+tag+'.png'});
 await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.dataset.tf=c.style.transform;c.style.transform='none';c.style.transition='none'});await p.waitForTimeout(150);
 await only('.sp-card');await p.screenshot({path:OUT+'cardB'+tag+'.png',omitBackground:true});await unonly();
 await p.evaluate(()=>{const c=document.querySelector('.sp-card');c.style.transform=c.dataset.tf;c.style.transition=''});
 for(let k=10;k<=22;k++){await p.mouse.move(cx+dir*k*12,cy,{steps:2});}
 await p.mouse.up();const t0=Date.now();
 for(const t of [450,3200]){const w=t-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);await p.screenshot({path:OUT+(t<1000?'red':'set')+tag+'.png'});}
};
await cap('S',1);console.log('next',await name());
await cap('A',1);console.log('next',await name());
fs.writeFileSync(OUT+'rects.json',JSON.stringify(R));console.log(JSON.stringify(R));
await b.close()})();
