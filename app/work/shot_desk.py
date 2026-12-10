import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1440,'height':900})
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{BSA_UI.ui.onboarded=true; BSA_UI.runStep(2)}"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='work/shots/desk.png'); await b.close()
asyncio.run(m())
