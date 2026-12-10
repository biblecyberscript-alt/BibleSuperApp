import sys
from lib2 import *
dev=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        n=0
        await tapvis(pg,'[data-act=chpick]'); n+=1
        await audit(pg,dev+'_e_lib'); print(await txt(pg,500))
        print(await pg.evaluate(r"[...document.querySelectorAll('[data-act=read]')].slice(0,6).map(e=>e.dataset.id+'|'+e.innerText.replace(/\n/g,' ').slice(0,60)).join('\n')"))
        await tapvis(pg,'[data-act=read]',3,1500); n+=1
        await audit(pg,dev+'_e_ch4'); print('TAPS to ch4',n); print(await txt(pg,500))
        await pg.context.storage_state(path=str(OUT/(dev+'_state.json')))
        await b.close()
asyncio.run(main())
