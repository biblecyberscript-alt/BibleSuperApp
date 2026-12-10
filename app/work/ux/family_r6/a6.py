import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await to_people(pg)
        await pg.locator('[data-act=ent][data-id="person:john-baptist"]').tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=page][data-id=pfamily]').tap(); await pg.wait_for_timeout(900)
        await shot(pg,'e1_fam'); print(await btns(pg)); print((await txt(pg))[-1500:])
        await b.close(); print(errs)
asyncio.run(main())
