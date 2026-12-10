from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        await pg.wait_for_timeout(3000); await pg.screenshot(path='d0.png'); print('after 3s:',await txt(pg,200))
        # scroll to read
        for i in range(8):
            await swipe(pg,200,600,350)
        print('scroll',await sc(pg)); await pg.screenshot(path='d1.png')
        print(await txt(pg,100)); await acts(pg)
        for i in range(6):
            await swipe(pg,200,600,350)
        print('scroll',await sc(pg)); await pg.screenshot(path='d2.png'); await acts(pg)
        await b.close()
asyncio.run(main())
