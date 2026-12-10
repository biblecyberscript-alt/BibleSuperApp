import asyncio, pathlib
from playwright.async_api import async_playwright
OUT=pathlib.Path(__file__).resolve().parent
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome")
        c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        pg=await c.new_page()
        logs=[]
        pg.on('console',lambda m: logs.append((m.type,m.text)) if m.type in('error','warning') else None)
        pg.on('pageerror',lambda e: logs.append(('pageerror',str(e))))
        pg.on('requestfailed',lambda r: logs.append(('reqfail',r.url)))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=str(OUT/'01.png'))
        print(await pg.inner_text('body'))
        print('LOGS',logs)
        await b.close()
asyncio.run(main())
