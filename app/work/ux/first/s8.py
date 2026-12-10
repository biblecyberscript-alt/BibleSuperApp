from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2500)
        cdp = await pg.context.new_cdp_session(pg)
        async def drag(x,y0,y1):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y0}]})
            n=12
            for i in range(1,n+1):
                await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y0+(y1-y0)*i/n}]}); await pg.wait_for_timeout(16)
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            await pg.wait_for_timeout(600)
        await drag(195,700,300)
        print(await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        await pg.screenshot(path='r1_c.png')
        await b.close()
asyncio.run(main())
