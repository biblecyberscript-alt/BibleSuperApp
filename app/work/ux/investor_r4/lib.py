import asyncio, pathlib
from playwright.async_api import async_playwright
OUT=pathlib.Path(__file__).resolve().parent
class S:
    async def start(self):
        self.p=await async_playwright().start()
        self.b=await self.p.chromium.launch(channel="chrome")
        self.c=await self.b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        self.pg=await self.c.new_page(); self.logs=[]
        self.pg.on('console',lambda m: self.logs.append((m.type,m.text)) if m.type in('error','warning') else None)
        self.pg.on('pageerror',lambda e: self.logs.append(('pageerror',str(e))))
        self.pg.on('requestfailed',lambda r: self.logs.append(('reqfail',r.url)))
        self.pg.on('response',lambda r: self.logs.append(('http%d'%r.status,r.url)) if r.status>=400 else None)
        await self.pg.goto('http://localhost:8769/'); await self.pg.wait_for_timeout(1200)
    async def vis(self):
        # visible text of topmost elements
        return await self.pg.evaluate("""()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.trim();if(!t)continue;const e=n.parentElement;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>844||r.right<0||r.left>390)continue;const cs=getComputedStyle(e);if(cs.visibility=='hidden'||cs.display=='none'||+cs.opacity<0.05)continue;const m=document.elementFromPoint(Math.min(389,Math.max(0,r.left+r.width/2)),Math.min(843,Math.max(0,r.top+r.height/2)));if(m&&(e.contains(m)||m.contains(e)))out.push(t)}return out.join(' | ')}""")
    async def tap(self,t,idx=0):
        l=self.pg.get_by_text(t,exact=True) 
        if await l.count()==0: l=self.pg.get_by_text(t)
        vis=[x for x in range(await l.count()) if await l.nth(x).is_visible()]
        await l.nth(vis[idx]).tap(); await self.pg.wait_for_timeout(700)
    async def shot(self,n): await self.pg.screenshot(path=str(OUT/(n+'.png')))
    async def swipe(self,dy,x=195,y=600):
        await self.pg.evaluate("""([x,y,dy])=>{const e=document.elementFromPoint(x,y);const mk=(t,yy)=>new PointerEvent(t,{bubbles:true,clientX:x,clientY:yy,pointerType:'touch',isPrimary:true});e.dispatchEvent(mk('pointerdown',y));}""",[x,y,dy])
    async def end(self):
        print('LOGS',self.logs); await self.b.close(); await self.p.stop()
async def fresh_home(s):
    await s.start(); await s.tap('Пропустить')
    for i in range(3):
        await s.pg.wait_for_timeout(300)
        v=await s.vis()
        if 'Далее' in v: await s.tap('Далее')
        elif 'Готово' in v: await s.tap('Готово')
    await s.pg.wait_for_timeout(500)
async def scrollmain(s,y):
    return await s.pg.evaluate("""(y)=>{let best=null,ba=0;document.querySelectorAll('*').forEach(e=>{const cs=getComputedStyle(e);if((cs.overflowY=='auto'||cs.overflowY=='scroll')&&e.scrollHeight>e.clientHeight+10){const a=e.clientWidth*e.clientHeight;if(a>ba){ba=a;best=e}}});if(!best)return 'none';best.scrollTop=y;return best.id+'.'+best.className+' '+best.scrollTop+'/'+best.scrollHeight}""",y)
