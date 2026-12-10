import asyncio,sys,json
from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    for i in range(5):
        await pg.locator('[data-act=onb][data-id=next]').first.click(); await pg.wait_for_timeout(300)
    await pg.locator('[data-act=onbfs][data-id="18"]').click(); await pg.locator('[data-act=onb][data-id=done]').click(); await pg.wait_for_timeout(1200)
    await pg.locator('[data-act=coach][data-id=skip]').click(); await pg.wait_for_timeout(800)
    print([ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in await vis(pg) if e['inview']])
    print('UNNAMED',await unnamed(pg))
    print(await pg.evaluate("(()=>{const e=document.querySelector('.v');const s=e&&getComputedStyle(e);return e?[e.className,s.fontSize]:null})()"))
    await pg.locator('[data-act=layers]').click(); await pg.wait_for_timeout(700)
    await shot(pg,'t1_layers')
    print(await pg.inner_text('body'))
    print([ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in await vis(pg) if e['inview']])
    print('UNNAMED',await unnamed(pg))
    await pg.get_by_text('Размер текста и тема').first.click(); await pg.wait_for_timeout(700)
    await shot(pg,'t1_aa')
    print([ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in await vis(pg) if e['inview'] and e['y']>200])
    print('UNNAMED',await unnamed(pg))
    await b.close()
asyncio.run(main())
