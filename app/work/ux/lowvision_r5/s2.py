import asyncio,sys
from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    for i in range(6):
        txt=await pg.evaluate("(document.querySelector('.onb,#onb,[data-act=onb]')||{}).parentElement?.innerText||''")
        print('--- onb step',i); print(txt[:400])
        await shot(pg,f'onb{i}')
        ins=await pg.evaluate("""()=>[...document.querySelectorAll('[data-act=onb],[data-act=aa],[data-act=size],[data-act=theme],input')].filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.dataset.act,e.dataset.id,(e.innerText||e.getAttribute('aria-label')||'').slice(0,30),Math.round(e.getBoundingClientRect().y),Math.round(e.getBoundingClientRect().height)])""")
        print(ins)
        n=pg.locator('[data-act=onb][data-id=next]')
        if await n.count()==0 or not await n.first.is_visible(): break
        await n.first.click(); await pg.wait_for_timeout(500)
    await b.close()
asyncio.run(main())
