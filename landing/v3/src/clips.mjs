import {W,ON,RD,G} from './lib.mjs';
const click=s=>`document.querySelector(${JSON.stringify(s)}).click()`;
const show=(o,x='')=>`document.querySelector('iframe').contentWindow.postMessage({bsaMapApp:{show:${JSON.stringify(o)}}},'*')`;
const g=n=>click(`.gm.g[data-id="${n}"]`),key=k=>`document.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true}))`;
export const CLIPS={
 map:{pre:ON+"BSA_UI.ui.tab='bible';BSA_UI.ui.stack=[{id:'map',params:{}}];BSA_UI.render();"+W(6000)+show({place:'region:galilee'}),wait:80000,warm:30,dur:13.4,ev:[[1.2,show({place:'region:samaria'})],[3.6,show({place:'region:judea'})],[6,show({place:'place:capernaum'})],[9.6,show({place:'region:galilee'})]]},
 guide:{pre:ON+"BSA.command('bsa.research','onboard',{answers:{like:'who'}});BSA_UI.gReset();BSA_UI.goRead(4);"+W(4500)+g('mount-gerizim'),wait:900,warm:36,dur:11,ev:[[2.6,click('.gcx')],[7.9,g('mount-gerizim')]]},
 game:{pre:ON+"BSA_UI.runStep(10);"+W(2500)+"[...document.querySelectorAll('button')].find(b=>/Новая игра/.test(b.textContent)).click();"+W(2500)+[1,2].map(()=>key('ArrowRight')+';'+W(600)+key('ArrowRight')+';'+W(1600)).join(''),wait:1200,warm:20,dur:8,ev:[[1.5,key('ArrowRight')],[3.4,key('ArrowRight')],[5.4,key('ArrowLeft')],[7.3,key('ArrowLeft')]]},
};
