from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg); pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(400)
    pg.click('[data-act=ws][data-id=shop]'); pg.wait_for_timeout(900)
    pg.click('[data-act=lswitch2][data-id="bsa.keyverses"]'); pg.wait_for_timeout(800)
    pg.click('[data-act=tab][data-id=bible]'); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500)
    print('kv in ch6:',pg.evaluate("()=>[...document.querySelectorAll('.v.kv')].map(e=>e.dataset.vid)"))
    pg.click('[data-act=layers]'); pg.wait_for_timeout(700); snap(pg,'l0'); t=pg.inner_text('body'); i=t.index('Слои главы'); print(t[i:i+600].replace('\n',' | '))
    pg.mouse.click(361,84); pg.wait_for_timeout(500)
    pg.evaluate("()=>document.querySelector('.v.kv[data-vid=\"JHN.6.35\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(600)
    pg.click('.v.kv[data-vid="JHN.6.35"] [data-act=kv]'); pg.wait_for_timeout(800); snap(pg,'l1'); print('KV tap:',pg.inner_text('body')[-500:].replace('\n',' | ')); print([a for a in els(pg) if not a.startswith(('toast','tab|','chtab','ent'))])
    pg.mouse.click(195,300) if False else None
    # close sheet by tapping kv again
    pg.click('.v.kv[data-vid="JHN.6.35"] [data-act=kv]'); pg.wait_for_timeout(500)
    print('kv toggles:', pg.evaluate("()=>document.querySelector('.v.kv[data-vid=\"JHN.6.35\"]').innerText.slice(0,400)"))
    # eye = show mode
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(500)
    pg.click('[data-act=marks2]'); pg.wait_for_timeout(600); print('marks:',pg.inner_text('body')[-150:].replace('\n',' | '))
