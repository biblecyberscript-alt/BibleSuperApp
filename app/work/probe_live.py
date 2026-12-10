import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
        for name, js in [('live_place', "BSA_UI.ui.onboarded=true; BSA_UI.goRead(4); await new Promise(r=>setTimeout(r,300)); document.querySelector('.e.place[data-id=\"place:sychar\"]').click();"),
                         ('live_route', "BSA_UI.ui.onboarded=true; BSA_UI.goRead(4); await new Promise(r=>setTimeout(r,300)); document.querySelector('.gm.route').click();")]:
            await pg.evaluate('async()=>{' + js + '}')
            ok = False
            for i in range(40):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("!!document.querySelector('iframe.live.on, iframe.lv.on')"): ok = True; break
            await pg.wait_for_timeout(1500)
            print(name, 'ready' if ok else 'NOT ready', (i + 1) * 0.25, 's')
            await pg.screenshot(path=f'work/shots_v3/{name}.png')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        print('errors', errs)
        await b.close()
asyncio.run(main())
