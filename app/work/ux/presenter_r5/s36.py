from s32 import *
def uistate(pg): return pg.evaluate("()=>{const r={};for(const k of ['bsa.ui.v2','bsa.proto.v1']){try{r[k]=JSON.parse(localStorage.getItem(k))}catch(e){r[k]=null}}return r}")
def summ(pg):
    u=uistate(pg); a=u['bsa.ui.v2'] or {}; b=u['bsa.proto.v1'] or {}
    return {'ui':{k:a.get(k) for k in ('onboarded','coached','show','tab','theme','fs','style','bm')}, 'proto_keys':list(b.keys())[:12], 'proto':{k:(b[k] if not isinstance(b[k],(dict,list)) else str(b[k])[:90]) for k in b if k in('theme','style','illStyle','enabled','formats','read','progress')}}
if __name__=='__main__':
  with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    go4(pg)
    tap(pg,'[data-act=chtab][data-id=ill]',n,'Иллюстрации',wait=700)
    tap(pg,'[data-act=nextstyle][data-id=cube]',n,'стиль Кубический',wait=500)
    tap(pg,'[data-act=tab][data-id=workshop]',n,'Мастерская',wait=700)
    tap(pg,'[data-act=fswitch][data-id="bsa.map"]',n,'Выкл карта',wait=400)
    tap(pg,'[data-act=tab][data-id=profile]',n,'Профиль',wait=800)
    pg.mouse.move(195,600); pg.mouse.wheel(0,1500); pg.wait_for_timeout(500)
    tap(pg,'[data-act=aa]',n,'Текст и тема',wait=800); snap(pg,'z2'); print(' aa sheet acts',[a for a in els(pg) if not a.startswith(('tab',))][:14])
    print('USED',summ(pg))
    c.storage_state(path='st_used.json')
