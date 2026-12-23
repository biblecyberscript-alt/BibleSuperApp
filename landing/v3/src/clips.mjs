import {W,ON,RD,G} from './lib.mjs';
const click=s=>`document.querySelector(${JSON.stringify(s)}).click()`;
// плавная прокрутка самого верхнего прокручиваемого блока
const scr=(list)=>`(t)=>{for(const [a,b,y0,y1,sel] of ${JSON.stringify(list)}){if(t>=a&&t<=b+.05){const u=Math.min(1,(t-a)/(b-a)),e=u*u*u*(u*(6*u-15)+10);const s=sel?document.querySelector(sel):[...document.querySelectorAll('.scroll,.pad,.sheet *,.page *')].filter(e=>e.offsetParent&&e.scrollHeight>e.clientHeight+60&&/auto|scroll/.test(getComputedStyle(e).overflowY)).pop();if(s){s.style.scrollBehavior='auto';s.scrollTop=y0+(y1-y0)*e}}}}`;
const map=o=>`document.querySelector('iframe').contentWindow.postMessage({bsaMapApp:{show:${JSON.stringify(o)}}},'*')`;
export const CLIPS={
 styles:{pre:RD(4),wait:6500,dur:8,ev:[1.2,2.8,4.4,6,7.4].slice(0,5).map(t=>[t,"BSA_UI.nextStyle(4)"])},
 viewer:{pre:RD(4)+W(5000)+click('[data-act=viewer]'),wait:2500,dur:8,ev:[1.2,2.8,4.4,6,7.4].map(t=>[t,click('[data-act=vnext]')])},
 dossier:{pre:ON+"BSA.demo.readAll();"+RD(4,"document.getElementById('rscroll').scrollTop=430;"),wait:6500,dur:10,
   ev:[[.7,"BSA_UI.openPerson('person:jesus-christ','JHN.4.10')"],[4,"BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}];BSA_UI.render()"],[6.6,"BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:jesus-christ'}}];BSA_UI.render()"],[7.6,click('[data-act=lgopen][data-id=twelve]')]],
   each:scr([[1.8,3.6,0,330]])},
 place:{pre:RD(4,"document.getElementById('rscroll').scrollTop=430;"),wait:6500,dur:6,ev:[[.6,"BSA_UI.openPlace('place:samaria')"]],each:scr([[2.6,5,0,360]])},
 map:{pre:ON+"BSA_UI.ui.tab='bible';BSA_UI.ui.stack=[{id:'map',params:{}}];BSA_UI.render();",wait:7000,dur:10,ev:[[.6,map({place:'place:sychar'})],[4.2,map({place:'place:capernaum'})],[7.2,map({place:'place:jerusalem'})]]},
 guide:{pre:ON+"BSA.command('bsa.research','onboard',{answers:{like:'who'}});BSA_UI.gReset();BSA_UI.goRead(9);",wait:6500,dur:9,
   ev:[[2,click('.gm.g[data-g=f]')],[5.6,"BSA_UI.ui.gWelcome=1;BSA_UI.ui.stack=[{id:'research',params:{}}];BSA_UI.render()"]],each:scr([[.2,1.7,0,420,'#rscroll']])},
 plan:{pre:G+"BSA_UI.ui.stack=[{id:'research',params:{}}];BSA_UI.render();",wait:3000,dur:5,ev:[]},
 ask:{pre:RD(4,"document.getElementById('rscroll').scrollTop=430;"),wait:6500,dur:8,ev:[[.6,"BSA_UI.openAsk('samaritan-water','JHN.4.9')"],[3,click('[data-act=askgo]')]]},
 game:{pre:ON+"BSA_UI.runStep(10);",wait:2500,dur:12,ev:[[1,"[...document.querySelectorAll('button')].find(b=>/Новая игра/.test(b.textContent)).click()"],...[[4.2,'ArrowRight'],[5.2,'ArrowRight'],[7,'ArrowLeft'],[8,'ArrowLeft'],[9.8,'ArrowRight'],[10.8,'ArrowRight']].map(([t,k])=>[t,`document.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true}))`])]},
 install:{pre:ON+"BSA.setEnabled('bsa.illustrations',false);BSA_UI.ui.tab='workshop';BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.illustrations'}}];BSA_UI.render();",wait:2500,dur:5,ev:[[1.2,"[...document.querySelectorAll('button')].filter(b=>/^(Добавить|Включить)$/.test(b.textContent.trim())&&b.offsetParent).pop().click()"]]},
 shop:{pre:ON+"BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='shop';BSA_UI.render();",wait:2500,dur:6,ev:[],each:scr([[.8,3,0,420],[3.6,5.6,420,0]])},
};
