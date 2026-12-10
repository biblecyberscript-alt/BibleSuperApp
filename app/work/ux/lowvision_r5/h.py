import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
D = pathlib.Path(__file__).resolve().parent
URL='http://localhost:8769/'
async def ctx(p, state=None):
    b = await p.chromium.launch(channel="chrome")
    c = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2, storage_state=state)
    return b, c
async def shot(pg, n): await pg.screenshot(path=str(D/(n+'.png')))
async def vis(pg):
    # visible interactive elements with accessible name, flags
    return await pg.evaluate("""()=>{const out=[];const vh=innerHeight,vw=innerWidth;
    document.querySelectorAll('button,a,[role=button],[data-act],input,select,[tabindex]').forEach(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
      if(r.width<1||r.height<1||cs.visibility=='hidden'||cs.display=='none')return;
      const inv=r.bottom>0&&r.top<vh&&r.right>0&&r.left<vw;
      const name=(e.getAttribute('aria-label')||e.innerText||e.title||e.alt||'').trim().replace(/\s+/g,' ').slice(0,40);
      out.push({tag:e.tagName,act:e.dataset.act||'',id:e.dataset.id||'',name,role:e.getAttribute('role')||'',x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),inview:inv,off:(r.right>vw+1||r.left<-1)});});return out;}""")
async def unnamed(pg):
    v = await vis(pg); return [e for e in v if not e['name'] and e['inview']]
