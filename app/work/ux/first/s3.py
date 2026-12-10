from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await start(p)
        for i in range(4):
            await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(500)
        await ctl(pg)
        await pg.get_by_text('Начать читать').click(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='after_onb.png')
        await ctl(pg)
        await b.close()
asyncio.run(main())
