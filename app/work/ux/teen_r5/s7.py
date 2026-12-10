import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
Q="""()=>{const v=document.querySelector('.viewer,#viewer,[class*=viewer]');const imgs=[...document.querySelectorAll('img')].filter(i=>{const r=i.getBoundingClientRect();return r.width>300&&r.height>300}).map(i=>i.currentSrc.split('/').slice(-3).join('/'));const bg=[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e).backgroundImage;return s&&s!='none'&&s.includes('url')&&e.getBoundingClientRect().width>300}).map(e=>e.className+':'+getComputedStyle(e).backgroundImage.slice(-50));return JSON.stringify({vcls:v&&v.className,imgs,bg:bg.slice(0,4),txt:(v||document.body).innerText.slice(0,80)})}"""
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900)
        print('v0',await pg.evaluate(Q))
        await swipe(pg,330,400,60,400); print('v1',await pg.evaluate(Q)); await snap(pg,'35_after_swipe')
        await pg.tap('[data-act=vnext]'); await pg.wait_for_timeout(700); print('v2',await pg.evaluate(Q)); await snap(pg,'36_after_vnext')
        await pg.tap('[data-act=vnext]'); await pg.wait_for_timeout(700); print('v3',await pg.evaluate(Q)); await snap(pg,'37_after_vnext2')
        await show(pg)
        await b.close()
asyncio.run(main())
