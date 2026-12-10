import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await to_people(pg)
        await pg.locator('[data-act=ent][data-id="person:jesus-christ"]').tap(); await pg.wait_for_timeout(900)
        await shot(pg,'f1_jesus_sheet')
        print(await btns(pg,'[data-act=page]'))
        await pg.locator('[data-act=page][data-id=pfamily]').tap(); await pg.wait_for_timeout(900)
        await shot(pg,'f2_jesus_fam'); d=await famdump(pg)
        for n in d['nodes']: print(n)
        print(d['more'],d['dashed'],d['total'],d['inW'],d['trW'],d['trScroll'])
        await b.close(); print(errs)
asyncio.run(main())
