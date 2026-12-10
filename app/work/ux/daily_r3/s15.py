from h import *
import json
def bm(pg): return json.loads(ls(pg)['b'])['bm']
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    # via Profile
    pg.click('[data-act=tab][data-id=profile]'); pg.wait_for_timeout(800)
    print([a for a in els(pg)][-12:])
    pg.get_by_text('Текст и тема').first.click(); pg.wait_for_timeout(800); snap(pg,'l0')
    pg.click('[data-act=fs][data-id="18"]'); pg.click('[data-act=theme][data-id=light]'); pg.wait_for_timeout(600)
    pg.mouse.click(361,400); pg.wait_for_timeout(800)
    snap(pg,'l1'); print(json.loads(ls(pg)['b']))
    st=c.storage_state(path='st_light2.json')
    pg.close()
    pg=c.new_page(); 
    pg.goto(URL,wait_until='commit'); pg.wait_for_timeout(120); pg.screenshot(path='l2_firstpaint.png'); pg.wait_for_timeout(1800); pg.screenshot(path='l3_loaded.png')
    show(pg,200)
    print(pg.evaluate("()=>[getComputedStyle(document.documentElement).backgroundColor,getComputedStyle(document.body).backgroundColor,document.documentElement.dataset.theme,document.body.className]"))
    # home -> continue in light/large
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(2000); snap(pg,'l4'); print(bm(pg))
