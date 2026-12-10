from lib import *
async def ctl(pg, n=60):
    t = await pg.evaluate(r"""()=>{const o=[];document.querySelectorAll('[data-act],button,a,input').forEach(e=>{const r=e.getBoundingClientRect(); if(r.width>0&&r.height>0&&r.bottom>0&&r.top<844&&r.right>0&&r.left<390){const cs=getComputedStyle(e);o.push((e.dataset.act||e.tagName)+'|'+(e.dataset.id||'')+'|'+(e.innerText||e.getAttribute('aria-label')||e.title||'').trim().slice(0,35).replace(/\n/g,' ')+'|'+Math.round(r.width)+'x'+Math.round(r.height)+'|'+cs.fontSize)}});return o.join('\n')}""")
    print(t)
async def txt(pg, n=700):
    print(await pg.evaluate(f"document.body.innerText.slice(0,{n})"))
async def setup(p):
    b,pg = await start(p)
    for i in range(4):
        await pg.click('[data-act=onb][data-id=next]'); await pg.wait_for_timeout(400)
    await pg.get_by_text('Начать читать').click(); await pg.wait_for_timeout(1000)
    for i in range(7):
        await pg.locator('[data-act=coach][data-id=next]').click(); await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(800)
    return b,pg
async def swipe_up(pg, dy=400, x=195, y=650):
    cdp = await pg.context.new_cdp_session(pg)
    await cdp.send('Input.synthesizeScrollGesture', {'x':x,'y':y,'yDistance':-dy,'speed':800,'gestureSourceType':'touch'})
    await pg.wait_for_timeout(500)
