import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await open_fam(pg,'jesus-christ','Иисус')
        for pid in ['joseph-husband-mary','james-brother-jesus','jacob-father-joseph']:
            await pg.locator('[data-p="person:%s"]'%pid).first.tap(); await pg.wait_for_timeout(800)
            print('=====',pid); print((await txt(pg))[:900].replace('\n',' | '))
            await pg.locator('[data-act=back]').first.tap(); await pg.wait_for_timeout(600)
        # long press on node?
        await pg.locator('[data-p="person:joseph-husband-mary"]').first.hover()
        print(await pg.evaluate("[...document.querySelectorAll('.fnode')].map(n=>n.title||n.getAttribute('aria-label')||'').join('|')"))
        await b.close(); print(errs)
asyncio.run(main())
