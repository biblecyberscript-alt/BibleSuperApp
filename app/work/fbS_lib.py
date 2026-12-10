import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for (w,h,th) in [(360,640,'dark'),(390,844,'light')]:
            ctx = await b.new_context(viewport={'width':w,'height':h}); pg = await ctx.new_page()
            await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
            await pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.theme='%s';BSA_UI.goRead(4);BSA_UI.ui.stack=[{id:'biblib',params:{}}];BSA_UI.render()"%th); await pg.wait_for_timeout(400)
            await pg.evaluate("document.querySelector('.bl-g').scrollIntoView({block:'start'})"); await pg.wait_for_timeout(200)
            await pg.evaluate("document.querySelectorAll('.scroll').forEach(s=>{s.scrollTop+=60})")
            await pg.screenshot(path=str(OUT/f'fbS_lib_{w}_{th}.png'))
            await pg.click('.bl-g .ct:nth-child(11) button:first-child'); await pg.wait_for_timeout(500)
            print(await pg.evaluate('BSA_UI.ui.ch')); await pg.screenshot(path=str(OUT/f'fbS_libgo_{w}_{th}.png'))
            await ctx.close()
        await b.close()
asyncio.run(main())
