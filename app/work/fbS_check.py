import asyncio, pathlib
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def q(pg, text):
    await pg.fill('#sq', text); await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for (w, h) in [(390, 844), (360, 640)]:
            for th in ['dark', 'light']:
                ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
                pg = await ctx.new_page(); errs = []
                pg.on('console', lambda m: m.type == 'error' and errs.append(m.text)); pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
                await pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.theme='%s';BSA_UI.goRead(4)" % th); await pg.wait_for_timeout(400)
                t = f'fbS_{w}_{th}_'
                await pg.screenshot(path=str(OUT / (t + 'reader.png')))
                await pg.click('.top3 [data-act=search]'); await pg.wait_for_timeout(300)
                await pg.screenshot(path=str(OUT / (t + 'empty.png')))
                for qq, nm in [('лазар', 'laz'), ('воскрес', 'vosk'), ('Самария', 'sam'), ('бог есть дух', 'dukh')]:
                    await q(pg, qq); await pg.screenshot(path=str(OUT / (t + nm + '.png')))
                    print(w, th, qq, '|', (await pg.inner_text('.scroll'))[:260].replace('\n', ' / '))
                await q(pg, 'лазар'); await pg.click('[data-act=goverse]'); await pg.wait_for_timeout(500)
                print('after goverse ch=', await pg.evaluate('BSA_UI.ui.ch'), await pg.evaluate("document.querySelector('.chh,.top3')?1:0"))
                await pg.evaluate("BSA_UI.ui.stack=[{id:'biblib',params:{}}];BSA_UI.render()"); await pg.wait_for_timeout(300)
                await pg.screenshot(path=str(OUT / (t + 'lib.png')))
                await pg.click('.bl-g .ct:nth-child(11) button.ci'); await pg.wait_for_timeout(400)
                await pg.screenshot(path=str(OUT / (t + 'prev.png')))
                print(w, th, 'errs', errs)
                await ctx.close()
        await b.close()
asyncio.run(main())
