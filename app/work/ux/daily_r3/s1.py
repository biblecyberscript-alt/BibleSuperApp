from h import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.click('text=Пропустить'); pg.wait_for_timeout(800)
    # skip coach too
    try: pg.click('[data-act=coach][data-id=skip]'); pg.wait_for_timeout(500)
    except Exception as e: print('nocoach')
    pg.evaluate("""()=>{const k='bsa.proto.v1';const s=JSON.parse(localStorage.getItem(k)||'{}');s.readChapters=['JHN.1','JHN.2','JHN.3'];s.onboarding=true;localStorage.setItem(k,JSON.stringify(s));
    const u=JSON.parse(localStorage.getItem('bsa.ui.v2')||'{}');u.onboarded=true;u.coached=true;u.bm={ch:4,v:17};u.ch=4;u.tab='home';localStorage.setItem('bsa.ui.v2',JSON.stringify(u));}""")
    c.storage_state(path='state7.json')
    pg.reload(); pg.wait_for_timeout(1500)
    show(pg,500); snap(pg,'a0')
