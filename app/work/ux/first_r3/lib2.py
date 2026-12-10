import sys
sys.path.insert(0,'.')
from lib import *
async def txt(pg,n=500): return (await pg.evaluate("document.body.innerText.slice(0,%d)"%n)).replace('\n',' | ')
async def onboard(pg, big=True):
    for i in range(5):
        await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(400)
    if big: await pg.locator('[data-act=onbfs][data-id="18"]').tap(); await pg.wait_for_timeout(300)
    await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1200)
    await pg.locator('[data-act=coach][data-id=skip]').tap(); await pg.wait_for_timeout(900)
async def vswipe(pg, x, y0, y1, steps=14):
    cdp = await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y0}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y0+(y1-y0)*i/steps}]}); await pg.wait_for_timeout(16)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    await pg.wait_for_timeout(700)
