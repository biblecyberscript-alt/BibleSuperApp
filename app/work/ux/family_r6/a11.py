import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        for pid,q in [('david','Давид'),('abraham','Авраам'),('jacob-patriarch','Иаков')]:
            await open_fam(pg,pid,q)
            for k in range(3):
                m=pg.locator('.fmore')
                if await m.count(): await m.first.tap(); await pg.wait_for_timeout(500)
            d=await famdump(pg); print('==',pid,d['inW'],d['more'])
            for n in d['nodes']: print('   ',n['id'].replace('person:',''),'|',n['name'].replace('\n',' '),'|',n['kin'],'|',n['x'],n['y'])
            print('REST',' / '.join(await rest(pg)))
            await shot(pg,'u_'+pid)
        await b.close(); print(errs)
asyncio.run(main())
