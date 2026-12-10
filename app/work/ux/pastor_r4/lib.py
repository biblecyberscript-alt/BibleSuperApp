import io, asyncio, sys, pathlib, json
from playwright.async_api import async_playwright
sys.stdout=io.TextIOWrapper(sys.stdout.buffer,encoding='utf-8',errors='replace',line_buffering=True)
OUT = pathlib.Path(__file__).resolve().parent
VP = {'tab':(820,1180),'ph':(390,844)}
async def start(p, dev='ph', ctx=None):
    b = await p.chromium.launch(channel="chrome")
    w,h = VP[dev]
    c = await b.new_context(viewport={'width':w,'height':h}, is_mobile=True, has_touch=True, device_scale_factor=1.5)
    pg = await c.new_page(); await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(1500)
    return b, c, pg
AUDIT = r"""()=>{const H=innerHeight,o=[];document.querySelectorAll('button,a,[data-act],input,select,[role=button]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.height>0&&r.bottom>0&&r.top<H){const cs=getComputedStyle(e);if(cs.visibility=='hidden')return;const cx=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),cy=Math.min(Math.max(r.top+r.height/2,1),H-1);const t0=document.elementFromPoint(cx,cy);if(!t0||!(e===t0||e.contains(t0)||t0.contains(e)))return;o.push({a:(e.dataset.act||e.tagName),id:e.dataset.id||'',t:(e.innerText||e.getAttribute('aria-label')||e.title||'').trim().slice(0,30).replace(/\n/g,' '),w:Math.round(r.width),h:Math.round(r.height),fs:parseFloat(cs.fontSize),x:Math.round(r.left),y:Math.round(r.top)})}});return o}"""
async def audit(pg, name, shot=True):
    if shot: await pg.screenshot(path=str(OUT/(name+'.png')))
    o = await pg.evaluate(AUDIT)
    small=[e for e in o if e['w']<44 or e['h']<44]
    print('=== %s: %d ctrl, %d <44px'%(name,len(o),len(small)))
    for e in small: print('  SMALL %(a)s|%(id)s|%(t)s %(w)sx%(h)s fs%(fs)s @%(x)s,%(y)s'%e)
    fs = await pg.evaluate(r"""()=>{const m={};const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t)continue;const e=n.parentElement;const r=e.getBoundingClientRect();if(r.width==0||r.bottom<0||r.top>innerHeight)continue;const t0=document.elementFromPoint(Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),Math.min(Math.max(r.top+r.height/2,1),innerHeight-1));if(!t0||!(e===t0||e.contains(t0)||t0.contains(e)))continue;const f=parseFloat(getComputedStyle(e).fontSize);m[f]=(m[f]||0)+t.length}return m}""")
    print('  fontsizes(chars):',dict(sorted(fs.items(),key=lambda kv:float(kv[0]))))
    return o
async def txt(pg,n=500): return (await pg.evaluate("document.body.innerText.slice(0,%d)"%n)).replace('\n',' | ')
async def vswipe(pg, x, y0, y1, steps=14):
    cdp = await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y0}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y0+(y1-y0)*i/steps}]}); await pg.wait_for_timeout(16)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    await pg.wait_for_timeout(700)
async def hswipe(pg, x0, y, x1, steps=12):
    cdp = await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/steps,'y':y}]}); await pg.wait_for_timeout(20)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    await pg.wait_for_timeout(900)
async def sc(pg):
    return await pg.evaluate("(()=>{const s=document.getElementById('rscroll');return s?Math.round(s.scrollTop):-1})()")
