from h import *
import json
def bm(pg): return json.loads(ls(pg)['b'])['bm']
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(2500); print('cont',bm(pg))
    # visible entity
    box=pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-act=ent]')].find(e=>{const r=e.getBoundingClientRect();return r.top>250&&r.bottom<700&&r.width>20});const r=e.getBoundingClientRect();return [e.dataset.id,e.innerText,r.left+r.width/2,r.top+r.height/2]}""")
    print(box); pg.mouse.click(box[2],box[3]); pg.wait_for_timeout(1200); print('ent',bm(pg)); snap(pg,'j0')
    print([a for a in els(pg) if a.startswith(('page','sref','sclose'))])
    pg.click('[data-act=page][data-id=pchron]'); pg.wait_for_timeout(1000); show(pg,0); snap(pg,'j1')
    print([a for a in els(pg) if a.startswith(('page','sref','sclose','goev','ev'))])
    pg.click('[data-act=goverse]'); pg.wait_for_timeout(1500); print('goev',bm(pg)); snap(pg,'j2')
    print(pg.inner_text('body')[:100].replace('\n',' | ')); print([a for a in els(pg) if 'Ин' in a or 'back' in a or 'ret' in a])
    print(pg.evaluate("()=>[...document.querySelectorAll('[class*=back],[class*=ret],[data-act=ret],[data-act=backread]')].map(e=>e.outerHTML.slice(0,160))"))
