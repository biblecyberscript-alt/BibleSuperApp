from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p, str(D/'state_big.json')); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(2500)
    for tab in ['home','profile']:
        await pg.locator(f'[data-act=tab][data-id={tab}]').click(); await pg.wait_for_timeout(900)
        r=await pg.evaluate("""()=>{const o={};document.querySelectorAll('body *').forEach(e=>{if(e.children.length==0&&(e.innerText||'').trim()){const r=e.getBoundingClientRect();if(r.width>0&&r.bottom>0&&r.top<844){const f=parseFloat(getComputedStyle(e).fontSize);if(f<13)o[e.innerText.trim().slice(0,24)]=f}}});return o}""")
        print(tab,r)
        if tab=='profile':
            await shot(pg,'profile26'); print((await pg.inner_text('body'))[:600].replace('\n',' | '))
    await b.close()
asyncio.run(main())
