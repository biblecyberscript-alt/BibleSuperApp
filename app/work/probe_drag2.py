import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 390, 'height': 844})
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
        for what in ["BSA_UI.openPerson('person:peter')", "document.querySelector('.e.place').click()"]:
            await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.goRead(4); await new Promise(r=>setTimeout(r,300)); " + what + "}")
            await pg.wait_for_timeout(700)
            g = await pg.evaluate("(()=>{const r=document.querySelector('.sheet').getBoundingClientRect();return [r.left+r.width/2, r.top+40]})()")
            print('el at point:', await pg.evaluate(f"document.elementFromPoint({g[0]},{g[1]}).className"))
            await pg.mouse.move(g[0], g[1]); await pg.mouse.down(); await pg.wait_for_timeout(50)
            print('drag class:', await pg.evaluate("document.querySelector('.sheet').className"))
            for k in range(1, 11): await pg.mouse.move(g[0], g[1] + 18 * k); await pg.wait_for_timeout(16)
            print('transform:', await pg.evaluate("document.querySelector('.sheet').style.transform"))
            await pg.evaluate("window.__sh=document.querySelector('.sheet')")
            await pg.mouse.up(); await pg.wait_for_timeout(60)
            print('after up:', await pg.evaluate("document.querySelector('.sheet') && document.querySelector('.sheet').className"), await pg.evaluate("document.querySelector('.sheet')===window.__sh"))
            await pg.wait_for_timeout(600)
            print('after 600:', await pg.evaluate("document.querySelector('.sheet') && [document.querySelector('.sheet').className, document.querySelector('.sheet')===window.__sh, document.querySelector('.sheet').getAttribute('aria-label')]"))
            print('closed:', not await pg.evaluate("!!document.querySelector('.sheet')"))
        await b.close()
asyncio.run(main())
