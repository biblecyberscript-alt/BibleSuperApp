import {chromium,serve,W,ON,RD} from './lib.mjs';
const F=['bsa.map','bsa.dossier','bsa.research','bsa.illustrations','bsa.game'];const off=F.map(f=>`BSA.setEnabled('${f}',false);`).join('');
const U=await serve('/tmp/w/app3');const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:1.8140});
await p.goto(U);await p.waitForTimeout(500);await p.evaluate(`(async()=>{${ON+off}BSA_UI.ui.tab='home';BSA_UI.ui.stack=[];BSA_UI.render();})()`);
await p.waitForTimeout(1500);await p.screenshot({path:'s/h0.png'});
await p.addStyleTag({content:'.wc.live.off>i{position:relative;filter:none!important;opacity:1!important;background:rgba(184,224,38,.07)!important;border:1.5px dashed rgba(184,224,38,.75)!important;box-shadow:none!important}.wc.live.off>i *{display:none!important}.wc.live.off>i::after{content:"";position:absolute;inset:0;margin:auto;width:20px;height:20px;background:linear-gradient(#b8e026,#b8e026) 50%/100% 2.4px no-repeat,linear-gradient(#b8e026,#b8e026) 50%/2.4px 100% no-repeat}.wc.live.off span{opacity:1!important;color:#e6edf0!important}'});await p.waitForTimeout(400);await p.screenshot({path:'s/s-slots.png'});
await p.evaluate(`(async()=>{${F.map(f=>`BSA.setEnabled('${f}',true);`).join('')}BSA_UI.render();})()`);await p.waitForTimeout(1200);await p.screenshot({path:'s/s-homeon.png'});
await b.close();process.exit()
