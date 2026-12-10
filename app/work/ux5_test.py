import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        ctx = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("localStorage.removeItem('x')")
        await pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.styleHint=false;BSA_UI.goRead(4)"); await pg.wait_for_timeout(700)
        print('hint', await pg.evaluate("!!document.querySelector('.shint')"))
        await pg.screenshot(path=str(OUT/'ux5_hint.png'))
        await pg.wait_for_timeout(3600)
        print('hint gone', await pg.evaluate("!document.querySelector('.shint')"))
        nm = "document.querySelector('.cover.rc .sbtn3 .nm').textContent+' '+document.querySelector('.cover.rc .sbtn3 .ct').textContent"
        cdp = await ctx.new_cdp_session(pg)
        async def swipe(x0,x1,y0=300,y1=300):
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
            for i in range(1,11):
                await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/10,'y':y0+(y1-y0)*i/10}]})
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(700)
        s0 = await pg.evaluate(nm); print('start', s0)
        await swipe(300,100); s1 = await pg.evaluate(nm); print('left', s1)
        await pg.screenshot(path=str(OUT/'ux5_swipe_left.png'))
        await swipe(100,300); s2 = await pg.evaluate(nm); print('right', s2, 'back==start', s2==s0)
        print('viewer opened', await pg.evaluate("!!document.querySelector('.viewer')"))
        await swipe(100,300); print('right again', await pg.evaluate(nm))
        await pg.screenshot(path=str(OUT/'ux5_swipe_right.png'))
        await swipe(300,100); await pg.wait_for_timeout(300)
        st = await pg.evaluate("document.getElementById('rscroll').scrollTop")
        await swipe(200,200,300,60); print('vertical scrollTop', st, '->', await pg.evaluate("document.getElementById('rscroll').scrollTop"), 'style', await pg.evaluate(nm))
        await pg.evaluate("document.getElementById('rscroll').scrollTop=0"); await pg.wait_for_timeout(300)
        a = await pg.evaluate(nm)
        bs = await pg.query_selector_all('.cover.rc .sbtn3 .ar')
        print('ar sizes', [await e.bounding_box() for e in bs])
        await bs[1].click(); await pg.wait_for_timeout(600); print('arrow >', a, '->', await pg.evaluate(nm))
        await bs[0].click(); await pg.wait_for_timeout(600); print('arrow <', await pg.evaluate(nm))
        await pg.click('.cover.rc .sbtn3 .mid'); await pg.wait_for_timeout(600); print('center', await pg.evaluate(nm))
        await pg.screenshot(path=str(OUT/'ux5_pill.png'))
        # mouse drag
        c = await ctx.new_page()
        await b.close() if False else None
        print('errors', errs)
        await b.close()
asyncio.run(main())
