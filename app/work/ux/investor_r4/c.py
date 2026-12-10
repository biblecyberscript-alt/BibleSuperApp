import asyncio,sys
sys.path.insert(0,'.')
from lib import *
async def main():
    s=S(); await fresh_home(s)
    print(await s.pg.evaluate("[...document.querySelectorAll('.pad-nav button, nav button')].map(e=>e.getAttribute('data-act')+':'+e.getAttribute('data-id')+':'+e.textContent.trim()+':'+e.getAttribute('aria-label'))"))
    await s.pg.locator('nav button, .pad-nav button').nth(2).tap(); await s.pg.wait_for_timeout(800)
    print('--WS',await s.vis()); await s.shot('ws0')
    await s.end()
asyncio.run(main())
