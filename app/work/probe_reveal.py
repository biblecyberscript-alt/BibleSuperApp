import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2)
        async def slow(route):
            await asyncio.sleep(1.5); await route.continue_()
        await pg.route('**/assets/chars/**', slow)
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(400)
        await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='home'; BSA_UI.render(); await new Promise(r=>setTimeout(r,200)); BSA_UI.openPerson('person:nicodemus');}")
        await pg.wait_for_timeout(500); await pg.screenshot(path='work/shots_v3/rv_wait.png')
        await pg.wait_for_timeout(1800); await pg.screenshot(path='work/shots_v3/rv_done.png')
        await b.close()
asyncio.run(main())
