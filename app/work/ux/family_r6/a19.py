import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        for q in ['родословие','семья Иисуса','братья Иисуса','мать Иисуса','Мария','Лазарь','родственница']:
            await pg.reload(); await pg.wait_for_timeout(800)
            await pg.locator('[data-act=search]').first.tap(); await pg.wait_for_timeout(400)
            await pg.keyboard.type(q); await pg.wait_for_timeout(800)
            print(q,'->',await btns(pg,'[data-act=ent],[data-act=goverse],[data-act=sqex]'))
        # Родословие tile on home
        await pg.reload(); await pg.wait_for_timeout(800)
        t=pg.locator('[data-act=toast]',has_text='Родословие'); await t.first.scroll_into_view_if_needed(); await t.first.tap(); await pg.wait_for_timeout(500)
        await shot(pg,'y_rod'); print((await txt(pg))[-200:].replace('\n',' | '))
        await b.close(); print(errs)
asyncio.run(main())
