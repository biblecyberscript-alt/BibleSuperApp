import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await to_people(pg)
        await pg.locator('[data-act=ent][data-id="person:jesus-christ"]').tap(); await pg.wait_for_timeout(900)
        await pg.locator('[data-act=page][data-id=pfamily]').tap(); await pg.wait_for_timeout(900)
        # tap Mary
        await pg.locator('[data-p="person:mary-mother-jesus"]').tap(); await pg.wait_for_timeout(900)
        await shot(pg,'g1_mary'); print(await btns(pg)); print((await txt(pg))[:700])
        await pg.locator('[data-act=back]').first.tap() if await pg.locator('[data-act=back]').count() else None
        await pg.wait_for_timeout(600); await shot(pg,'g2_back'); print(await btns(pg))
        await b.close(); print(errs)
asyncio.run(main())
