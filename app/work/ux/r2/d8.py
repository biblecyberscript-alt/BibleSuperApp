from lib import *
bm=lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2')).bm")
st=lambda pg: pg.evaluate("document.getElementById('rscroll').scrollTop")
V=lambda pg,v: pg.evaluate("(()=>{const v=document.querySelector('.v[data-vid=\"JHN.13.%d\"]');return v?Math.round(v.getBoundingClientRect().top):null})()"%v)
pill=lambda pg: pg.evaluate("[...document.querySelectorAll('[data-act=nextstyle]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getAttribute('aria-label')+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top))")
with sync_playwright() as p:
    b,c,pg=setup_n(p,12,{'ch':13,'v':1})
    tap(pg,'[data-act=continue] >> visible=true','Продолжить'); pg.wait_for_timeout(1200)
    # scroll to cover top
    pg.evaluate("document.getElementById('rscroll').scrollTop=0"); pg.wait_for_timeout(600); print(pill(pg)); snap(pg,'d8_cov')
    # swipe left on cover
    def swipe(dx):
        pg.mouse.move(195-dx//2,400); pg.mouse.down(); pg.mouse.move(195+dx//2 if dx<0 else 195+dx//2,400,steps=8); pg.mouse.up()
    cdp=pg.context.new_cdp_session(pg)
    def touchswipe(x0,x1,y=400):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
        for i in range(1,9): cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/8,'y':y}]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); pg.wait_for_timeout(900)
    lab=lambda: pg.evaluate("(()=>{const e=[...document.querySelectorAll('.cover .pill, [data-act=nextstyle]')].filter(e=>e.getBoundingClientRect().width>0&&/Стиль/.test(e.getAttribute('aria-label')||''))[0];return e&&e.getAttribute('aria-label')+' '+e.innerText})()")
    print('start',lab())
    touchswipe(300,80); print('swipe left ->',lab()); snap(pg,'d8_s1')
    touchswipe(80,300); print('swipe right ->',lab()); snap(pg,'d8_s2')
    touchswipe(300,80); touchswipe(300,80); print('2 left ->',lab())
    print('persist:',pg.evaluate("JSON.parse(localStorage.getItem('bsa.ui.v2'))"))
