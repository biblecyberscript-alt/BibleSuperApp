from lib import *
async def main():
    async with async_playwright() as p:
        b,pg = await start(p)
        for i in range(2,6):
            await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(700)
            await info(pg,f'02_onb{i}')
        await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(1000)
        await info(pg,'03_after_onb')
        await b.close()
asyncio.run(main())
