from lib2 import *
async def drag(pg,cdp,x0,y0,x1,y1,n=12):
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
    for i in range(1,n+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/n,'y':y0+(y1-y0)*i/n}]}); await pg.wait_for_timeout(16)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(900)
async def main():
    async with async_playwright() as p:
        b,pg = await setup(p)
        await pg.wait_for_timeout(2000)
        await pg.locator('[data-act=tab][data-id=home]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').tap(); await pg.wait_for_timeout(800)
        await pg.locator('.btn.sm[data-act=demo]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-act=spmenu][data-id=new]').tap(); await pg.wait_for_timeout(1500)
        cdp = await pg.context.new_cdp_session(pg)
        await pg.touchscreen.tap(195,620); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='g_a.png'); print('--- after tap card'); await txt(pg,500); await ctl(pg)
        await b.close()
if __name__=="__main__": asyncio.run(main())
