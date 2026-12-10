from h import *
def L(l): return [ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in l]
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    v=pg.locator('.v[data-vid="JHN.1.5"]'); await v.scroll_into_view_if_needed(); bb=await v.bounding_box(); print(bb)
    await pg.mouse.move(bb['x']+120,bb['y']+20); await pg.mouse.down(); await pg.wait_for_timeout(900); await pg.mouse.up(); await pg.wait_for_timeout(800)
    await shot(pg,'t5_sheet')
    print((await pg.inner_text('body'))[-500:].replace('\n',' | '))
    print(L([e for e in await vis(pg) if e['inview'] and e['y']>200]))
    print('UNNAMED',await unnamed(pg))
    await pg.locator('[data-act=toast]:has-text("Копировать")').first.click(); await pg.wait_for_timeout(500)
    await shot(pg,'t5_copy')
    print('toast:',await pg.evaluate("[...document.querySelectorAll('.toast,[role=status],#toast')].map(e=>e.innerText)"))
    print((await pg.inner_text('body'))[-300:].replace('\n',' | '))
    await b.close()
asyncio.run(main())
