from lib import *
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'shop')
    pg.get_by_text('Стать автором').first.tap(); pg.wait_for_timeout(600)
    pg.get_by_text("Оставить заявку").first.tap(); pg.wait_for_timeout(500); snap(pg,"06_apply"); print("AFTER-APPLY:", text(pg,60).replace(chr(10)," | "))
    pg.evaluate("()=>{}")
    print('TOASTS', pg.evaluate("()=>[...document.querySelectorAll('[class*=toast],[aria-live]')].map(e=>e.className+':'+e.innerText)"))
    # back, then QR
    pg.locator('[data-act=back]').first.tap(); pg.wait_for_timeout(500)
    pg.get_by_text('Добавить по QR').first.tap(); pg.wait_for_timeout(700); snap(pg,'06_qr'); print('QR:',text(pg,1200)); show(pg,15)
