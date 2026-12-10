from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        await pg.locator('[data-act=chtab][data-id=people]').tap(); await pg.wait_for_timeout(900)
        await pg.screenshot(path='h1.png'); print('PEOPLE:',await txt(pg,800)); await acts(pg)
        await b.close()
asyncio.run(main())
