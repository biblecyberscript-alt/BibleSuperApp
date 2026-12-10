from lib import *
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    pg.evaluate("document.getElementById('rscroll').scrollTop=0"); pg.wait_for_timeout(300)
    pg.locator('[data-act=layers]').first.tap(); pg.wait_for_timeout(700); snap(pg,'18_layers')
    print('SHEET:', pg.evaluate("()=>{const s=document.querySelector('[data-act=lswitch]').closest('[class*=sheet],[role=dialog],.sh');return s?s.innerText:'none'}").replace('\n',' | '))
    print([ (e.get_attribute('data-id')) for e in pg.locator('[data-act=lswitch]').all()])
