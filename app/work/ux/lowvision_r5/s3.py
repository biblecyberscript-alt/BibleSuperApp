import asyncio,sys,json
from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    for i in range(5):
        await pg.locator('[data-act=onb][data-id=next]').first.click(); await pg.wait_for_timeout(400)
    print([ (e['act'],e['id'],e['name'],e['y']) for e in await vis(pg) if e['inview']])
    # find Крупный
    await pg.get_by_text('Крупный',exact=True).first.click(); await pg.wait_for_timeout(400)
    await shot(pg,'t1_big')
    await pg.locator('[data-act=onb][data-id=done]').click(); await pg.wait_for_timeout(1500)
    await shot(pg,'t1_after_onb')
    print('LS',await pg.evaluate("JSON.stringify({u:localStorage['bsa.ui.v2'],p:localStorage['bsa.proto.v1']})"))
    print('fs',await pg.evaluate("[...document.querySelectorAll('.v,.vt,#rscroll p,#rscroll span')].slice(0,3).map(e=>getComputedStyle(e).fontSize)"))
    print(await pg.inner_text('body'))
    print([ (e['act'],e['id'],e['name'],e['y'],e['h'],e['w']) for e in await vis(pg) if e['inview']])
    print('UNNAMED',await unnamed(pg))
    await b.close()
asyncio.run(main())
