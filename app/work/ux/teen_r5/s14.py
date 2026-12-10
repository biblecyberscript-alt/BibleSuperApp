import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.tap('[data-act=continue]'); await pg.wait_for_timeout(900)
        for i in range(8):
            await swipe(pg,200,650,200,150,steps=6)
        await pg.wait_for_timeout(2500)
        print('end text:',(await pg.evaluate("document.getElementById('rscroll').innerText.slice(-330)")).replace('\n',' / '))
        # tap next chapter door
        await pg.tap('[data-act=door]'); await pg.wait_for_timeout(1000)
        await snap(pg,'62_ch2')
        print('ch2 top:',(await pg.evaluate("document.body.innerText.slice(0,200)")).replace('\n',' / '))
        print(await pg.evaluate("JSON.stringify({ch:BSA_UI.ui.ch,bm:BSA_UI.ui.bm,tab:BSA_UI.ui.tab})"))
        await c.storage_state(path=str(OUT/'state_ch2.json'))
        # Profile
        await pg.tap('[data-act=tab][data-id=profile]'); await pg.wait_for_timeout(800); await snap(pg,'63_profile')
        print('profile:',(await pg.evaluate("document.body.innerText.slice(0,500)")).replace('\n',' / '))
        await b.close()
asyncio.run(main())
