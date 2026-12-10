from h import *
from s6 import open_meet
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); open_meet(pg)
    pg.mouse.click(361,84); pg.wait_for_timeout(500)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(400)
    pg.mouse.click(356,608); pg.wait_for_timeout(1500); snap(pg,'j_ch7'); print(pg.inner_text('body')[:200].replace('\n',' | '))
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500)
    # does layers still available
    pg.click('[data-act=layers]'); pg.wait_for_timeout(600); pg.click('[data-act=meet]'); pg.wait_for_timeout(900); snap(pg,'j_m7')
    t=pg.inner_text('body'); i=t.index('материал к встрече'); print(t[i-10:i+1400])
    # what about reading via sheet "layers" while in a mid-chapter spot: scroll deep then open
    pg.mouse.click(361,84); pg.wait_for_timeout(400)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=2500}"); pg.wait_for_timeout(800)
    print('layers visible mid-chapter?', pg.evaluate(r"()=>{const r=document.querySelector('[data-act=layers]').getBoundingClientRect();return [r.top,r.bottom]}"))
    snap(pg,'j_mid')
