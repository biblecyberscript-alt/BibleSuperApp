import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s)
    await s.pg.mouse.click(250,800); await s.pg.wait_for_timeout(900)
    await s.tap('Каталог')
    await s.tap('Глубже в текст'); print('--PACK2',await s.vis()); await s.shot('pack2')
    try:
        await s.tap('Добавить сборку'); print('--ADD',await s.vis()); await s.shot('pack2b')
    except Exception as e: print('noadd',e)
    await s.pg.mouse.click(250,800); await s.pg.wait_for_timeout(600)
    print('--after',await s.vis())
    await s.end()
asyncio.run(main())
