import time
from h import *
def watch(pg,log):
    pg.on('console',lambda m: log.append(('console.'+m.type,m.text[:200])) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: log.append(('pageerror',str(e)[:200])))
    pg.on('requestfailed',lambda r: log.append(('reqfail',r.url[-80:])))
JS=r"""([sel,txt,nth])=>{const out=[];for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<=0||r.top>=844||r.right<=0||r.left>=390)continue;
const x=Math.min(Math.max(r.left+r.width/2,1),389),y=Math.min(Math.max(r.top+r.height/2,1),843);const t=document.elementFromPoint(x,y);if(!(t&&(e===t||e.contains(t)||t.contains(e))))continue;
if(txt&&!((e.innerText||e.getAttribute('aria-label')||'').includes(txt)))continue;out.push([x,y]);}return out[nth||0]||null}"""
def tap(pg,sel,n,label,txt=None,nth=0,wait=0):
    pos=pg.evaluate(JS,[sel,txt,nth])
    if not pos: print(f'  !! NOT TAPPABLE {label} ({sel} {txt})'); return False
    t=time.time(); pg.touchscreen.tap(*pos) if False else pg.mouse.click(*pos); 
    n[0]+=1; pg.wait_for_timeout(wait or 50); print(f'[{n[0]}] {label}'); return True
def settle(pg,sel_ready=None,ms=4000):
    t=time.time()
    if sel_ready:
        try: pg.wait_for_selector(sel_ready,timeout=ms)
        except Exception: return -1
    return int((time.time()-t)*1000)
log=[]; n=[0]
def dump(pg):
    print('  TEXT:',pg.inner_text('body')[:350].replace('\n',' | ')); 
    print('  ACT:',[a for a in els(pg) if not a.startswith(('toast','chtab','tab|'))][:25])
def go4(pg):
    tap(pg,'[data-act=search]',n,'Поиск'); pg.wait_for_timeout(400)
    pg.type('#sq','Ин 4',delay=40); pg.wait_for_timeout(400)
    tap(pg,'[data-act=goverse]',n,'Глава 4',wait=1200)
def sh(pg,name,ms=[300,800,1500,2500]):
    last=0
    for m in ms:
        pg.wait_for_timeout(m-last); last=m; pg.screenshot(path=f'{name}_{m}.png')
def scr(pg): return pg.evaluate("()=>document.getElementById('rscroll')&&document.getElementById('rscroll').scrollTop")
