exec(open('full.py',encoding='utf-8').read().split("async def main")[0])
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        await pg.locator('[data-act=continue]').nth(1).click(); await pg.wait_for_timeout(1000)
        n=0
        while n<20:
            await sw(pg,600); n+=1
            if await modal(pg):
                t=await text(pg)
                if 'Шаг 1 из 2' in t: await pg.get_by_text('Дальше:').first.click(); await pg.wait_for_timeout(600); continue
                break
        log('at modal2; elementFromPoint tabbar:',await pg.evaluate("(()=>{var e=document.elementFromPoint(195,798);return e.tagName+'.'+e.className+' '+(e.dataset.act||'')})()"))
        for pt in [(195,60),(195,500),(60,798)]:
            await pg.mouse.click(*pt); await pg.wait_for_timeout(500)
            log('click',pt,'-> modal?',await modal(pg))
        # swipe the card away
        cdp=await pg.context.new_cdp_session(pg)
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':195,'y':250}]})
        for k in range(1,9): await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':195-20*k,'y':250-30*k}]})
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(500)
        log('swipe up on card -> modal?',await modal(pg))
        log('acts:',await pg.evaluate(VIS))
        await b.close()
asyncio.run(main())
