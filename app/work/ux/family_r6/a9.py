import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        print(await btns(pg,'[data-act=search]'))
        await pg.locator('[data-act=search]').first.tap(); await pg.wait_for_timeout(700)
        await shot(pg,'h0_search'); print(await btns(pg))
        await pg.keyboard.type('Давид'); await pg.wait_for_timeout(900)
        await shot(pg,'h1_david'); print(await btns(pg)); print((await txt(pg))[:600])
        await b.close(); print(errs)
asyncio.run(main())
