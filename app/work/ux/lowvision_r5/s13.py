from h import *
def L(l): return [ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h'],e['off']) for e in l]
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    print('userselect',await pg.evaluate("[getComputedStyle(document.querySelector('.v')).userSelect, getComputedStyle(document.querySelector('.v')).webkitUserSelect, getComputedStyle(document.body).userSelect]"))
    print('verse tag',await pg.evaluate("(()=>{const v=document.querySelector('.v');return [v.tagName,v.getAttribute('role'),v.getAttribute('tabindex'),v.getAttribute('aria-label'),v.parentElement.tagName]})()"))
    sn=await pg.locator('body').aria_snapshot()
    open(D/'aria_reader.txt','w',encoding='utf-8').write(sn)
    print(sn[:1800])
    # home at 26
    await pg.locator('[data-act=tab][data-id=home]').click(); await pg.wait_for_timeout(1000)
    await shot(pg,'home26')
    print((await pg.inner_text('body'))[:350].replace('\n',' | '))
    print(L([e for e in await vis(pg) if e['inview']])[:12])
    print('UNNAMED',await unnamed(pg))
    sn=await pg.locator('body').aria_snapshot(); open(D/'aria_home.txt','w',encoding='utf-8').write(sn)
    await b.close()
asyncio.run(main())
