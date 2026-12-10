from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500)
    pg.click('[data-act=layers]'); pg.wait_for_timeout(800); snap(pg,'e0'); print(pg.inner_text('body')[-900:].replace('\n',' | ')); print([a for a in els(pg) if not a.startswith(('toast','tab|','chtab','ent'))])
