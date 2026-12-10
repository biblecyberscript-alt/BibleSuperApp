from lib import *
def geo(pg):
    return pg.evaluate("""()=>{const k=document.querySelector('.v.kv');if(!k)return 'no kv';const s=document.getElementById('rscroll');k.scrollIntoView({block:'center'});const r=k.getBoundingClientRect();const l=k.querySelector('.kvl').getBoundingClientRect();
    const w=k.querySelector('.kvw');return JSON.stringify({kvh:Math.round(r.height),kvw:Math.round(r.width),label:[Math.round(l.width),Math.round(l.height)],over:k.scrollWidth>k.clientWidth,fs:getComputedStyle(k).fontSize, vfs:getComputedStyle(k.querySelector('.t, .vt')||k).fontSize})}""")
with sync_playwright() as p:
    b,c,pg=to_kv(p)
    pg.evaluate("document.getElementById('rscroll').scrollTop=0"); pg.wait_for_timeout(300)
    pg.locator('[data-act=layers]').first.tap(); pg.wait_for_timeout(600)
    pg.get_by_text('Размер текста и тема').first.tap(); pg.wait_for_timeout(500)
    pg.locator('[data-act=fs][data-id="26"]').tap(); pg.wait_for_timeout(500)
    pg.locator('[data-act=theme][data-id=light]').tap(); pg.wait_for_timeout(500); snap(pg,'20_sheet26light')
    pg.locator('[data-act=sclose]').last.tap(); pg.wait_for_timeout(700)
    print('geo26', geo(pg)); pg.wait_for_timeout(400); snap(pg,'20_kv26_light')
    k=pg.locator('button.kvl').first; print('kvl bbox', k.bounding_box())
    k.tap(); pg.wait_for_timeout(500); snap(pg,'20_kv26_light_open'); print('after tap', geo(pg))
    # next style while kv present
    pg.evaluate("document.getElementById('rscroll').scrollTop=0"); pg.wait_for_timeout(500)
    pg.locator('[data-act=nextstyle]').last.tap(); pg.wait_for_timeout(1200); snap(pg,'20_style_next'); print('after style', len(kvs(pg)), geo(pg))
    # layers badge
    print(pg.locator('[data-act=layers]').first.get_attribute('aria-label'))
