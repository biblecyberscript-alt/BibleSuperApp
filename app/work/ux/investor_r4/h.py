import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s); pg=s.pg
    await pg.mouse.click(197,800); await pg.wait_for_timeout(900)
    await s.tap('Места'); await s.tap('Иерусалим'); await pg.wait_for_timeout(600)
    await s.tap('На карте'); await pg.wait_for_timeout(3000); print('--MAP',await s.vis()); await s.shot('map')
    await pg.go_back(); await pg.wait_for_timeout(700); print('--BACK',await s.vis()[:0] if False else (await s.vis())[:200])
    # fact lock
    await s.tap('Власть и политика'); await pg.wait_for_timeout(700); print('--FACT',await s.vis()); await s.shot('fact')
    await s.end()
asyncio.run(main())
