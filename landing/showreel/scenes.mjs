// Шоурил BSA для лендинга: какие экраны снимаем из живого прототипа (app/) и как до них дойти.
// step — JS, который выполняется на странице прототипа (как шаги в app/work/shots_v3.py).
// map — особый кадр: снимается сама карта map/index.html с камерой и выделением областей.
const wait = ms => `await new Promise(r=>setTimeout(r,${ms}));`;
const newGame = `BSA_UI.ui.onboarded=true;BSA_UI.runStep(10);${wait(600)}`
  + `var b=[...document.querySelectorAll('button,[data-act]')].find(x=>/Новая игра/.test(x.textContent));b&&b.click();${wait(900)}`;
const nextCard = `var c=document.getElementById('spcard');c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));${wait(900)}`;

// Маскот путеводителя — молодой пастор в очках (лоу-поли, файлы mascot/*.webp из guide-mascot/v3).
// В прототипе пока нарисован «листик» (svg.mascot в app-v3.js.parts/11-guide.js). Для кадров подменяем его на лету:
// аватар-голова в маленьких местах, а над облаком вопроса — поза «думает», выглядывает из-за верхнего края окна.
export const MASCOT = `
const M='/__landing/mascot/';
document.querySelectorAll('svg.mascot').forEach(s=>{
  const host=s.parentElement, cloud=host&&host.classList.contains('gmas')&&host.closest('.gcl');
  if(cloud){
    const sc=document.getElementById('rscroll'); if(sc){ sc.scrollTop -= 215 - cloud.getBoundingClientRect().top; }
    host.style.visibility='hidden';
    if(getComputedStyle(cloud).position==='static') cloud.style.position='relative';
    cloud.style.overflow='visible';
    const p=document.createElement('img'); p.src=M+'w2-think.webp'; p.alt='';
    p.style.cssText='position:absolute;right:10px;bottom:calc(100% - 3px);width:112px;height:auto;pointer-events:none;z-index:3;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))';
    cloud.appendChild(p); return;
  }
  const w=s.getAttribute('width')||40, i=document.createElement('img'); i.src=M+'icon-head.webp'; i.alt='';
  i.style.cssText='width:'+w+'px;height:'+w+'px;border-radius:50%;object-fit:cover;object-position:50% 20%;background:#D9EFA0;display:block';
  s.replaceWith(i);
});
await Promise.race([Promise.all([...document.querySelectorAll('img[src^="/__landing"]')].map(i=>i.decode().catch(()=>{}))), new Promise(r=>setTimeout(r,2000))]);
`;

export const SCREENS = {
  home: `BSA_UI.ui.onboarded=true;BSA_UI.ui.tab='home';BSA_UI.render();${wait(600)}`,
  layers: `BSA_UI.ui.onboarded=true;BSA_UI.goRead(4);${wait(300)}document.querySelector('[data-act=layers]').click();${wait(600)}`,
  john: `BSA_UI.ui.onboarded=true;BSA_UI.goRead(4);${wait(300)}BSA_UI.openPerson('person:john-baptist');${wait(900)}`,
  jesus: `BSA_UI.ui.onboarded=true;BSA_UI.goRead(4);${wait(300)}BSA_UI.openPerson('person:jesus-christ','JHN.4.10');${wait(900)}`,
  'jesus-tree': `BSA_UI.ui.onboarded=true;BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:jesus-christ'}}];BSA_UI.render();${wait(700)}`,
  game: `BSA_UI.ui.onboarded=true;BSA_UI.runStep(10);${wait(700)}`,
  'game-card': newGame + nextCard + nextCard,
  guide: `BSA_UI.ui.onboarded=true;BSA.command('bsa.research','onboard',{answers:{read:'some',like:'who',time:'5'}});BSA_UI.gReset();`
    + `BSA.progress.markRead('JHN.1');BSA.progress.markRead('JHN.2');BSA.progress.markRead('JHN.3');BSA_UI.gReset();`
    + `BSA_UI.openTarget('chapter:JHN.4',{verseId:'JHN.4.1',stepId:'step:4a'});${wait(500)}`
    + `document.getElementById('rscroll').scrollTop=document.querySelector('.v[data-vid="JHN.4.7"]').offsetTop;${wait(300)}`
    + `document.querySelector('[data-act=g][data-g=q][data-id="q:4-9"]').click();${wait(900)}`,
  workshop: `BSA_UI.ui.onboarded=true;BSA_UI.ui.tab='workshop';BSA_UI.ui.wsTab='shop';BSA_UI.render();${wait(600)}`,
  illustration: `BSA_UI.ui.onboarded=true;BSA_UI.goRead(4);${wait(300)}BSA_UI.openViewer();${wait(900)}`,
};

// 3D-карта: три области выделены вместе, средняя высота (~250 км, без подписей городов), камера наклонена — рельеф, города точками.
export const MAP = {
  regions: ['galilee', 'samaria', 'judea'],
  view: { x: -4, z: -42, dist: 410, tilt: -16, yaw: 0 },
};
