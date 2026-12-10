import asyncio, pathlib, json
from playwright.async_api import async_playwright
OUT = pathlib.Path(__file__).resolve().parent / 'sheets'; OUT.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(800)
        await pg.evaluate("localStorage.clear(); BSA.demo.enableAll(); BSA.demo.readAll(); BSA.storage.set('bsa.game','JHN.18',[{t:'seed',seed:11}]); BSA_UI.ui.onboarded=true; var o=document.querySelector('.onb'); if(o)o.remove(); BSA_UI.ui.stack=[{id:'game',params:{}}]; BSA_UI.render();")
        await pg.wait_for_timeout(500)
        r=5
        for n in range(30):
            inp = await pg.evaluate("BSA.zone('pages',{chapterId:'JHN.18'}).filter(x=>x.formatId==='bsa.game')[0].sections[0].screen.input")
            if inp=='ledger':
                await pg.evaluate("document.querySelector('[data-act=spled]').click(); document.querySelector('[data-act=spgo]').click()"); await pg.wait_for_timeout(300); continue
            box = await pg.locator('#spcard').bounding_box(); x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
            await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 160, y + 10, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(450)
        await pg.screenshot(path=str(OUT/'a_state.png'))
        await pg.evaluate("document.querySelector('[data-act=spsheet][data-id=people]').click()"); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/'b_dossier.png'))
        await pg.evaluate("document.querySelector('[data-act=spdos]').click()"); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/'c_person.png'))
        await pg.evaluate("document.querySelector('.sp-ov').click()"); await pg.wait_for_timeout(300)
        await pg.evaluate("var e=document.querySelector('[data-act=spobj][data-id=rome]'); if(e) e.click()"); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/'d_rome.png'))
        await b.close()
asyncio.run(main())
