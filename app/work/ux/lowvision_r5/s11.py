from h import *
def L(l): return [ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in l]
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    await pg.locator('[data-act=search]').first.click(); await pg.wait_for_timeout(500)
    inp=pg.locator('input:visible').first
    await inp.fill('глава 3'); await pg.wait_for_timeout(600)
    print(L([e for e in await vis(pg) if e['inview'] and e['y']>80])[:4])
    print('cancel color', await pg.evaluate("(()=>{const e=document.querySelector('[data-act=back]');const s=getComputedStyle(e);return [s.color,s.opacity,getComputedStyle(document.body).backgroundColor]})()"))
    await pg.locator('[data-act=back]').first.click(); await pg.wait_for_timeout(500)
    # chapter picker
    await pg.locator('[data-act=chpick]').first.click(); await pg.wait_for_timeout(800)
    await shot(pg,'chpick'); print(L([e for e in await vis(pg) if e['inview'] and e['y']>0])[:30])
    print('UNNAMED',await unnamed(pg))
    await b.close()
asyncio.run(main())
