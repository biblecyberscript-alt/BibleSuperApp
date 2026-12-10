import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        pg = await (await b.new_context(viewport={'width':390,'height':844})).new_page()
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.styleHint=true;BSA_UI.goRead(4)"); await pg.wait_for_timeout(700)
        nm="document.querySelector('.cover.rc .sbtn3 .ct').textContent"
        print(await pg.evaluate(nm))
        await pg.mouse.move(300,300); await pg.mouse.down(); await pg.mouse.move(200,302,steps=8); await pg.mouse.move(100,302,steps=8); await pg.mouse.up(); await pg.wait_for_timeout(700)
        print(await pg.evaluate(nm), 'viewer', await pg.evaluate("!!document.querySelector('.viewer')"))
        await b.close()
asyncio.run(main())
