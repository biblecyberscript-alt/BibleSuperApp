import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=people]').tap(); await pg.wait_for_timeout(700)
        await shot(pg,'c1_people'); print(await btns(pg))
        print((await txt(pg))[:900])
        await b.close(); print(errs)
asyncio.run(main())
