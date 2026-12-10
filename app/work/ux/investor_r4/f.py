import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s); pg=s.pg
    await pg.mouse.click(250,800); await pg.wait_for_timeout(800)
    for fid in ['bsa.dossier','bsa.map']:
        await pg.locator('[data-act=fswitch][data-id="%s"]'%fid).tap(); await pg.wait_for_timeout(600)
        print('--toggled',fid,await s.vis()); 
    await s.shot('off2')
    await pg.mouse.click(150,800); await pg.wait_for_timeout(800)  # Bible tab
    print('--BIBLE',await s.vis()); await s.shot('bible_off')
    await s.end()
asyncio.run(main())
