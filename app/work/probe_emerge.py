import asyncio, io
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':390,'height':844})
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(400)
        await pg.evaluate("async()=>{BSA_UI.ui.onboarded=true; BSA_UI.goRead(4); await new Promise(r=>setTimeout(r,1500)); BSA_UI.openPerson('person:nicodemus');}")
        fr=[]
        for i in range(8):
            fr.append(Image.open(io.BytesIO(await pg.screenshot(clip={'x':150,'y':300,'width':240,'height':260}))))
            await pg.wait_for_timeout(120)
        sh=Image.new('RGB',(8*245,260),'white')
        for i,f in enumerate(fr): sh.paste(f,(i*245,0))
        sh.save('work/shots_v3/emerge.png'); await b.close()
asyncio.run(main())
