from lib import *
async def onboard(pg, big=True):
    for i in range(5):
        await pg.locator('[data-act=onb][data-id=next]').first.tap(); await pg.wait_for_timeout(400)
    if big: await pg.locator('[data-act=onbfs][data-id="18"]').tap(); await pg.wait_for_timeout(300)
    await pg.locator('[data-act=onb][data-id=done]').tap(); await pg.wait_for_timeout(1200)
    await pg.locator('[data-act=coach][data-id=skip]').tap(); await pg.wait_for_timeout(900)
async def vs(pg): 
    return await pg.evaluate("(()=>{const e=[...document.querySelectorAll('#rscroll .v')][1];return e?getComputedStyle(e).fontSize:null})()")
async def tapvis(pg, sel, idx=0, wait=900):
    """tap by real touch coords on the idx-th element visible in the viewport"""
    r = await pg.evaluate("""([sel,idx])=>{const a=[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth});const e=a[idx];if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,Math.min(Math.max(r.top+r.height/2,1),innerHeight-1)]}""",[sel,idx])
    if not r: print('NOT VISIBLE',sel,idx); return False
    await pg.touchscreen.tap(r[0],r[1]); await pg.wait_for_timeout(wait); return True
