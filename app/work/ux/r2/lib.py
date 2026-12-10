import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'daily'))
from h import *
def setup_n(p,n,bm=None):
    b,c,pg=start(p)
    pg.click('text=Пропустить'); pg.wait_for_timeout(800)
    pg.evaluate("""([n,bm])=>{const k='bsa.proto.v1';const s=JSON.parse(localStorage.getItem(k)||'{}');s.readChapters=Array.from({length:n},(_,i)=>'JHN.'+(i+1));s.onboarding=true;localStorage.setItem(k,JSON.stringify(s));
    const u=JSON.parse(localStorage.getItem('bsa.ui.v2')||'{}');u.onboarded=true;u.coached=true;u.tab='home';if(bm){u.bm=bm;u.ch=bm.ch;}localStorage.setItem('bsa.ui.v2',JSON.stringify(u));}""",[n,bm])
    pg.reload(); pg.wait_for_timeout(1500)
    return b,c,pg
