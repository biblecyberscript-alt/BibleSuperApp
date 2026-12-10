import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        await audit(pg,dev+'_i_top')
        print(await pg.evaluate(r"[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top<H0}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.getAttribute('aria-label')||e.innerText).slice(0,30).replace(/\n/g,' ')).join('\n')".replace('H0',str(int(H*0.75)))))
        # single tap on cover image: what happens?
        await pg.touchscreen.tap(W//2,int(H*0.35)); await pg.wait_for_timeout(900)
        await audit(pg,dev+'_i_tapcover'); print('after cover tap:',await txt(pg,200))
        await b.close()
asyncio.run(main())
