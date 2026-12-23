"""Подростки: python3 people.py -> ../geo/people.bin. Лица без черт, как портреты в самом приложении."""
import numpy as np,sys
from sdf import *
SK=dict(a='#d9a184',b='#8a5a41',c='#eec0a2',d='#b57a58')
rng=np.random.default_rng(4)
def on_head(c,r,th,ph,R):   # точка на эллипсоиде головы: th от макушки, ph вокруг (0 — лицо)
    v=V(np.sin(th)*np.sin(ph)*r[0],np.cos(th)*r[1],np.sin(th)*np.cos(ph)*r[2]);return V(*c)+R@v
def head(m,c,yaw,pitch,skin,hair,style,extra=None,roll=0.):
    R=rot(pitch,yaw,roll);c=V(*c);r=(1.02,1.22,1.12);L=lambda *p:tuple(c+R@V(*p))
    f=m.part(hexc(SK[skin]),.22,2600)
    f.ell(c,r,R).ell(L(0,-.52,.28),(.72,.72,.72),R,k=.4)            # череп и челюсть
    f.ell(L(0,-.12,1.13),(.15,.27,.2),R,k=.22)                      # нос
    for s in(-1,1):f.ell(L(s*1.03,-.12,0),(.13,.3,.22),R,k=.1)      # уши
    f.cap(L(0,-.7,-.12),tuple(c+V(0,-1.75,-.75)),.55,.62,k=.35)     # шея
    if hair is None:return R,L
    h=m.part(hexc(hair),.1,7000)
    hr=(1.14,1.3,1.2)
    def locks(n,t0,t1,w0,w1,pf=lambda i:rng.uniform(-np.pi,np.pi),lift=.06,sw=.35,keep=lambda ph,t:True,seg=4,k=.07):
        for i in range(n):
            ph=pf(i);a=rng.uniform(*t0);b=rng.uniform(*t1);tw=rng.uniform(-sw,sw)
            if not keep(ph,b):b*=.62
            lp=None
            for j in range(seg+1):
                u=j/seg;t=a+(b-a)*u;lf=1+lift*(1+u*1.2)*rng.uniform(.8,1.2);p=on_head(c+R@V(0,.05,-.06),tuple(x*lf for x in hr),t,ph+tw*u*u,R)
                if lp is not None:h.cap(lp,p,w0*(1-(u-1/seg)*.75)+w1,w0*(1-u*.75)+w1,k=k)
                lp=p
    face=lambda ph,t:abs(ph)>.95
    cap=lambda sx=1.07:(h.ell(L(0,.1,-.08),(sx,1.3,1.19),R),h.ell(L(0,-.55,1.2),(1.0,1.0,.86),R,k=.18,cut=True))
    if style=='tousled':
        cap();locks(78,(.05,.5),(1.2,1.75),.17,.03,lift=.07,sw=.8,keep=face);locks(16,(.2,.4),(.95,1.2),.2,.03,pf=lambda i:-.9+1.8*i/15,lift=.16,sw=.7)
    elif style=='long':
        cap(1.09);locks(64,(.02,.14),(1.5,1.9),.15,.05,pf=lambda i:(1 if i%2 else -1)*rng.uniform(.85,3.14),lift=.04,sw=.12)
        for i in range(46):
            ph=(1 if i%2 else -1)*rng.uniform(1.1,3.14);p=on_head(c,hr,1.6,ph,R);q=c+R@V(np.sin(ph)*1.35,-1.7,np.cos(ph)*.9-.45);e=c+V(np.sin(ph)*1.55+rng.uniform(-.12,.12),-2.9-rng.uniform(0,.5),-1.35+np.cos(ph)*.55)
            h.cap(p,q,.2,.2,k=.1);h.cap(q,e,.2,.06,k=.1)
    elif style=='bun':
        cap();locks(90,(1.5,1.75),(.35,.6),.12,.06,pf=lambda i:-np.pi+2*np.pi*i/90,lift=.02,sw=.1)
        b=L(0,1.45,-.42);h.ell(b,(.56,.5,.56),R)
        for i in range(16):
            a=i*np.pi/8;h.cap(tuple(V(*b)+R@V(.5*np.cos(a),-.1,.5*np.sin(a))),tuple(V(*b)+R@V(.2*np.cos(a+1.4),.42,.2*np.sin(a+1.4))),.15,.1,k=.05)
    elif style=='curly':
        h.ell(L(0,.25,-.12),(1.2,1.3,1.25),R);h.ell(L(0,-.6,1.3),(1.0,1.0,.9),R,k=.18,cut=True)
        for i in range(150):
            t=np.arccos(1-1.25*(i+.5)/150);ph=i*2.39996
            if abs((ph+np.pi)%(2*np.pi)-np.pi)<.8 and t>1.05:continue
            p=on_head(c+R@V(0,.12,-.1),(1.34,1.46,1.4),t,ph,R);h.ell(tuple(p),(.24,.24,.24),k=.05)
    elif style=='capback':
        locks(50,(1.2,1.4),(1.6,2.),.14,.03,pf=lambda i:(1 if i%2 else -1)*rng.uniform(1.,3.14),lift=.02)
        k_=m.part(hexc(extra),.12,3000);k_.ell(L(0,.18,-.08),(1.2,1.32,1.27),R);k_.box(L(0,-1.02,0),(2,1.1,2),.05,R,k=.05,cut=True)
        k_.ell(L(0,.2,1.3),(.86,.11,.95),R@rot(.22,0,0),k=.1);k_.ell(L(0,1.5,-.08),(.14,.09,.14),R,k=.06)
        for a in np.linspace(0,np.pi,4)[:-1]:   # швы
            for q in np.linspace(-1.3,1.3,15):pass
    elif style=='beanie':
        locks(40,(1.3,1.45),(1.65,1.95),.14,.03,pf=lambda i:(1 if i%2 else -1)*rng.uniform(1.,3.14),lift=.02)
        k_=m.part(hexc(extra),.08,5000);k_.ell(L(0,.3,-.14),(1.2,1.36,1.3),R);k_.box(L(0,-1.0,0),(2,1.05,2),.05,R,k=.05,cut=True)
        for i in range(46):
            a=i*2*np.pi/46;p=lambda t,s=1.:tuple(c+R@V(np.sin(t)*np.sin(a)*1.23*s,.3+np.cos(t)*1.4,-.14+np.sin(t)*np.cos(a)*1.33*s));k_.cap(p(1.2,1.04),p(1.62,1.04),.085,.085,k=.05)
            if i%2==0:k_.cap(p(.35),p(1.15),.06,.06,k=.08)
    if extra=='phones' or style=='bun' and extra:
        k_=m.part((.93,.95,.96) if extra=='phones' else hexc(extra),.08,2600)
        for i in range(24):
            a=-1.72+3.44*i/24;b=-1.72+3.44*(i+1)/24;k_.cap(L(1.3*np.sin(a),1.44*np.cos(a)-.02,.02),L(1.3*np.sin(b),1.44*np.cos(b)-.02,.02),.11)
        for s in(-1,1):k_.ell(L(s*1.25,-.14,.02),(.27,.52,.48),R);k_.ell(L(s*1.44,-.14,.02),(.12,.34,.3),R)
    return R,L
