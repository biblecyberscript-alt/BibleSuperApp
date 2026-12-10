from sess import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        cdp=await pg.context.new_cdp_session(pg)
        await upto_t3(pg)
        log('at v24 top',await top(pg))
        y=await pg.evaluate(VT,'JHN.4.24')
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':120,'y':y+15}]}); await pg.wait_for_timeout(1000)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(700)
        await pg.get_by_text('Поделиться',exact=True).click(); await pg.wait_for_timeout(1200)
        log('T3 after Поделиться ->',(await text(pg))[-400:].replace(chr(10),' | '))
        await pg.screenshot(path='f_t3c.png')
        log('  acts',(await pg.evaluate(VIS))[-500:])
        await b.close()
asyncio.run(main())
