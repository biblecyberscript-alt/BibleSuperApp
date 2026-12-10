import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def state(pg,tag):
    print(tag,'|',await pg.evaluate("(()=>{const o=document.querySelector('.viewer,#viewer,[class*=viewer]');const a=document.querySelector('[data-act=chtab].on,[data-act=chtab].act,[data-act=chtab][aria-selected=true]');return 'viewerEl='+(o?o.className+' '+JSON.stringify(o.getBoundingClientRect()):'none')+' activetab='+(a&&a.dataset.id)+' acts='+[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0}).map(e=>e.dataset.act).filter((v,i,a)=>a.indexOf(v)==i).join(',')})()"))
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        r=await pg.evaluate("(()=>{const e=document.querySelector('[data-act=chtab][data-id=ill]');return JSON.stringify(e.getBoundingClientRect())})()"); print('chip ill rect',r)
        await pg.touchscreen.tap(W//2,int(H*0.35)); await pg.wait_for_timeout(600); await state(pg,'tap cover')
        await pg.touchscreen.tap(W//2,int(H*0.35)); await pg.touchscreen.tap(W//2,int(H*0.35)); await pg.wait_for_timeout(800); await state(pg,'double tap')
        await pg.screenshot(path=str(OUT/(dev+'_k_dbl.png')))
        await b.close()
asyncio.run(main())