def hand(f,w,d,up,side,curl=1.):
    """кисть: w запястье, d направление ладони, up куда смотрит тыл, side: ±1 где большой палец"""
    d=V(*d);d/=np.linalg.norm(d);up=V(*up);up-=d*(up@d);up/=np.linalg.norm(up);s=np.cross(up,d)*side;w=V(*w);R=np.stack([s,up,d],1)
    f.ell(tuple(w+d*.42),(.4,.2,.52),R,k=.2)
    for i in range(4):
        a=w+d*.78+s*(-.28+.19*i);L0=.36-.05*abs(i-1.5);b=a+d*L0-up*.1*curl;e=b+d*(.3-.18*curl)-up*(.3*curl);f.cap(tuple(a),tuple(b),.115,.105,k=.07);f.cap(tuple(b),tuple(e),.105,.09,k=.03)
    a=w+d*.3+s*.36;b=a+d*.34+s*.22;e=b+d*.32-s*.06;f.cap(tuple(a),tuple(b),.15,.12,k=.12);f.cap(tuple(b),tuple(e),.12,.1,k=.03)
def sit(o):
    """сидит по-турецки, лицом к +z, держит устройство двумя руками"""
    m=Model((-4.4,-.15,-2.6),(4.4,9.6,4.9),.072);top,pant,skin=hexc(o['top']),hexc(o['pant']),o['skin'];yaw=o.get('yaw',0);ln=o.get('lean',0)
    t=m.part(top,.42,9000)
    t.ell((0,1.35,-.1),(1.72,1.15,1.3)).cap((0,1.6,-.1),(ln*.5,4.1,.2),1.4,1.28,w=.035).ell((ln*.55,4.75,.25),(1.95,.85,1.0),k=.6)
    if o.get('hood',1):
        t.tor((ln*.6,5.35,-.05),.78,.34,rot(.5,0,0),k=.18);t.ell((ln*.6,4.95,-1.0),(.95,.75,.5),rot(-.35,0,0),k=.22);t.ell((ln*.6,5.35,-.95),(.55,.4,.3),k=.2,cut=True)
    dv=V(*o.get('dev',(0,3.15,3.3)));W=o.get('w',.62)
    for s in(-1,1):
        sh=(s*1.8+ln*.5,4.65,.25);el=(s*2.55+ln*.2,2.75,1.35);wr=tuple(dv+V(s*(W+.42),-.32,-.62))
        t.cap(sh,el,.78,.62,k=.5,w=.05);t.cap(el,wr,.63,.43,k=.22,w=.05,wf=12);t.tor(wr,.32,.13,rot(np.pi/2-.4,s*-.5,0),k=.05)
    p=m.part(pant,.35,6500)
    for s in(-1,1):p.cap((s*.8,1.0,.2),(s*3.05,1.0,2.15),1.05,.78,w=.04);p.cap((s*3.05,.95,2.15),(-s*.55,.62,3.05+(.35 if s>0 else -.15)),.76,.46,k=.3,w=.045)
    sh=m.part(hexc(o.get('shoe','#e9eef0')),.16,3000)
    for s in(-1,1):z=3.1+(.4 if s>0 else -.15);sh.ell((-s*1.35,.5,z+.05),(.95,.45,.46),rot(0,s*.12,0));sh.ell((-s*1.95,.42,z+.08),(.5,.38,.5));sh.box((-s*1.4,.16,z+.05),(1.05,.13,.48),.12,rot(0,s*.12,0),k=.03)
    h=m.part(hexc(SK[skin]),.12,3600)
    for s in(-1,1):
        wr=dv+V(s*(W+.42),-.32,-.62);hand(h,wr,(-s*.28,.12,1.),(s*.95,-.35,.1),-1,curl=1.)
    m.grp=1
    head(m,(ln*.75+o.get('hx',0),7.0,.95+o.get('hz',0)),yaw,o.get('pitch',.62),skin,o.get('hair'),o['style'],o.get('extra'),o.get('roll',0))
    return m.build()
