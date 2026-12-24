import {chromium,serve,W,ON,RD,G} from './lib.mjs';import {mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {CLIPS} from './clips.mjs';
const FPS=30,names=process.argv.slice(2);
const U=await serve('/tmp/w/app3');const b=await chromium.launch();
const STEP=`(dt)=>{const S=window.__S||(window.__S=new WeakMap());for(const a of document.getAnimations()){let t=S.get(a);if(t===undefined){t=0;a.pause();}else t+=dt;S.set(a,t);try{const e=a.effect.getComputedTiming().endTime;if(t>=e&&isFinite(e)){a.finish()}else a.currentTime=t}catch(e){}}}`;
await Promise.all(names.map(async n=>{const C=CLIPS[n];const d=`/tmp/w/rec/${n}`;rmSync(d,{recursive:true,force:true});mkdirSync(d,{recursive:true});
 const c=await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:1.6745});const p=await c.newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message.slice(0,200)));
 await p.goto(U);await p.waitForTimeout(500);await p.evaluate(`(async()=>{${C.pre}})()`);await p.waitForTimeout(C.wait||2500);
 await p.clock.install();await p.clock.pauseAt(Date.now()+9000);
 const step=async dt=>{await p.clock.runFor(dt);for(const f of p.frames())await f.evaluate(`(${STEP})(${dt})`).catch(()=>{})};
 for(const [n2,e] of (C.prep||[])){await p.evaluate(e);for(let i=0;i<n2;i++)await step(33)}for(let i=0;i<(C.warm||20);i++)await step(33);
 const N=Math.round(C.dur*FPS);const ev=[...C.ev];
 for(let i=0;i<N;i++){const t=i/FPS;while(ev.length&&ev[0][0]<=t){const e=ev.shift();try{await p.evaluate(e[1])}catch(x){console.log(n,e[0],x.message.slice(0,160))}}
  if(C.each)await p.evaluate(`(${C.each})(${t})`).catch(x=>i||console.log(n,x.message));
  await step(1000/FPS);writeFileSync(`${d}/${String(i).padStart(4,'0')}.jpg`,await p.screenshot({type:'jpeg',quality:92}))}
 console.log(n,N);await c.close()}));process.exit()
