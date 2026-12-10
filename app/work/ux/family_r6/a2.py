import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await start(p)
        for i in range(8):
            t=await pg.evaluate("[...document.querySelectorAll('[data-act=onb]')].filter(e=>e.offsetParent).map(e=>e.dataset.id+':'+e.innerText.trim()).join('|')")
            print(i,t)
            if not t: break
            await shot(pg,'a_onb%d'%i)
            await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(500)
        await shot(pg,'a_after')
        print((await txt(pg))[:400]); print(errs); await b.close()
asyncio.run(main())
