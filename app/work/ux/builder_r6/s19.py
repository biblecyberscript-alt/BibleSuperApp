from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    pg.evaluate("document.getElementById('rscroll').scrollTop=0"); pg.wait_for_timeout(300)
    pg.locator('[data-act=layers]').first.tap(); pg.wait_for_timeout(600)
    pg.get_by_text('Размер текста и тема').first.tap(); pg.wait_for_timeout(700); snap(pg,'19_size_sheet')
    print(pg.evaluate("()=>[...document.querySelectorAll('.sheet [data-act],[role=dialog] [data-act]')].map(e=>e.dataset.act+':'+e.dataset.id+':'+e.innerText.replace(/\s+/g,' ')+':'+e.getAttribute('aria-label'))"))
