import asyncio,sys; sys.path.insert(0,'.')
from lib import *
async def swipe(pg,x1,y1,x2,y2,steps=8):
    await pg.evaluate("1")
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y1}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*i/steps,'y':y1+(y2-y1)*i/steps}]})
        await pg.wait_for_timeout(15)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await swipe(pg,330,400,60,400)
        print('after swipe left:', (await pg.evaluate("document.body.innerText.slice(0,200)")).replace('\n',' / '))
        await snap(pg,'02_swipe_onb')
        for i in range(6):
            t=await pg.query_selector('[data-act=onb][data-id=next]')
            if not t: break
            print(i,(await pg.evaluate("document.body.innerText.slice(0,260)")).replace('\n',' / '))
            await snap(pg,f'03_onb{i}')
            await t.click(); await pg.wait_for_timeout(500)
        print('END', (await pg.evaluate("document.body.innerText.slice(0,300)")).replace('\n',' / '))
        await snap(pg,'04_after_onb')
        await show(pg)
        await c.storage_state(path=str(OUT/'state_after_onb.json'))
        await b.close()
asyncio.run(main())
