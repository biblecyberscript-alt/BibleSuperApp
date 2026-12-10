from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.wheel(0,800); pg.wait_for_timeout(500)
    pg.click('[data-act=aa] >> visible=true >> nth=0'); pg.wait_for_timeout(900)
    pg.click('[data-act=fs][data-id="20"]'); pg.wait_for_timeout(500)
    pg.screenshot(path=S+'22_aa_fs20.png')
    pg.mouse.click(195,80); pg.wait_for_timeout(700)
    pg.screenshot(path=S+'23_read_fs20.png')
    print(pg.evaluate("[document.documentElement.scrollWidth, innerWidth, document.querySelector('#rscroll').scrollWidth]"))
    print(summarize(pg.evaluate(AUDIT_JS)))
    # light theme
    pg.click('[data-act=aa] >> visible=true >> nth=0'); pg.wait_for_timeout(900)
    pg.click('[data-act=theme][data-id=light]'); pg.wait_for_timeout(700)
    pg.mouse.click(195,80); pg.wait_for_timeout(700)
    pg.screenshot(path=S+'24_read_light_fs20.png')
    print('light', summarize(pg.evaluate(AUDIT_JS)))
    # contrast sample
    js="""()=>{function lum(c){const m=c.match(/[\d.]+/g).map(Number);const a=m[3]===undefined?1:m[3];const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return [.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]),a]}
    const out=[];const bg=getComputedStyle(document.querySelector('.app')).backgroundColor;
    const sel=['.v p','.mono','.chlbl','.gm','.e.place','[data-act=chtab]','.nav button'];
    for(const s of sel){const e=document.querySelector(s);if(!e)continue;const cs=getComputedStyle(e);out.push(s+' '+cs.color+' on '+bg+' fs='+cs.fontSize)}
    return out}"""
    print(pg.evaluate(js))
    b.close()
