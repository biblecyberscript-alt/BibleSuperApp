exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        log('HOME text:',(await text(pg))[:900].replace(chr(10),' | '))
        # scroll home to see Путеводитель card
        await pg.mouse.move(200,500); await pg.mouse.wheel(0,500); await pg.wait_for_timeout(500)
        await pg.screenshot(path='f_home2.png')
        print(await pg.evaluate("[...document.querySelectorAll('[aria-label],[title]')].filter(e=>e.offsetParent).map(e=>(e.getAttribute('aria-label')||e.title)).slice(0,60).join(' | ')"))
        await b.close()
asyncio.run(main())
