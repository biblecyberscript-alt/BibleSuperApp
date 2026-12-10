from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.wait_for_timeout(1000)
        await pg.locator('[data-act=search]').first.click(); await pg.wait_for_timeout(600)
        print(await pg.evaluate("[...document.querySelectorAll('input')].map(i=>i.value+'|'+(document.activeElement===i)+'|'+i.placeholder)"))
        await pg.screenshot(path='t1b_0.png')
        for q in ['Бог так возлюбил мир','возлюбил','Так возлюбил Бог мир','3:16']:
            await pg.evaluate("document.querySelector('input').value=''")
            await pg.locator('input').first.fill(q); await pg.wait_for_timeout(700)
            print('Q',q,'=>',(await text(pg))[:400].replace('\n','|'))
        await pg.screenshot(path='t1b_1.png')
        await b.close()
asyncio.run(main())
