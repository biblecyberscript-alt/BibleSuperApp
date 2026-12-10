import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
Q="JSON.stringify([...document.querySelectorAll('.gbub,.gchip,.gpq,.toast,.gcl')].map(e=>e.className+'|'+Math.round(e.getBoundingClientRect().top)+'|'+getComputedStyle(e).opacity+'|'+getComputedStyle(e).display))"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('console', lambda m: m.type=='error' and errs.append(m.text)); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.ui.onboarded=true; BSA_UI.goRead(1)")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT/'ux8_first.png')); print('t0', await pg.evaluate(Q))
        await pg.wait_for_timeout(4000); print('t4', await pg.evaluate(Q))
        await pg.evaluate("document.getElementById('rscroll').scrollTop=330")
        await pg.wait_for_timeout(900); await pg.screenshot(path=str(OUT/'ux8_scrolled.png')); print('scr', await pg.evaluate(Q))
        # nav hide/return
        await pg.evaluate("document.getElementById('rscroll').scrollTop=900"); await pg.wait_for_timeout(200)
        print('nav hidden', await pg.evaluate("document.getElementById('nav').classList.contains('hide')"))
        await pg.wait_for_timeout(1000); print('nav back', not await pg.evaluate("document.getElementById('nav').classList.contains('hide')"))
        # cloud
        await pg.evaluate("document.getElementById('rscroll').scrollTop=500"); await pg.wait_for_timeout(500)
        ok = await pg.evaluate("(()=>{var g=document.querySelector('.gm.g[data-g=q]'); if(g){g.click();return 1}return 0})()")
        await pg.wait_for_timeout(700); print('cloud', ok, await pg.evaluate("!!document.querySelector('.gcl .gcx')"))
        await pg.screenshot(path=str(OUT/'ux8_cloud.png'))
        await pg.evaluate("document.querySelector('.gcl .gcx').click()"); await pg.wait_for_timeout(300)
        print('closed', await pg.evaluate("!document.querySelector('.gcl')"))
        # history: sheet + back
        await pg.evaluate("document.querySelector('.e.person, .e')&&0")
        h0 = await pg.evaluate("history.length")
        await pg.evaluate("BSA_UI.openPerson&&BSA_UI.openPerson('person:john-baptist')")
        await pg.wait_for_timeout(300)
        print('stack', await pg.evaluate("BSA_UI.ui.stack.length"), 'hist', await pg.evaluate("history.length-%d"%h0))
        await pg.go_back(); await pg.wait_for_timeout(400)
        print('after back stack', await pg.evaluate("BSA_UI.ui.stack.length"), 'tab', await pg.evaluate("BSA_UI.ui.tab"))
        await pg.screenshot(path=str(OUT/'ux8_back_page.png'))
        print(errs)
        await b.close()
asyncio.run(main())
