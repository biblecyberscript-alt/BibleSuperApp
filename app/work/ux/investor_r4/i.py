import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s); pg=s.pg
    await s.tap('Игры'); await s.tap('Заместитель Пилата'); print('--G',await s.vis()); await s.shot('g2')
    await pg.go_back(); await pg.wait_for_timeout(500)
    await s.tap('Квиз для группы'); print('--Q',await s.vis())
    await pg.go_back(); await pg.wait_for_timeout(500)
    await pg.mouse.click(310,800); await pg.wait_for_timeout(800); print('--PROF',await s.vis()); await s.shot('prof')
    await s.end()
asyncio.run(main())
