import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s); pg=s.pg
    # gray tile on home
    await s.tap('Хронология'); print('--CHRONO',await s.vis()); await s.shot('chrono')
    await pg.wait_for_timeout(300)
    # open reader
    await s.tap('Начать с Ин 1'); await pg.wait_for_timeout(1000)
    print('--READ',await s.vis()); await s.shot('read0')
    await s.end()
asyncio.run(main())
