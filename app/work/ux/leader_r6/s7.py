from h import *
from s6 import open_meet
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); open_meet(pg)
    t=pg.evaluate("()=>{const m=document.querySelector('[data-act=mcopy]');let e=m;while(e&&!(e.scrollHeight>e.clientHeight+5&&getComputedStyle(e).overflowY!='visible'))e=e.parentElement;if(e){e.scrollTop=1e5;return e.className+'|'+e.scrollHeight+'|'+e.clientHeight}return 'none'}")
    print(t); pg.wait_for_timeout(400); snap(pg,'g0')
    sheet=pg.evaluate("()=>{const e=document.querySelector('[data-act=mcopy]').closest('.sheet,[class*=sheet],section,div');return e.innerText}")
    print(sheet[-1800:])
    # tap key verse link
    print('scroll before',pg.evaluate("()=>document.getElementById('rscroll').scrollTop"))
    pg.click('[data-act=goverse][data-id="JHN.6.20"]'); pg.wait_for_timeout(1500); snap(pg,'g1'); print('after goverse',els(pg)[:14])
    print(pg.inner_text('body')[:200].replace('\n',' | '))
    print('scroll after',pg.evaluate("()=>document.getElementById('rscroll').scrollTop"), 'v20 top',pg.evaluate("()=>{const e=document.querySelector('.v[data-vid=\"JHN.6.20\"]');return e&&e.getBoundingClientRect().top}"))
    # try back
    pg.go_back(); pg.wait_for_timeout(1000); snap(pg,'g2'); print('after back:',pg.inner_text('body')[:60].replace('\n',' | '), 'meet open?', 'материал к встрече' in pg.inner_text('body')[-1500:].lower())
