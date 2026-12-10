from h import *
def L(l): return [ (e['act'],e['id'],e['name'],e['x'],e['y'],e['w'],e['h']) for e in l]
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    ent=pg.locator('[data-act=ent]').first
    print('ent box', await ent.bounding_box())
    top0=await pg.evaluate("(()=>{const v=[...document.querySelectorAll('.v')].find(e=>e.getBoundingClientRect().top>90);return v&&v.dataset.vid})()")
    print('top verse before',top0, await pg.evaluate("document.getElementById('rscroll').scrollTop"))
    await ent.click(); await pg.wait_for_timeout(900)
    await shot(pg,'t3_card')
    print((await pg.inner_text('body'))[-900:].replace('\n',' | '))
    print(L([e for e in await vis(pg) if e['inview'] and e['y']>100]))
    print('UNNAMED',await unnamed(pg))
    # scroll the card
    await pg.mouse.move(200,600); await pg.mouse.wheel(0,500); await pg.wait_for_timeout(500); await shot(pg,'t3_card2')
    await pg.mouse.wheel(0,900); await pg.wait_for_timeout(500); await shot(pg,'t3_card3')
    print(L([e for e in await vis(pg) if e['inview']]))
    await b.close()
asyncio.run(main())
