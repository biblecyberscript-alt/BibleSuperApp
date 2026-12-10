import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        c = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        pg = await c.new_page(); errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("BSA_UI.ui.onboarded=true;[1,2,3].forEach(c=>BSA.progress.markRead('JHN.'+c));BSA_UI.goRead(4)")
        await pg.wait_for_timeout(500)
        for i in range(12):
            await pg.evaluate("document.getElementById('rscroll').scrollBy(0,500)"); await pg.wait_for_timeout(250)
            n = await pg.evaluate("document.querySelectorAll('.gpq').length")
            if n: print('plaque after', i+1); break
        await pg.screenshot(path="work/ux/hurry/pq1.png")
        print(await pg.evaluate("(document.querySelector('.gpq')||{}).innerText"), await pg.evaluate("document.querySelectorAll('.gmo').length"))
        await pg.evaluate("document.getElementById('rscroll').scrollBy(0,300)"); await pg.wait_for_timeout(300)
        print('still after scroll', await pg.evaluate("document.querySelectorAll('.gpq').length"))
        await pg.click('.gpq .gx'); print('closed', await pg.evaluate("document.querySelectorAll('.gpq').length"))
        # jump to verse
        await pg.evaluate("BSA_UI.goRead(4,'JHN.4.24')"); await pg.wait_for_timeout(1000)
        print('after jump', await pg.evaluate("document.querySelectorAll('.gpq,.gmo').length"))
        # plan
        await pg.evaluate("BSA_UI.ui.stack=[{id:'research',params:{}}];BSA_UI.render()"); await pg.wait_for_timeout(600)
        print(await pg.evaluate("document.querySelector('.gcnt')&&document.querySelector('.gcnt').innerText"), await pg.evaluate("document.querySelectorAll('.gscene').length"))
        await pg.screenshot(path='work/ux/hurry/pq2.png')
        print(errs)
        await b.close()
asyncio.run(main())
