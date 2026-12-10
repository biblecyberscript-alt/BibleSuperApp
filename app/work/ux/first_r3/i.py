from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        await pg.locator('[data-act=chtab][data-id=people]').tap(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=ent][data-id="person:john-baptist"]').tap(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='i1.png'); print('PERSON:',await txt(pg,1200)); await acts(pg)
        await vswipe(pg,200,600,200); await pg.screenshot(path='i2.png')
        await b.close()
asyncio.run(main())
