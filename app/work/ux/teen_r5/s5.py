import asyncio,sys; sys.path.insert(0,'.')
from lib import *
from sw import swipe
async def state(pg):
    return await pg.evaluate("JSON.stringify({tab:BSA_UI.ui.tab,stack:BSA_UI.ui.stack.map(s=>s.id),style:(BSA.settings&&BSA.settings.get?BSA.settings.get('illustrations.style'):null)})")
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(600)
        await pg.click('[data-act=coach][data-id=skip]'); await pg.wait_for_timeout(600)
        print('start',await state(pg))
        await pg.touchscreen.tap(66,127); await pg.wait_for_timeout(600); await snap(pg,'20_tap_chip'); print('chip',await state(pg))
        await pg.touchscreen.tap(340,127); await pg.wait_for_timeout(600); await snap(pg,'21_tap_icon'); print('icon',await state(pg))
        await pg.touchscreen.tap(200,250); await pg.wait_for_timeout(900); await snap(pg,'22_tap_hero'); print('hero',await state(pg))
        await show(pg)
        await b.close()
asyncio.run(main())
