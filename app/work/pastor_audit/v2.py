from common import *
with sync_playwright() as p:
    b,pg=start(p)
    # step card ch1
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    pg.mouse.move(200,500)
    for i in range(60):
        pg.mouse.wheel(0,100); pg.wait_for_timeout(50)
        if pg.evaluate("!!document.querySelector('.gmo')"): break
    pg.wait_for_timeout(700)
    print('card at', i, pg.evaluate("document.querySelector('#rscroll').scrollTop"), pg.evaluate("(()=>{const r=document.querySelector('.v[data-vid=\"JHN.1.18\"]').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()"))
    pg.screenshot(path=S+'v_card.png')
    pg.evaluate("document.querySelector('.gmo').remove()")
    # fact cloud in ch4 + sources
    pg.evaluate("BSA_UI.goRead(4)"); pg.wait_for_timeout(1200)
    bb=scroll_to(pg,'.gm[data-id="jacobs-well"]',300)
    pg.mouse.click(*bb); pg.wait_for_timeout(1300)
    print('details', pg.evaluate("(()=>{const d=document.querySelector('.gsrc');return d?[d.open,d.querySelector('summary').getBoundingClientRect().height]:null})()"))
    s=pg.evaluate("(()=>{const e=document.querySelector('.gsrc summary');if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    if s:
        pg.mouse.click(*s); pg.wait_for_timeout(600)
        print('after click', pg.evaluate("(()=>{const d=document.querySelector('.gsrc');return d?d.open:'gone'})()"))
        pg.screenshot(path=S+'v_src.png')
    print(pg.logs)
    # search
    pg.evaluate("BSA_UI.ui.stack=[];BSA_UI.ui.tab='home';BSA_UI.render()"); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('[data-act=search]').click()"); pg.wait_for_timeout(500)
    pg.screenshot(path=S+'v_search.png')
    pg.evaluate("document.querySelector('[data-act=sqex]').click()"); pg.wait_for_timeout(500)
    print('search res', pg.evaluate("document.querySelectorAll('.erow,.vres').length"))
    b.close()
    # tablet
    b,pg=start(p,768,1024,False)
    pg.screenshot(path=S+'v_tablet_home.png')
    pg.evaluate("BSA_UI.goRead(4)"); pg.wait_for_timeout(1200); pg.screenshot(path=S+'v_tablet_read.png')
    print('tablet device', pg.evaluate("(()=>{const r=document.querySelector('.app').getBoundingClientRect();return [r.width,r.height]})()"))
    b.close()
