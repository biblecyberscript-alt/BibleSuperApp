import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await s.start()
    for i in range(7):
        v=await s.vis(); print('--ONB',i,v[:300]); await s.shot('onb%d'%i)
        if 'Дальше' in v: await s.tap('Дальше')
        else: break
    v=await s.vis(); print('--NOW',v[:500]); await s.shot('after')
    await s.end()
asyncio.run(main())
