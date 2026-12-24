import {W,ON,RD} from './lib.mjs';
const click=s=>`document.querySelector(${JSON.stringify(s)}).click()`;
const vis=s=>`[...document.querySelectorAll(${JSON.stringify(s)})].filter(e=>e.offsetParent).pop().click()`;
const g=n=>click(`.gm.g[data-id="${n}"]`),key=k=>`document.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true}))`;
const STRIP="const st=document.createElement('style');st.textContent='.srcs{display:none!important}.pbody>.meta{display:none!important}.sr-note{display:none}';document.head.append(st);const fx=()=>document.querySelectorAll('p.desc').forEach(e=>{const n=e.textContent.replace(/\\s*\\([^)]*\\d[^)]*\\)/g,'');if(n!==e.textContent)e.textContent=n});new MutationObserver(fx).observe(document.body,{childList:true,subtree:true});";
const F=['bsa.map','bsa.dossier','bsa.research','bsa.illustrations','bsa.game'];
const off=F.map(f=>`BSA.setEnabled('${f}',false);`).join('');
const sw=f=>click(`[data-act=fswitch][data-id="${f}"]`);
const pg=(id)=>vis(`[data-act=page][data-id=${id}]`),back="history.length;[...document.querySelectorAll('[data-act=back]')].filter(e=>e.offsetParent).pop().click()";
export const CLIPS={
 ill:{pre:RD(4)+W(5000),wait:800,warm:30,dur:15,ev:[[1.2,click('[data-act=viewer]')],[3.4,click('[data-act=vnext]')],[5.4,click('[data-act=vnext]')],[7.4,click('[data-act=vnext]')],[9.4,click('[data-act=vnext]')],[11.4,click('[data-act=vnext]')],[13.3,click('[data-act=vclose]')]]},
 dossier:{pre:'BSA.demo.readAll();'+STRIP+RD(4)+"BSA_UI.openPerson('person:jesus-christ','JHN.4.10');"+W(1500),wait:800,warm:30,dur:13,ev:[[2.6,pg('pchron')],[5,back],[5.7,pg('plinks')],[8,back],[8.7,pg('pfamily')],[11.4,back]]},
 guide:{pre:ON+"BSA.command('bsa.research','onboard',{answers:{like:'who'}});BSA_UI.gReset();BSA_UI.goRead(4);"+W(4500)+g('mount-gerizim'),wait:900,warm:36,dur:13,ev:[[2.8,click('.gcx')],[6.2,click('.gm.g[data-g=q]')],[8.4,click('[data-act=g][data-g=ans]')],[10.9,g('mount-gerizim')]]},
 shop:{pre:ON+off+"BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='shop';BSA_UI.ui.stack=[];BSA_UI.render();"+W(1200),wait:800,warm:30,dur:8,ev:[],each:"t=>{const s=window.__sc||(window.__sc=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+80&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.offsetParent).sort((a,b)=>b.clientHeight-a.clientHeight)[0]);const e=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;const m=Math.min(640,s.scrollHeight-s.clientHeight);s.scrollTop=m*(t<4?e(Math.max(0,Math.min(1,(t-.8)/2.8))):1-e(Math.max(0,Math.min(1,(t-4.8)/2.6))))}"},
 install:{pre:ON+off+"BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='mine';BSA_UI.ui.stack=[];BSA_UI.render();"+W(1200),wait:800,warm:30,dur:7.2,ev:[[1,sw(F[0])],[2,sw(F[1])],[3,sw(F[2])],[4,sw(F[3])],[5,sw(F[4])]]},
 game:{pre:ON+"BSA_UI.runStep(10);"+W(2500)+"[...document.querySelectorAll('button')].find(b=>/Новая игра/.test(b.textContent)).click();"+W(2500)+[1,2].map(()=>key('ArrowRight')+';'+W(600)+key('ArrowRight')+';'+W(1600)).join(''),wait:1200,warm:20,dur:15,ev:[[2.4,key('ArrowRight')],[3.2,key('ArrowRight')],[6.2,key('ArrowLeft')],[7,key('ArrowLeft')],[10,key('ArrowRight')],[10.8,key('ArrowRight')],[13.6,key('ArrowLeft')],[14.4,key('ArrowLeft')]]},
};
