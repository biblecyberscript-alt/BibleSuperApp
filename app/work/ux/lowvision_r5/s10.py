from h import *
def L(l): return [ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in l]
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    await pg.locator('[data-act=search]').first.click(); await pg.wait_for_timeout(700)
    await shot(pg,'t4_s0')
    print(L([e for e in await vis(pg) if e['inview']]))
    inp=pg.locator('input:visible').first
    print('input', await inp.get_attribute('aria-label'), await inp.get_attribute('placeholder'), await inp.bounding_box(), await inp.evaluate("e=>getComputedStyle(e).fontSize"))
    await inp.fill('Никодим'); await pg.wait_for_timeout(700)
    await shot(pg,'t4_s1')
    print((await pg.inner_text('body'))[:700].replace('\n',' | '))
    print(L([e for e in await vis(pg) if e['inview'] and e['y']>80]))
    print('UNNAMED',await unnamed(pg))
    await inp.fill('3:16'); await pg.wait_for_timeout(700)
    await shot(pg,'t4_s2')
    print(L([e for e in await vis(pg) if e['inview'] and e['y']>80]))
    r=pg.locator('[data-act=goverse]').first
    print(await r.inner_text())
    await r.click(); await pg.wait_for_timeout(1500)
    await shot(pg,'t4_arrive')
    print('LS',await pg.evaluate("localStorage['bsa.ui.v2']"))
    print(L([e for e in await vis(pg) if e['inview']])[:14])
    await b.close()
asyncio.run(main())
