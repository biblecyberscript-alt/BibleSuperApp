import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome'); c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
        pg=await c.new_page(); await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(600)
        await pg.evaluate("BSA_UI.ui.onboarded=true;BSA_UI.ui.stack=[{id:'pfamily',params:{id:'person:moses'}}];BSA_UI.render()"); await pg.wait_for_timeout(500)
        f=pg.locator('text=Семья').first
        print(await pg.evaluate("[...document.querySelectorAll('.ftree svg path')].map(p=>p.getAttribute('d'))"))
        await pg.screenshot(path='work/t7_moses_fix.png')
        await b.close()
asyncio.run(main())
