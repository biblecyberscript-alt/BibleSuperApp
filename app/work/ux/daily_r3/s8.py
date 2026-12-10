from h import *
from s7 import reach
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=open]'); pg.wait_for_timeout(1500)
    reach(pg)
    pg.click('[aria-label="Вопрос к стиху 9"]'); pg.wait_for_timeout(900)
    pg.click('text=Говорю со всеми'); pg.wait_for_timeout(1000)
    pg.click('[data-act=g]:text-is("×")'); pg.wait_for_timeout(900); snap(pg,'f0')
    print(pg.evaluate("()=>[...document.querySelectorAll('[data-id=\"q:4-9\"]')].map(e=>e.outerHTML.slice(0,120)+e.className)"))
    # reload and check persisted
    print(pg.evaluate("()=>Object.keys(localStorage)"))
    for k in ['bsa.proto.v1','bsa.ui.v2']:
        print(k, pg.evaluate("k=>localStorage.getItem(k)",k)[:900])
    # plan tab
    pg.mouse.move(200,300); 
    pg.evaluate("window.scrollTo(0,0)")
    pg.wait_for_timeout(500)
    pg.click('[data-act=chtab][data-id=plan]'); pg.wait_for_timeout(1000); show(pg,900); snap(pg,'f1')
