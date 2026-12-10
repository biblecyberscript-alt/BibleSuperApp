from h import *
async def start(p, fs=None, light=False):
    b,c=await ctx(p); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    for i in range(5):
        await pg.locator('[data-act=onb][data-id=next]').first.click(); await pg.wait_for_timeout(250)
    await pg.locator('[data-act=onbfs][data-id="18"]').click(); await pg.locator('[data-act=onb][data-id=done]').click(); await pg.wait_for_timeout(1000)
    await pg.locator('[data-act=coach][data-id=skip]').click(); await pg.wait_for_timeout(800)
    return b,c,pg
async def bigset(pg):
    await pg.locator('[data-act=layers]').click(); await pg.wait_for_timeout(500)
    await pg.locator('[data-act=aa]').click(); await pg.wait_for_timeout(500)
    await pg.locator('[data-act=fs][data-id="26"]').click(); await pg.wait_for_timeout(300)
    await pg.locator('[data-act=theme][data-id=light]').click(); await pg.wait_for_timeout(500)
    await shot(pg,'aa_set')
    await pg.locator('[data-act=sclose]:visible').last.click(); await pg.wait_for_timeout(600)
