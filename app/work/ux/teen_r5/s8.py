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
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)
        await pg.evaluate("window.__ev=[];['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchend'].forEach(t=>document.querySelector('.viewer').addEventListener(t,e=>window.__ev.push(t+':'+Math.round(e.clientX||0))))")
        await swipe(pg,330,400,60,400,steps=15)
        print(await pg.evaluate("window.__ev.join(' ')"))
        print(await pg.evaluate("document.querySelector('.viewer .slabel b').innerText"))
        await b.close()
asyncio.run(main())
