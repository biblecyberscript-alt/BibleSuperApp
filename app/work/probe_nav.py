import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':390,'height':844})
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(400)
        await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.goRead(4);}"); await pg.wait_for_timeout(300)
        st = lambda: pg.evaluate("document.getElementById('nav').classList.contains('hide')")
        await pg.mouse.move(195, 500)
        for i in range(10): await pg.mouse.wheel(0, 300); await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(200); print('after down:', await st())
        await pg.mouse.wheel(0, -200); await pg.wait_for_timeout(200); print('after up:', await st())
        await pg.evaluate("(()=>{const s=document.getElementById('rscroll');s.scrollTop=document.getElementById('end').offsetTop-700})()"); await pg.wait_for_timeout(100)
        await pg.mouse.wheel(0, 300); await pg.wait_for_timeout(300); print('near end down:', await st())
        await b.close()
asyncio.run(main())
