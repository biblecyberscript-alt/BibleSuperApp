import sys
from lib2 import *
dev=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b,c,pg=await start(p,dev); await onboard(pg)
        await pg.locator('[data-act=layers]').tap(); await pg.wait_for_timeout(600)
        await pg.locator('[data-act=aa]').tap(); await pg.wait_for_timeout(600)
        await audit(pg,dev+'_d_aa'); 
        print(await pg.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.getBoundingClientRect().top>300).map(e=>e.dataset.act+'|'+e.dataset.id+'|'+e.innerText.replace(/\n/g,' ').slice(0,30)).join('\n')"))
        await b.close()
asyncio.run(main())
