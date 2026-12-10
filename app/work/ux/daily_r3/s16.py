from h import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.click('text=Пропустить'); pg.wait_for_timeout(600)
    pg.click('[data-act=coach][data-id=skip]'); pg.wait_for_timeout(400)
    pg.click('[data-act=tab][data-id=profile]'); pg.wait_for_timeout(800)
    print(pg.inner_text('body')[-420:].replace('\n',' | '))
    print(pg.evaluate("()=>JSON.parse(localStorage.getItem('bsa.proto.v1')).discoveries.length"))
