import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)
        print('hero chip:', await pg.evaluate("document.querySelector('[aria-label^=\"Стиль иллюстрации\"]').getAttribute('aria-label')"))
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)
        for i in range(7):
            print(await pg.evaluate("document.querySelector('.viewer .slabel').innerText.split(String.fromCharCode(10)).join(' | ')"), await pg.evaluate("document.querySelector('.viewer img').getAttribute('src')"))
            await pg.tap('[data-act=vnext]'); await pg.wait_for_timeout(500)
        await pg.tap('[data-act=vclose]'); await pg.wait_for_timeout(700)
        print('after close hero chip:', await pg.evaluate("document.querySelector('[aria-label^=\"Стиль иллюстрации\"]').getAttribute('aria-label')"))
        await b.close()
asyncio.run(main())
