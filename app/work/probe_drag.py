import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
        await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.goRead(4); await new Promise(r=>setTimeout(r,300)); document.querySelector('.e.place').click();}")
        for i in range(30):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("!!document.querySelector('iframe.live.on')"): break
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path='work/shots_v3/live_place.png')
        g = await pg.evaluate("(()=>{const r=document.querySelector('.sheet').getBoundingClientRect();return [r.left+r.width/2, r.top+40]})()")
        await pg.mouse.move(g[0], g[1]); await pg.mouse.down(); 
        for k in range(1, 11): await pg.mouse.move(g[0], g[1] + 18 * k); await pg.wait_for_timeout(16)
        await pg.mouse.up(); await pg.wait_for_timeout(600)
        print('closed by drag:', not await pg.evaluate("!!document.querySelector('.sheet')"))
        await pg.evaluate("async()=>{document.querySelector('.e.place').click();}"); await pg.wait_for_timeout(800)
        await pg.mouse.click(195, (await pg.evaluate("document.querySelector('.phead').getBoundingClientRect().top")) + 100); await pg.wait_for_timeout(500)
        print('tap on map keeps sheet:', await pg.evaluate("!!document.querySelector('.sheet') && !document.querySelector('iframe:not(.live)')"))
        await b.close()
asyncio.run(main())
