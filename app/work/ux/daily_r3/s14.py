from h import *
from s7 import reach
import json
def bm(pg): return json.loads(ls(pg)['b'])['bm']
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=open]'); pg.wait_for_timeout(1500); reach(pg)
    pg.click('[aria-label="Вопрос к стиху 9"]'); pg.wait_for_timeout(800)
    pg.click('text=Говорю со всеми'); pg.wait_for_timeout(800)
    pg.mouse.click(361,505); pg.wait_for_timeout(800)  # tap scrim? 
    snap(pg,'k0'); print('sheet open?',[a for a in els(pg) if 'Говорю' in a])
    c.storage_state(path='st_ans.json')
    pg.reload(); pg.wait_for_timeout(2000)
    print('after reload',bm(pg)); show(pg,0)
    print(pg.evaluate("()=>document.querySelector('[aria-label=\"Вопрос к стиху 9\"]')?.className"))
    # home
    pg.click('[data-act=tab][data-id=home]'); pg.wait_for_timeout(1000); snap(pg,'k1'); print(pg.inner_text('body')[:700].replace('\n',' | '))
    # profile
    pg.click('[data-act=tab][data-id=profile]'); pg.wait_for_timeout(1000); snap(pg,'k2'); print(pg.inner_text('body')[:900].replace('\n',' | ')); print(els(pg))
