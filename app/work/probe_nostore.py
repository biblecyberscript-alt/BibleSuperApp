import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':390,'height':844})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}})")
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        print(await pg.evaluate("JSON.stringify({onb: !!document.querySelector('.onb'), fmts: ['bsa.map','bsa.dossier','bsa.research','bsa.illustrations'].map(i=>BSA.status(i).enabled)})"))
        await pg.click('[data-act=onb][data-id=skip]'); await pg.wait_for_timeout(300)
        await pg.evaluate("BSA_UI.goRead(4)"); await pg.wait_for_timeout(300)
        await pg.evaluate("BSA_UI.openAsk('samaritan-water','JHN.4.9')"); await pg.wait_for_timeout(300)
        await pg.click('[data-act=askgo]'); await pg.wait_for_timeout(300); await pg.click('[data-act=askdone]'); await pg.wait_for_timeout(600)
        print('ach', await pg.evaluate("!!document.querySelector('.ach')"), 'errors', errs)
        await b.close()
asyncio.run(main())
