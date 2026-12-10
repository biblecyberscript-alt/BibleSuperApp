import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await pg.locator('[data-act=continue]').first.tap(); await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=chtab][data-id=people]').tap(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=ent][data-id="person:john-baptist"]').tap(); await pg.wait_for_timeout(900)
        await shot(pg,'d1_jb'); print(await btns(pg)); print((await txt(pg))[:1500])
        # scroll the sheet
        for i in range(1,6):
            await pg.evaluate("(()=>{const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50&&getComputedStyle(e).overflowY.match(/auto|scroll/));window.__sc=els[els.length-1];window.__sc.scrollTop+=650;return els.length})()")
            await pg.wait_for_timeout(300); await shot(pg,'d1_jb_s%d'%i)
        await b.close(); print(errs)
asyncio.run(main())
