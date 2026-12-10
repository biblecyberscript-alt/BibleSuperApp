import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.ui.onboarded=true; BSA_UI.ui.tab='home'; BSA_UI.render()"); await pg.wait_for_timeout(300)
        st = lambda: pg.evaluate("[BSA_UI.ui.tab, BSA_UI.ui.stack.map(s=>s.id).join(','), !!document.querySelector('#layer .sheet'), history.length]")
        await pg.evaluate("BSA_UI.goRead(1)"); await pg.wait_for_timeout(300); print('read from home', await st())
        await pg.evaluate("BSA_UI.openTarget('page:dossier',{entityId:'person:john-baptist'})"); await pg.wait_for_timeout(300); print('person page', await st())
        await pg.screenshot(path=str(OUT/'ux8_person.png'))
        await pg.go_back(); await pg.wait_for_timeout(400); print('back1', await st())
        await pg.screenshot(path=str(OUT/'ux8_back_reader.png'))
        await pg.evaluate("document.querySelector('[data-act=layers]')&&document.querySelector('[data-act=layers]').click()"); await pg.wait_for_timeout(500); print('sheet', await st())
        await pg.screenshot(path=str(OUT/'ux8_sheet.png'))
        await pg.go_back(); await pg.wait_for_timeout(600); print('back2 (sheet closed)', await st())
        await pg.evaluate("document.querySelector('[data-act=layers]').click()"); await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('[data-act=sclose]').click()"); await pg.wait_for_timeout(800); print('ui-close sheet', await st())
        await pg.go_back(); await pg.wait_for_timeout(500); print('back3 (tabBack)', await st())
        print(errs); await b.close()
asyncio.run(main())
