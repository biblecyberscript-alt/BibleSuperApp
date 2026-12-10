import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await snap(pg,'10_home_clean')
        # swipe hero carousel
        await swipe(pg,330,250,60,250); await snap(pg,'11_hero_swipe1')
        await swipe(pg,330,250,60,250); await snap(pg,'12_hero_swipe2')
        await swipe(pg,330,250,60,250); await snap(pg,'13_hero_swipe3')
        # tap the picture icon top right of hero
        await pg.tap('[data-act=viewer], .hero [aria-label*=Откр]') if await pg.query_selector('[data-act=viewer]') else print('no viewer btn')
        await pg.wait_for_timeout(600); await snap(pg,'14_after_pic_icon'); await show(pg)
        await b.close()
asyncio.run(main())
