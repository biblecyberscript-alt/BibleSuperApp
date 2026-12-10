import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await shot(pg,'b0_home')
        print(await btns(pg))
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1200)
        await shot(pg,'b1_read'); print(await btns(pg)); print((await txt(pg))[:500])
        print(errs); await b.close()
asyncio.run(main())
