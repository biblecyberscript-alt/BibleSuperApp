import {chromium,serve,W,ON,RD,G} from './lib.mjs';import {mkdirSync} from 'node:fs';
const SC=+process.argv[2]||1, only=process.argv.slice(3);const out=`/tmp/w/st${SC}`;mkdirSync(out,{recursive:true});
const U=await serve('/home/user/app5/app');const b=await chromium.launch();
const S={
 reader:RD(), home:ON+"BSA_UI.ui.tab='home';BSA_UI.render();",text:RD(4,"document.getElementById('rscroll').scrollTop=420;"),
 viewer:RD(4,"document.querySelector('[data-act=viewer]').click();"),
 people:RD(4,"document.querySelector('[data-act=chtab][data-id=people]').click();document.getElementById('rscroll').scrollTop=300;"),
 places:RD(4,"document.querySelector('[data-act=chtab][data-id=places]').click();document.getElementById('rscroll').scrollTop=300;"),
 events:RD(4,"document.querySelector('[data-act=chtab][data-id=events]').click();document.getElementById('rscroll').scrollTop=300;"),
 jesus:RD(4,"BSA_UI.openPerson('person:jesus-christ','JHN.4.10');"),sam:RD(4,"BSA_UI.openPerson('person:samaritan-woman','JHN.4.9');"),
 jbap:RD(1,"BSA_UI.openPerson('person:john-baptist');"),
 jhub:ON+"BSA.demo.readAll();BSA_UI.ui.stack=[{id:'person',params:{id:'person:jesus-christ'}}];BSA_UI.render();",
 jlinks:ON+"BSA.demo.readAll();BSA_UI.ui.stack=[{id:'plinks',params:{id:'person:jesus-christ'}}];BSA_UI.render();",
 jfam:ON+"BSA.demo.readAll();BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}];BSA_UI.render();",
 jchron:ON+"BSA.demo.readAll();BSA_UI.ui.stack=[{id:'pchron',params:{id:'person:jesus-christ'}}];BSA_UI.render();",
 samaria:RD(4,"BSA_UI.openPlace('place:samaria');"),galilee:RD(4,"BSA_UI.openPlace('place:galilee');"),
 plhub:G+"BSA.progress.markRead('JHN.4');BSA_UI.gReset();BSA_UI.ui.stack=[{id:'place',params:{id:'place:samaria'}}];BSA_UI.render();",
 map:ON+"BSA_UI.ui.tab='bible';BSA_UI.ui.stack=[{id:'map',params:{id:'place:sychar'}}];BSA_UI.render();"+W(6000),
 mapall:ON+"BSA_UI.ui.tab='bible';BSA_UI.ui.stack=[{id:'map',params:{}}];BSA_UI.render();"+W(6000),
 plan:G+"BSA_UI.ui.stack=[{id:'research',params:{}}];BSA_UI.render();",
 q:RD(4,"BSA_UI.openAsk('samaritan-water','JHN.4.9');"),ans:RD(4,"BSA_UI.openAsk('samaritan-water','JHN.4.9');"+W(400)+"document.querySelector('[data-act=askgo]').click();"),
 step:G+"BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});",
 stop:ON+"BSA.command('bsa.research','onboard',{answers:{like:'who'}});BSA_UI.gReset();BSA_UI.goRead(9);"+W(500)+"document.querySelector('.gm.g[data-g=f]').click();",
 game:ON+"BSA_UI.runStep(10);",games:ON+"BSA_UI.ui.tab='home';BSA_UI.render();document.querySelector('[data-act=fmtlib][data-id=\"bsa.game\"]').click();",
 fill:ON+"BSA_UI.ui.tab='workshop';BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.illustrations'}}];BSA_UI.render();",
 fkv:ON+"BSA_UI.ui.tab='workshop';BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.keyverses'}}];BSA_UI.render();",
 shop:ON+"BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='shop';BSA_UI.render();",mine:ON+"BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='mine';BSA_UI.render();",
 author:ON+"BSA_UI.ui.stack=[{id:'author',params:{}}];BSA_UI.render();",ills:RD(4,"document.querySelector('[data-act=chtab][data-id=ill]').click();document.getElementById('rscroll').scrollTop=300;"),
};
const E=Object.entries(S).filter(([k])=>!only.length||only.includes(k));let i=0;
await Promise.all([0,1,2].map(async()=>{while(i<E.length){const[k,js]=E[i++];const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:SC});const p=await c.newPage();p.on('pageerror',e=>console.log(k,'ERR',e.message));try{await p.goto(U);await p.waitForTimeout(400);await p.evaluate(`(async()=>{${js}})()`);await p.waitForTimeout(2200);await p.screenshot({path:`${out}/${k}.png`})}catch(e){console.log(k,e.message.slice(0,150))}await c.close()}}));process.exit()