KIDS=dict(
 k0=dict(top='#b8e026',pant='#26343b',skin='a',hair='#4a2f22',style='tousled',yaw=0,pitch=.45,lean=-.2,dev=(0,3.3,3.75),shoe='#f2f6f8'),
 k1=dict(top='#dfe5e6',pant='#4a5f6b',skin='b',hair='#1c1715',style='curly',pitch=.68,shoe='#c9552f',w=1.05),
 k2=dict(top='#8f3a3f',pant='#2b3a42',skin='c',hair='#c98a4b',style='long',pitch=.7,hood=0,lean=-.25,yaw=.12),
 k3=dict(top='#2d7f83',pant='#8b97a0',skin='d',hair='#241a18',style='capback',extra='#f0b43c',pitch=.6,yaw=-.1,shoe='#26343b'),
 k4=dict(top='#5b5fa8',pant='#1f2a31',skin='a',hair='#2c2230',style='bun',extra='phones',pitch=.66,lean=.2,shoe='#f0b43c'),
 k5=dict(top='#c96f3b',pant='#3c4d57',skin='c',hair='#6b3a22',style='beanie',extra='#33474f',pitch=.7,yaw=.15,shoe='#e9eef0'))
def desk_boy():
    """за столом (стол на y=0), вид со спины; правая рука отдельно"""
    m=Model((-4.2,-3.2,-3.4),(4.2,7.4,3.4),.072);t=m.part(hexc('#b8e026'),.42,9000)
    t.cap((0,-2.6,-1.6),(0,2.0,-1.1),1.6,1.35,w=.035).ell((0,2.7,-.95),(2.05,.9,1.05),k=.6).tor((0,3.35,-1.2),.78,.34,rot(.5,0,0),k=.18).ell((0,2.95,-2.15),(.98,.78,.5),rot(-.35,0,0),k=.22).ell((0,3.4,-2.1),(.55,.4,.3),k=.2,cut=True)
    t.cap((-1.9,2.6,-.95),(-2.95,.72,.55),.8,.62,k=.5,w=.05).cap((-2.95,.68,.55),(-1.0,.5,1.9),.62,.42,k=.22,w=.05,wf=12)
    t.ell((1.95,2.55,-.95),(.85,.85,.85),k=.4)
    h=m.part(hexc(SK['a']),.12,2200);hand(h,(-1.0,.48,1.9),(.75,-.05,.6),(0,1,0),-1,curl=.35)
    m.grp=1;head(m,(0,5.0,-.25),.12,.5,'a','#4a2f22','tousled');return m.build(floor=None)
def limb(L,r0,r1,cuff=False,hnd=False):
    m=Model((-1.2,-1.2,-1.2),(1.2,1.2,L+2.2),.06);t=m.part(hexc('#b8e026'),.2,2600);t.cap((0,0,0),(0,0,L),r0,r1,w=.05,wf=11)
    if cuff:t.tor((0,0,L),.32,.13,rot(np.pi/2,0,0),k=.05)
    if hnd:hand(m.part(hexc(SK['a']),.12,2200),(0,0,L+.05),(0,-.08,1),(0,1,0),1,curl=.3)
    return m.build(floor=None)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as e:
        fs_={k:e.submit(sit,o) for k,o in KIDS.items()};fs_['boy']=e.submit(desk_boy);fs_['armU']=e.submit(limb,3.1,.78,.6);fs_['armF']=e.submit(limb,2.9,.6,.42,True,True)
        R={}
        for k,f in fs_.items():
            r=f.result()
            if isinstance(r,dict):R[k]=r[0];R[k+'h']=r[1]
            else:R[k]=r
        save('../geo/people.bin',R)
