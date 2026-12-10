import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def txt(pg): return (await pg.evaluate("(document.querySelector('#viewer,.viewer')||document.body).innerText.slice(0,200)")).replace('\n',' / ')
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)  # -> reader
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)  # -> viewer
        await snap(pg,'30_viewer'); await show(pg); print(await txt(pg))
        await swipe(pg,330,400,60,400); await snap(pg,'31_viewer_swipe'); print('swipe',await txt(pg))
        await swipe(pg,200,600,200,200); await snap(pg,'32_viewer_swipe_up'); 
        await swipe(pg,200,200,200,600); await snap(pg,'33_viewer_swipe_down'); await show(pg)
        # long press
        cdp=await c.new_cdp_session(pg)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':400}]}); await pg.wait_for_timeout(1200)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(500)
        await snap(pg,'34_longpress'); await show(pg)
        await b.close()
asyncio.run(main())
