import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1000)
        await pg.evaluate("document.getElementById('rscroll').scrollTop=1100"); await pg.wait_for_timeout(500)
        s0=await pg.evaluate("document.getElementById('rscroll').scrollTop")
        await pg.locator('#rscroll [data-act=ent][data-id="person:jesus-christ"]').first.tap(); await pg.wait_for_timeout(900)
        await shot(pg,'x1_sheet')
        await pg.locator('[data-act=page][data-id=pfamily]').first.tap(); await pg.wait_for_timeout(800)
        await shot(pg,'x2_tree')
        await pg.locator('[data-act=back]').first.tap(); await pg.wait_for_timeout(700)
        await shot(pg,'x3_back'); print(await btns(pg,'[data-act=back],[data-act=sclose],[data-act=returnread],.retchip,[data-act=ret]'))
        s1=await pg.evaluate("document.getElementById('rscroll')?.scrollTop"); print('scroll',s0,s1)
        print((await txt(pg))[:300])
        await b.close(); print(errs)
asyncio.run(main())
