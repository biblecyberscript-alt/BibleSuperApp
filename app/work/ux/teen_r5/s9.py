import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)
        # swipe on reader hero image
        await swipe(pg,330,200,60,200,steps=15); await snap(pg,'40_reader_hero_swipe'); 
        print('style after swipe', await pg.evaluate("document.querySelector('[aria-label^=\"Стиль иллюстрации\"]').getAttribute('aria-label')"))
        await pg.tap('[data-act=chtab][data-id=ill]'); await pg.wait_for_timeout(700); await snap(pg,'41_ill_tab'); await show(pg)
        print((await pg.evaluate("document.querySelector('#rscroll')?document.querySelector('#rscroll').innerText.slice(0,500):''")))
        await b.close()
asyncio.run(main())
