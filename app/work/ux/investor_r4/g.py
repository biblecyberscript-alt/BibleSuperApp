import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s); pg=s.pg
    await pg.mouse.click(250,800); await pg.wait_for_timeout(500)
    await pg.locator('[data-act=fswitch][data-id="bsa.dossier"]').tap(); await pg.wait_for_timeout(500)
    await pg.mouse.click(40,800); await pg.wait_for_timeout(800)
    print('--HOME after off',await s.vis()); await s.shot('home_off')
    await pg.locator('[data-act=fswitch]') if False else None
    # back on
    await pg.mouse.click(250,800); await pg.wait_for_timeout(500)
    await pg.locator('[data-act=fswitch][data-id="bsa.dossier"]').tap(); await pg.wait_for_timeout(500)
    await pg.mouse.click(150,800); await pg.wait_for_timeout(800)
    await scrollmain(s,0)
    # tap tab Места
    await s.tap('Места'); await pg.wait_for_timeout(500); print('--PLACES',await s.vis()); await s.shot('places')
    await s.end()
asyncio.run(main())
