import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        c = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        pg = await c.new_page()
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("BSA_UI.ui.onboarded=true;[1,2,3].forEach(c=>BSA.progress.markRead('JHN.'+c));BSA_UI.goRead(4)")
        await pg.wait_for_timeout(500)
        for i in range(12):
            await pg.evaluate("document.getElementById('rscroll').scrollBy(0,500)"); await pg.wait_for_timeout(250)
            if await pg.evaluate("document.querySelectorAll('.gpq').length"): break
        print(await pg.evaluate("[...document.querySelectorAll('.gpq > *')].map(e=>e.className+':'+JSON.stringify(e.getBoundingClientRect()))"))
        await b.close()
asyncio.run(main())
