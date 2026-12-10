import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
S="JSON.stringify({sc:document.getElementById('rscroll').scrollTop,nav:document.getElementById('nav').className,st:(document.querySelector('.top3,.sticky')||{}).className,clean:document.getElementById('scr').classList.contains('clean'),e:document.querySelectorAll('#scr .e').length,mk:document.querySelector('.mk').getAttribute('aria-pressed'),chip:!!document.querySelector('.gchip')})"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome')
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.ui.onboarded=true; BSA_UI.goRead(4)"); await pg.wait_for_timeout(600)
        await pg.mouse.wheel(0,900); await pg.wait_for_timeout(900)
        print('before', await pg.evaluate(S))
        await pg.screenshot(path=str(OUT/'ux_marks_before.png'))
        await pg.click('.mk'); await pg.wait_for_timeout(60); print('off', await pg.evaluate(S))
        await pg.screenshot(path=str(OUT/'ux_marks_off.png'))
        await pg.click('.mk'); await pg.wait_for_timeout(60); print('on', await pg.evaluate(S))
        print(errs); await b.close()
asyncio.run(main())
