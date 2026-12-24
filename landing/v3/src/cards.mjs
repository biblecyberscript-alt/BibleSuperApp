// Карточки PARTNER ID и подарочные ключи: берём присланный SVG и меняем только нужные надписи
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire('/tmp/')('playwright');
const up='/mnt/user-data/uploads/',L={1:'a100fbfd-PARTNER_ID___lvl_1.svg',3:'75557439-PARTNER_ID___lvl_3.svg',4:'64b5532e-PARTNER_ID___lvl_4.svg'},OUT=process.argv[2]||'/tmp/w/n/pk';fs.mkdirSync(OUT,{recursive:true});
const font=n=>'data:font/woff2;base64,'+fs.readFileSync(new URL('../fonts/'+n,import.meta.url)).toString('base64');
const css=`@font-face{font-family:F;src:url(${font('flex-cyrillic.woff2')});unicode-range:U+0400-04FF,U+2116;font-weight:100 1000;font-stretch:25% 151%}@font-face{font-family:F;src:url(${font('flex-latin.woff2')});font-weight:100 1000;font-stretch:25% 151%}body{margin:0;background:transparent}text{font-family:F;font-stretch:84%}`;
const C=[
 {n:'id1',l:1},{n:'id3',l:3},
 {n:'id2',l:3,c:'#2C8C93',hide:[10,11,12,53,54,55,56,59,60,61,62.5,23],t:[['Партнёр «1+1»',372,181,31,'#F8F9E9',600,'middle'],['II',116,186,46,'#F8F9E9',800,'middle'],['II',738,186,46,'#F8F9E9',800,'middle']],roman:'II'},
 {n:'key1',l:3,key:1,c:'#869F04',who:'близкому человеку',code:'BSA-GIFT-30DN-1A'},
 {n:'key2',l:3,key:1,c:'#2C8C93',who:'через церковь',code:'BSA-GIFT-30DN-1B'},
];
const b=await chromium.launch();
await Promise.all(C.map(async c=>{const p=await b.newPage({viewport:{width:857,height:1836},deviceScaleFactor:.75});let s=fs.readFileSync(up+L[c.l],'utf8');if(c.c)s=s.replaceAll('#869F04',c.c);
 await p.setContent(`<style>${css}</style>`+s);await p.waitForTimeout(700);
 await p.evaluate(c=>{const svg=document.querySelector('svg'),E=[...svg.querySelectorAll('image,use,path,rect')].filter(e=>!e.closest('defs,mask,clipPath')),NS='http://www.w3.org/2000/svg';
  const box=(x0,y0,x1,y1)=>E.forEach(e=>{const r=e.getBoundingClientRect(),f=e.getAttribute('fill')||'';if(r.x>=x0&&r.right<=x1&&r.y>=y0&&r.bottom<=y1)e.style.display='none'});
  const T=(t,x,y,size,fill,w=700,a='middle',ls=0,ex='')=>{const n=document.createElementNS(NS,'text');n.textContent=t;for(const [k,v]of Object.entries({x,y,'font-size':size,fill,'font-weight':w,'text-anchor':a,'letter-spacing':ls}))n.setAttribute(k,v);n.style.cssText=ex;svg.append(n);return n};
  if(c.roman||c.key){box(95,146,138,194);box(716,146,760,194);box(220,155,640,186)}
  if(c.roman){T('II',117,187,46,'#F8F9E9',800);T('II',738,187,46,'#F8F9E9',800);T('ПАРТНЁР «1+1»  •  2026',428,181,29,'#F8F9E9',650);
   box(268,1168,300,1198);box(553,1168,586,1198);box(626,325,725,364);T('0128',684,360,38,'#F8F9E9',800);
   T('II',284,1194,30,c.c,800);T('II',571,1194,30,c.c,800);T('BSA1-M52R-X77K-3TQ6',430,1588,50,'#0A0B09',800,'middle',3);box(120,1545,740,1592)}
  if(c.key){T('ПОДАРОЧНЫЙ КЛЮЧ  •  2026',428,181,29,'#F8F9E9',650);T('1',117,187,46,'#F8F9E9',800);T('1',738,187,46,'#F8F9E9',800);
   box(575,275,730,365);T('GIFT KEY',652,303,28,'#0A0B09',750);const o=T('30 дней',652,358,34,'#F8F9E9',800);
   box(150,436,700,962);box(245,1145,610,1222);box(215,950,652,1046);box(108,1064,755,1135);box(220,1336,642,1366);box(320,1364,536,1394);box(186,1484,670,1516);box(120,1545,740,1592);
   const k=document.createElementNS(NS,'g');k.innerHTML=`<g transform="translate(427 640) rotate(-45)"><path fill-rule="evenodd" fill="#F8F9E9" d="M-214 0a92 92 0 1 0 177.600 32H92v54h56V32h34v40h52V32h20q20 0 20-20v-24q0-20-20-20H-36.400A92 92 0 0 0-214 0zm52 0a40 40 0 1 1 80 0a40 40 0 0 1-80 0z"/></g>`;svg.append(k);
   T('ПОДАРОЧНЫЙ',428,1030,90,c.c,900,'middle',2);T('КЛЮЧ ДОСТУПА',428,1124,80,'#0A0B09',900,'middle',1);T('30 ДНЕЙ',428,1196,40,c.c,750,'middle',7);
   T('К платформе библейских инструментов',430,1360,26,'#0A0B09',450);T('Bible Super App',430,1392,26,'#0A0B09',450);T(('Вручается '+c.who).toUpperCase(),428,1510,28,'#0A0B09',750);T(c.code,430,1590,57,'#0A0B09',800,'middle',4)}
 },c);
 await p.waitForTimeout(200);await p.locator('svg').first().screenshot({path:`${OUT}/${c.n}.png`,omitBackground:true});}));process.exit()
