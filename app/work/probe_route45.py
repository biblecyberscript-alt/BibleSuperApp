import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2)
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
        await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.goRead(4); await new Promise(r=>setTimeout(r,300)); BSA_UI.openRoute(document.querySelector('.v[data-vid=\"JHN.4.45\"] .gm.route').dataset.id);}")
        await pg.wait_for_timeout(300); await pg.screenshot(path='work/shots_v3/r45_early.png')
        await pg.wait_for_timeout(4000); await pg.screenshot(path='work/shots_v3/r45_late.png')
        await b.close()
asyncio.run(main())
