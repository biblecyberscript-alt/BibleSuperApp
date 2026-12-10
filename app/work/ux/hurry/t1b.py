from lib import *
async def top(pg): return await pg.evaluate("document.getElementById('rscroll').scrollTop")
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        for i in range(7):
            await pg.mouse.move(200,500); await pg.mouse.wheel(0,600); await pg.wait_for_timeout(500)
            if 'Дальше:' in await text(pg) and 'Шаг 1 из 2' in await text(pg):
                await pg.get_by_text('Дальше:').first.click(); await pg.wait_for_timeout(700)
        print('modal', 'Дальше:' in await text(pg))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); print('esc ->', 'Дальше:' in await text(pg))
        # touch swipe down on the card
        await pg.evaluate("1")
        cdp=await pg.context.new_cdp_session(pg)
        async def swipe(x1,y1,x2,y2):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y1}]})
            for k in range(1,9):
                await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*k/8,'y':y1+(y2-y1)*k/8}]})
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(500)
        await swipe(195,200,195,600); print('swipe down ->', 'Дальше:' in await text(pg))
        await swipe(195,300,195,40); print('swipe up ->', 'Дальше:' in await text(pg))
        await pg.go_back(); await pg.wait_for_timeout(500); print('back ->', 'Дальше:' in await text(pg), (await text(pg))[:30].replace('\n',' '))
        await b.close()
asyncio.run(main())
