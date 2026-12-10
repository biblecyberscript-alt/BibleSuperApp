import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome')
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.ui.onboarded=true; BSA_UI.goRead(4)"); await pg.wait_for_timeout(600)
        await pg.mouse.move(195,450)
        for i in range(6): await pg.mouse.wheel(0,250); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(200)
        print('reading, hidden:', await pg.evaluate("document.getElementById('nav').classList.contains('hide')"))
        await pg.evaluate("document.getElementById('nav').classList.remove('hide')")
        await pg.click('#nav [data-id=home]'); await pg.wait_for_timeout(500)
        await pg.click('#nav [data-id=bible]'); await pg.mouse.move(195,450)
        seq=[]
        for i in range(16):
            seq.append(await pg.evaluate("(()=>{var n=document.getElementById('nav');return (n.classList.contains('hide')?'H':'v')+Math.round(n.getBoundingClientRect().top)})()")); await pg.wait_for_timeout(50)
        print('after return', seq, 'sc', await pg.evaluate("document.getElementById('rscroll').scrollTop"))
        for i in range(3): await pg.mouse.wheel(0,250); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(150)
        print('user scroll hides:', await pg.evaluate("document.getElementById('nav').classList.contains('hide')"))
        print(errs); await b.close()
asyncio.run(main())
