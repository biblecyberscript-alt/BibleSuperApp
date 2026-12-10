from h2 import *
async def main():
  async with async_playwright() as p:
    b,c,pg=await start(p)
    await bigset(pg)
    await shot(pg,'r26_0')
    print('LS',await pg.evaluate("localStorage['bsa.ui.v2']"))
    print([ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in await vis(pg) if e['inview']])
    print('UNNAMED',await unnamed(pg))
    s=await pg.evaluate("(()=>{const sc=document.getElementById('rscroll');return [sc.scrollTop,sc.scrollHeight,sc.clientHeight]})()")
    print(s)
    await pg.mouse.move(200,500)
    for i,dy in enumerate([450,450]):
        await pg.mouse.wheel(0,dy); await pg.wait_for_timeout(700); await shot(pg,f'r26_s{i}')
    await c.storage_state(path=str(D/'state_big.json'))
    await b.close()
asyncio.run(main())
