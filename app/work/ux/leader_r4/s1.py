from h import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.click('text=Пропустить'); pg.wait_for_timeout(800)
    try: pg.click('[data-act=coach][data-id=skip]'); pg.wait_for_timeout(500)
    except Exception as e: print('nocoach')
    show(pg,500); snap(pg,'a0')
    pg.evaluate("()=>{const u=JSON.parse(localStorage.getItem('bsa.ui.v2')||'{}');u.onboarded=true;u.coached=true;localStorage.setItem('bsa.ui.v2',JSON.stringify(u));}")
    c.storage_state(path='st.json')
