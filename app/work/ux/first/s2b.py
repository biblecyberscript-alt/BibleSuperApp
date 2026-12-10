from lib import *
async def main():
    async with async_playwright() as p:
        b,pg = await start(p)
        for i in range(2,6):
            await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(700)
            print(i, await pg.evaluate("(document.querySelector('[data-act=onb][data-id=next]')||{}).closest&&document.querySelector('[data-act=onb][data-id=next]').parentElement.parentElement.innerText"))
        await pg.screenshot(path='onb5.png')
        await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='after_onb.png')
        await b.close()
asyncio.run(main())
