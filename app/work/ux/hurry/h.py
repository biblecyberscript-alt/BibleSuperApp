import sys, asyncio
from playwright.async_api import async_playwright
URL='http://localhost:8769/'
async def mk(p):
    b=await p.chromium.launch(channel="chrome")
    c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    pg=await c.new_page(); await pg.goto(URL); await pg.wait_for_timeout(1200)
    return b,c,pg
async def txt(pg):
    return await pg.evaluate("document.body.innerText")
async def main():
    async with async_playwright() as p:
        b,c,pg=await mk(p)
        print(await txt(pg))
        print(await pg.evaluate("Object.keys(localStorage)"))
        print(await pg.evaluate("[...document.querySelectorAll('[data-act]')].map(e=>e.dataset.act+':'+(e.dataset.id||'')+':'+e.innerText.slice(0,20).replace(/\n/g,' ')).join(' | ')"))
        await pg.screenshot(path='work/ux/hurry/s0.png')
        await b.close()
asyncio.run(main())
