import asyncio,sys,json
sys.path.insert(0,r'.')
from h import *
async def main():
  async with async_playwright() as p:
    b,c=await ctx(p); pg=await c.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    await shot(pg,'a0')
    print(await pg.inner_text('body'))
    for e in await vis(pg): print(e)
    print('LS',await pg.evaluate("JSON.stringify(Object.fromEntries(Object.entries(localStorage)))"))
    await b.close()
asyncio.run(main())
