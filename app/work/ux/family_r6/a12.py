import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def hdr(pg): return (await txt(pg))[:70].replace('\n',' | ')
async def hop(pg, pid, tag):
    await pg.locator('[data-p="person:%s"]'%pid).first.tap(); await pg.wait_for_timeout(800)
    h1=await hdr(pg); await shot(pg,'v_%s_page'%tag)
    f=pg.locator('[data-act=page][data-id=pfamily]')
    await f.first.tap(); await pg.wait_for_timeout(800)
    d=await famdump(pg); await shot(pg,'v_%s_tree'%tag)
    print(tag,'| page:',h1,'| tree hdr:',await hdr(pg))
    print('    ',[ (n['name'].replace('\n',' '),n['kin']) for n in d['nodes']], d['more'], 'REST',await rest(pg))
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await open_fam(pg,'jesus-christ','Иисус')
        await hop(pg,'joseph-husband-mary','joseph')
        await hop(pg,'jacob-father-joseph','jacobf')
        # now back chain
        n=0
        for i in range(8):
            t=await hdr(pg); print('back',i,t)
            bk=pg.locator('[data-act=back]')
            if not await bk.count(): break
            await bk.first.tap(); await pg.wait_for_timeout(600); n+=1
        print('backs',n); await shot(pg,'v_end'); print(await hdr(pg))
        await b.close(); print(errs)
if __name__=="__main__": asyncio.run(main())
