from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-act=fmtlib][data-id="bsa.game"]').first.click(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=fmtopen]').first.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='t5_e.png')
        print(await pg.evaluate("[...document.querySelectorAll('[data-act=demo]')].map(e=>JSON.stringify(e.getBoundingClientRect())+getComputedStyle(e).display+getComputedStyle(e).visibility+e.offsetParent)"))
        await b.close()
asyncio.run(main())
