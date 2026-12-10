import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
        for tag, rm in (('', 'no-preference'), ('_rm', 'reduce')):
            ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, reduced_motion=rm)
            pg = await ctx.new_page(); errs=[]
            pg.on('console', lambda m: m.type=='error' and errs.append(m.text)); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
            await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true;BSA_UI.goRead(4);await new Promise(r=>setTimeout(r,1200));}")
            await pg.screenshot(path=str(OUT/f'fbC_anim0{tag}.png'))
            await pg.evaluate("document.querySelector('.sbtn3').click()")
            await pg.wait_for_timeout(150)
            await pg.screenshot(path=str(OUT/f'fbC_anim150{tag}.png'))
            print(tag, 'tiles', await pg.evaluate("document.querySelectorAll('.tiles i').length"), 'btnw', await pg.evaluate("document.querySelector('.sbtn3').offsetWidth"))
            await pg.wait_for_timeout(600)
            await pg.screenshot(path=str(OUT/f'fbC_anim_end{tag}.png'))
            print(tag, 'after', await pg.evaluate("document.querySelectorAll('.tiles').length"), await pg.evaluate("document.querySelector('.sbtn3 .nm').textContent"), errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
