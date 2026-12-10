from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    await shot(pg,'restart0')
    print('url state', await pg.evaluate("localStorage['bsa.ui.v2']"))
    print((await pg.inner_text('body'))[:300].replace('\n',' | '))
    print([ (e['act'],e['id'],e['name'],e['y'],e['h']) for e in await vis(pg) if e['inview']][:12])
    await pg.mouse.move(200,500)
    last=-1
    for i in range(40):
        await pg.mouse.wheel(0,600); await pg.wait_for_timeout(250)
        st=await pg.evaluate("document.getElementById('rscroll').scrollTop")
        if st==last: break
        last=st
        if i in (5,10,15): await shot(pg,f'end_{i}')
    await pg.wait_for_timeout(800)
    print('end scroll',last, await pg.evaluate("document.getElementById('rscroll').scrollHeight"))
    await shot(pg,'end_final')
    print([ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h'],e['off']) for e in await vis(pg) if e['inview']])
    print('UNNAMED',await unnamed(pg))
    print('LS',await pg.evaluate("localStorage['bsa.ui.v2']"), await pg.evaluate("JSON.parse(localStorage['bsa.proto.v1']).readChapters"))
    await b.close()
asyncio.run(main())
