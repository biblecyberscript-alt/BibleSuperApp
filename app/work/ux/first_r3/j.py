from lib2 import *
async def main():
    async with async_playwright() as p:
        b,pg=await start(p); await onboard(pg)
        await pg.locator('[data-act=chtab][data-id=places]').tap(); await pg.wait_for_timeout(700)
        print('PLACES:',(await txt(pg,900))[200:900])
        ents=pg.locator('[data-act=ent]'); print('ents',await ents.count())
        await ents.first.tap(); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='j1.png'); print('PLACE:',await txt(pg,1500)[-0:] if False else (await txt(pg,2500))[-900:]); await acts(pg)
        await b.close()
asyncio.run(main())
