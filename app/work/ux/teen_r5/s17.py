import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=search]'); await pg.wait_for_timeout(500)
        await pg.fill('#sq','ходил по воде'); await pg.wait_for_timeout(600); await snap(pg,'a0_empty'); await show(pg)
        await pg.fill('#sq','по морю'); await pg.wait_for_timeout(600); await snap(pg,'a1_results'); await show(pg)
        t=await pg.query_selector('[data-act=sqgo],[data-act=ev],[data-act=sres]')
        els=await pg.evaluate("[...document.querySelectorAll('[data-act]')].map(e=>e.dataset.act).join(',')")
        print(els)
        await b.close()
asyncio.run(main())
