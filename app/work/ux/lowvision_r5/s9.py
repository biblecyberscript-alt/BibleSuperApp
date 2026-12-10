from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    sc0=await pg.evaluate("document.getElementById('rscroll').scrollTop")
    await pg.locator('[data-act=ent]').first.click(); await pg.wait_for_timeout(900)
    fs=await pg.evaluate("""()=>{const s=document.querySelector('.sheet');const o={};s.querySelectorAll('*').forEach(e=>{if(e.children.length==0&&e.innerText&&e.innerText.trim()){const f=parseFloat(getComputedStyle(e).fontSize);o[e.innerText.trim().slice(0,22)]=f}});return o}""")
    print(fs)
    await pg.locator('.sheet [data-act=sclose][aria-label=Закрыть]').click(); await pg.wait_for_timeout(700)
    sc1=await pg.evaluate("document.getElementById('rscroll').scrollTop")
    await shot(pg,'t3_back')
    print('scroll before/after',sc0,sc1)
    print((await pg.inner_text('body'))[:50])
    print([e for e in await vis(pg) if e['act'] in('back','ret','return') or 'ернуться' in e['name']])
    # try system back
    await pg.locator('[data-act=ent]').first.click(); await pg.wait_for_timeout(700)
    await pg.go_back(); await pg.wait_for_timeout(700)
    print('after hist back sheet open?', await pg.locator('.sheet').count(), 'url',pg.url)
    await shot(pg,'t3_hback')
    # open Подробнее then back
    await pg.locator('[data-act=ent]').first.click(); await pg.wait_for_timeout(700)
    await pg.locator('[data-act=page][data-id=person]').click(); await pg.wait_for_timeout(1000)
    await shot(pg,'t3_person')
    print((await pg.inner_text('body'))[:200].replace('\n',' | '))
    print([ (e['act'],e['id'],e['name'],e['y']) for e in await vis(pg) if e['inview'] and (e['y']<120 or e['y']>700)])
    await b.close()
asyncio.run(main())
