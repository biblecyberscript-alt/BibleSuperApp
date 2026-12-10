import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':390,'height':844})
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(400)
        for i in range(2):
            await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.openPerson('person:nicodemus');}")
            await pg.wait_for_timeout(60)
            print('open', i+1, await pg.evaluate("[document.querySelector('.sheet .bust').className, getComputedStyle(document.querySelector('.sheet .bust')).opacity]"))
            await pg.wait_for_timeout(1200); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        await b.close()
asyncio.run(main())
