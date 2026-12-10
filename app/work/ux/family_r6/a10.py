import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        for q in ['Зеведеевы','Зеведей','Сыновья','Иаков Зеведеев','Исаак','Захария','Елисавета']:
            await pg.reload(); await pg.wait_for_timeout(800)
            await pg.locator('[data-act=search]').first.tap(); await pg.wait_for_timeout(400)
            await pg.keyboard.type(q); await pg.wait_for_timeout(800)
            print(q,'->',await btns(pg,'[data-act=ent],[data-act=goverse]'))
            await shot(pg,'s_'+q)
        # group page
        await pg.reload(); await pg.wait_for_timeout(800)
        await pg.locator('[data-act=search]').first.tap(); await pg.keyboard.type('Зеведеевы'); await pg.wait_for_timeout(800)
        e=pg.locator('[data-act=ent]')
        if await e.count():
            await e.first.tap(); await pg.wait_for_timeout(900); await shot(pg,'s_group'); print(await btns(pg)); print((await txt(pg))[:700])
        await b.close(); print(errs)
asyncio.run(main())
