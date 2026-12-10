from h import *
import json
def bm(pg): return json.loads(ls(pg)['b'])['bm']
with sync_playwright() as p:
    b,c,pg=start(p,'st_ans.json')
    print('start',bm(pg))
    pg.click('[data-act=tab][data-id=home]'); pg.wait_for_timeout(600)
    print(pg.inner_text('body')[:90].replace('\n',' | '))
    pg.click('[data-act=open]'); pg.wait_for_timeout(1500); print('guide-continue',bm(pg)); print([a for a in els(pg) if 'bmback' in a])
    # change answer via marker
    pg.evaluate("document.querySelector('[aria-label=\"Вопрос к стиху 9\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(700)
    pg.click('[aria-label="Вопрос к стиху 9"]'); pg.wait_for_timeout(800); snap(pg,'m0')
    print(pg.inner_text('.sheet,[class*=sheet],[class*=bubble]')[:300] if pg.locator('.sheet,[class*=sheet],[class*=bubble]').count() else 'nosheet')
    pg.click('text=Есть такие'); pg.wait_for_timeout(800)
    print(json.loads(pg.evaluate("()=>localStorage.getItem('bsa.proto.v1')"))['storage']['bsa.research']['answers'])
