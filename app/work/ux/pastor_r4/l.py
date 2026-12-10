import sys
from lib2 import *
dev=sys.argv[1]; H=VP[dev][1]; W=VP[dev][0]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await tapvis(pg,'[data-act=chpick]'); await tapvis(pg,'[data-act=read]',3,1500)
        if dev=='ph': await hswipe(pg,330,520,60)
        await pg.screenshot(path=str(OUT/(dev+'_l_chips.png')))
        ok=await tapvis(pg,'[data-act=chtab][data-id=ill]',0,1000); print('tapped ill',ok)
        await audit(pg,dev+'_l_ill'); 
        print(await pg.evaluate(r"[...document.querySelectorAll('[data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.top>100&&r.top<innerHeight}).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+(e.getAttribute('aria-label')||e.innerText).slice(0,30).replace(/\n/g,' ')).join('\n')"))
        await b.close()
asyncio.run(main())
