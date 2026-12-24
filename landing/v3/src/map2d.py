# Рисованная карта пути: лагерь, гавань, стройка, большой город. python map2d.py → n/map.svg, n/mapt.svg
import random,math
I='#14232a'
def shape(d,f,s=I,w=4,x=''):return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" {x}/>'
def blob(cx,cy,rx,ry,n=11,j=.16,r=random):
    p=[(cx+rx*math.cos(a)*(1+r.uniform(-j,j)),cy+ry*math.sin(a)*(1+r.uniform(-j,j))) for a in [i/n*2*math.pi for i in range(n)]]
    d=f'M{(p[-1][0]+p[0][0])/2:.0f} {(p[-1][1]+p[0][1])/2:.0f}'
    for i in range(n):
        q=p[(i+1)%n];d+=f'Q{p[i][0]:.0f} {p[i][1]:.0f} {(p[i][0]+q[0])/2:.0f} {(p[i][1]+q[1])/2:.0f}'
    return d+'z'
def g(x,y,k,s,f=1):return f'<g transform="translate({x:.0f} {y:.0f}) scale({k*f:.3f} {k:.3f})">{s}</g>'
tree=lambda c='#5f8f3a':shape('M-3 0V-16H4V0z','#6b4a2f',I,3)+shape('M0 -58C22 -58 27 -36 20 -24C14 -10 -16 -10 -21 -24C-27 -38 -20 -58 0 -58z',c,I,3.5)+shape('M4 -50C14 -48 17 -38 14 -30','none','#dff08a',3,'opacity=".6"')
cyp=shape('M0 0V-10','none',I,5)+shape('M0 -70C13 -46 13 -18 0 -8C-13 -18 -13 -46 0 -70z','#3d6b45',I,3.5)
mount=lambda c='#6f8f8c':shape('M-78 0L-26 -92L-6 -66L22 -118L88 0z',c)+shape('M22 -118L88 0H30L16 -44L30 -70z','#14232a','none',0,'opacity=".22"')+shape('M22 -118L4 -84L16 -90L24 -78L36 -92z','#f4f1e6',I,3)+shape('M-26 -92L-40 -68L-28 -72L-20 -62L-14 -76z','#f4f1e6',I,3)
hill=lambda c:shape('M-90 0C-70 -44 -26 -58 4 -56C44 -54 78 -30 92 0z',c)+shape('M-30 -30C-14 -42 8 -44 24 -40','none','#fff',3,'opacity=".28"')
def house(w,h,wall='#efe3c4',roof='#c96f3b'):return shape(f'M0 0V{-h}H{w}V0z',wall,I,3.5)+shape(f'M-5 {-h}L{w/2} {-h-w*.5:.0f}L{w+5} {-h}z',roof,I,3.5)+shape(f'M{w*.36:.0f} 0V{-h*.5:.0f}H{w*.64:.0f}V0z',I,'none',0)
def flat(w,h,wall='#efe3c4',top='#fffaf0'):return shape(f'M0 0V{-h}H{w}V0z',wall,I,3.5)+shape(f'M-3 {-h}V{-h-9}H{w+3}V{-h}z',top,I,3)+shape(f'M{w*.2:.0f} {-h*.55:.0f}h{w*.16:.0f}v{h*.24:.0f}h{-w*.16:.0f}zM{w*.62:.0f} {-h*.55:.0f}h{w*.16:.0f}v{h*.24:.0f}h{-w*.16:.0f}z',I,'none',0)
palm=shape('M-4 0C-2 -30 4 -50 10 -70L17 -68C12 -48 6 -26 6 0z','#8a5f3a',I,3)+''.join(shape(f'M13 -70Q{13+x*.5:.0f} {-70+y-22:.0f} {13+x} {-70+y}Q{13+x*.4:.0f} {-70+y*.4:.0f} 13 -70z','#5f8f3a',I,3) for x,y in[(-44,6),(-34,-22),(4,-40),(40,-20),(46,10)])
tent=lambda a,b:shape('M-62 0L-8 -72L10 -76L66 0z',a)+shape('M-8 -72L10 -76L26 0H-12z',b)+shape('M0 -74V-96L22 -88L0 -80','#b8e026',I,3)+shape('M-2 0L4 -44L14 0z',I,'none',0)
well=shape('M-26 0V-22H26V0C14 8 -14 8 -26 0z','#b9ad93')+shape('M-26 -22C-14 -14 14 -14 26 -22C14 -30 -14 -30 -26 -22z','#2f6f9a',I,3)+shape('M-22 -24V-60M22 -24V-60','none','#6b4a2f',5)+shape('M-32 -58L0 -80L32 -58z','#c96f3b')
boat=lambda c:shape('M-46 -8H46C38 14 24 18 0 18C-24 18 -38 14 -46 -8z','#8a5f3a')+shape('M0 -10V-92','none',I,5)+shape('M4 -88C40 -70 46 -40 40 -18H4z',c)+shape('M-4 -76C-28 -60 -34 -38 -30 -18H-4z','#f4f1e6')
camel=shape('M-40 0V-34C-40 -52 -26 -50 -20 -52C-14 -72 6 -72 10 -52C20 -50 24 -50 28 -60L32 -78C36 -86 50 -84 52 -74L40 -70C40 -46 34 -34 24 -30V0H17V-28H-26V0z','#c79a5b')
crane=shape('M-6 0L-2 -170H8L12 0z','#8a5f3a')+shape('M-60 -150L100 -178L102 -168L-58 -140z','#a8743f')+shape('M86 -172V-96','none',I,3)+shape('M72 -96H100V-74H72z','#efe3c4')+shape('M4 -170L84 -174M4 -170L-50 -148M-4 -60L6 -110M6 -60L-2 -110','none',I,3)
scaf=shape('M0 0V-96H88V0z','#efe3c4')+shape('M0 -96V-126H34V-110H60V-96z','#e2d2ab')+shape('M-14 0V-120M20 0V-120M56 0V-104M102 0V-104M-20 -34H108M-20 -70H108','none','#8a5f3a',5)+shape('M-14 -34L20 -70M56 -34L102 -70','none','#8a5f3a',4)
bridge=shape('M-110 0C-60 -40 60 -40 110 0V26H78C74 0 40 -8 38 26H-38C-40 -8 -74 0 -78 26H-110z','#cdbb93')+shape('M-110 0C-60 -40 60 -40 110 0','none',I,6)
gate=shape('M-60 0V-104H-34V-80H34V-104H60V0H24V-34C24 -62 -24 -62 -24 -34V0z','#f4e7c6')+shape('M-64 -104V-122H-52V-114H-42V-122H-30V-104zM30 -104V-122H42V-114H52V-122H64V-104z','#f4e7c6')+shape('M-24 0V-34C-24 -62 24 -62 24 -34V0z','#b8e026',I,3)
tower=lambda h,r='#2d7f83':shape(f'M-20 0V{-h}H20V0z','#f4e7c6')+shape(f'M-27 {-h}L0 {-h-52}L27 {-h}z',r)+shape(f'M-6 {-h+30}V{-h+16}C-6 {-h+6} 6 {-h+6} 6 {-h+16}V{-h+30}z',I,'none',0)
wave=shape('M-22 0C-14 -9 -8 -9 0 0C8 9 14 9 22 0','none','#9fd0e6',4,'opacity=".75"')
comp=f'<circle r="62" fill="#efe3c4" stroke="{I}" stroke-width="5"/><circle r="48" fill="none" stroke="{I}" stroke-width="2.5"/>'+shape('M0 -78L13 -13L78 0L13 13L0 78L-13 13L-78 0L-13 -13z','#c96f3b')+shape('M0 -78L13 -13L0 0zM78 0L13 13L0 0zM0 78L-13 13L0 0zM-78 0L-13 -13L0 0z','#f4f1e6',I,3)
def mk(W,H,P,sea,river,out,comps,S,seed):
    r=random.Random(seed);items=[];keep=[]
    a,b,c,d=P;B=[]
    B.append(f'<rect width="{W}" height="{H}" fill="#2c5f5b"/>')
    for i in range(26):B.append(shape(blob(r.uniform(0,W),r.uniform(0,H),r.uniform(90,210),r.uniform(50,120),r=r),r.choice(['#336b60','#2a5a58','#3f7760','#30655d']),'none',0))
    B.append(shape(blob(a[0]-10,a[1]+20,330*S,215*S,13,.12,r),'#dcc48d','#b99d63',5));
    for i in range(14):B.append(shape(f'M{a[0]+r.uniform(-250,230)*S:.0f} {a[1]+r.uniform(-110,170)*S:.0f}q18 -10 38 0t38 0','none','#b99d63',4))
    B.append(shape(sea,'#1d4f7c','#e9d7a4',16)+shape(sea,'#1d4f7c',I,4)+shape(river,'none','#e9d7a4',50*S+16)+shape(river,'none',I,50*S+8)+shape(river,'none','#1d4f7c',50*S))
    B.append(shape(blob(d[0],d[1]+34*S,280*S,140*S,12,.08,r),'#7fae3e',I,4)+shape(blob(d[0],d[1]+22*S,215*S,100*S,12,.07,r),'#9cc548','none',0)+shape(blob(c[0]+10,c[1]+30*S,250*S,130*S,12,.1,r),'#c2a56d','#8f7644',4)+shape(blob(b[0]-70*S,b[1]+40*S,170*S,90*S,11,.1,r),'#8fa85a','none',0))
    def put(x,y,k,s,f=1,R=60):items.append((y,g(x,y,k,s,f)));keep.append((x,y-20,R*k))
    # лагерь
    for x,y,k,s,f in[(-120,-18,1.1,tent('#c96f3b','#8f4a25'),1),(110,-30,.95,tent('#efe3c4','#cbb98f'),-1),(-20,96,1,well,1),(-190,60,1.15,palm,1),(170,60,1.05,palm,-1),(60,120,.95,palm,1),(130,130,.95,camel,1),(-120,120,.85,camel,-1)]:put(a[0]+x*S,a[1]+y*S,k*S,s,f,75)
    # гавань
    for x,y,k,s,f in[(-190,20,1,house(56,44),1),(-128,34,1.1,flat(52,56),1),(-70,16,1,house(50,48,'#efe3c4','#2d7f83'),1),(-205,84,1,house(52,40,'#f4e7c6','#2d7f83'),1),(-140,98,1,flat(60,44),1),(-60,88,1,tower(74),1)]:put(b[0]+x*S,b[1]+y*S,k*S,s,f,70)
    # стройка
    for x,y,k,s,f in[(-150,10,1.05,crane,1),(-70,30,1.1,scaf,1),(70,20,1,scaf,1),(190,60,.95,crane,-1),(-190,90,1,house(54,46),1),(-20,110,1,flat(60,50),1),(80,112,1,house(56,46,'#efe3c4','#b8e026'),1)]:put(c[0]+x*S,c[1]+y*S,k*S,s,f,85)
    # город
    for x,y,k,s,f in[(-130,-30,1,tower(96),1),(-90,-34,1,flat(62,70),1),(-20,-56,1.25,tower(112,'#c96f3b'),1),(20,-40,1,flat(66,84),1),(100,-34,1,tower(90),1),(-190,16,1,house(58,48),1),(-120,18,1,flat(56,60),1),(-55,10,1,house(60,54,'#f4e7c6','#2d7f83'),1),(24,14,1,flat(58,60),1),(92,14,1,house(58,48),1),(150,24,1,house(50,44,'#f4e7c6','#2d7f83'),1),(-150,74,1,house(56,46,'#f4e7c6','#c96f3b'),1),(-6,84,1.05,gate,1),(80,78,1,flat(56,48),1)]:put(d[0]+x*S,d[1]+y*S,k*S,s,f,60)
    items2=[]
    return B,items,put,keep,r
def fin(W,H,B,items,extra,out):
    items.sort(key=lambda t:t[0]);s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs><filter id="w" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6"/></filter><filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .7" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .3  0 0 0 1.1 -.42"/></filter></defs><g filter="url(#w)" stroke-linejoin="round" stroke-linecap="round">{"".join(B)}{"".join(t[1] for t in items)}{extra}</g><rect width="{W}" height="{H}" filter="url(#p)" opacity=".22"/></svg>'
    open(out,'w').write(s)
def world(W,H,P,sea,river,inwater,boats,br,mts,cpos,waves,S,seed,out):
    B,items,put,keep,r=mk(W,H,P,sea,river,out,0,S,seed)
    for x,y,k,c in boats:put(x,y,k,boat(c),1,60)
    put(*br,S,bridge,1,120)
    for x,y,k in mts:put(x,y,k,mount(r.choice(['#6f8f8c','#7d9a8f','#5f8380'])),r.choice([1,-1]),95)
    n=0
    for _ in range(6000):
        x,y=r.uniform(10,W-10),r.uniform(40,H-4);k=r.uniform(.8,1.12)*S
        if inwater(x,y) or any((x-u)**2+((y-20-v)*1.25)**2<(q+20*S)**2 for u,v,q in keep) or math.hypot(x-cpos[0],y-cpos[1])<120:continue
        sand=math.hypot((x-P[0][0])/(330*S),(y-P[0][1])/(215*S))<1.1
        if sand:continue
        put(x,y,k,r.choice([tree(),tree('#6f9e3f'),tree('#86ad45'),cyp,cyp,hill('#4c8462')] if n%9 else [hill('#5a8f5e')]),1,20 if n%9 else 60);n+=1
        if n>150:break
    B+=[g(x,y,1,wave) for x,y in waves]
    fin(W,H,B,items,g(*cpos,.95,comp),out)
W,H=1672,941
sea='M560 -20C600 60 560 150 640 214C700 262 700 330 690 372C740 420 860 400 930 330C1000 262 1080 250 1100 160C1112 90 1080 30 1100 -20z'
def wat(x,y):return (560<x<1110 and y<230) or (640<x<980 and y<440) or (abs(x-(740-(y-400)*.35))<75 and y>380)
world(W,H,[(217,677),(635,376),(1070,621),(1455,263)],sea,'M735 380C760 480 660 560 690 660C716 760 600 830 620 960',wat,[(800,250,1.1,'#c96f3b'),(930,190,.95,'#b8e026'),(720,130,.85,'#efe3c4'),(1010,90,.7,'#efe3c4')],(694,560),[(120,250,1.1),(250,200,1.2),(380,255,1),(1210,420,.9),(1230,880,1.2),(1370,900,1.25),(1500,860,1.1),(1180,130,1),(420,130,.8),(860,860,1),(1610,600,1)],(1560,800),[(690,60),(860,90),(960,270),(820,340),(1040,190),(760,190),(650,30),(900,20)],1,5,'n/map.svg')
W,H=941,1672
sea='M960 330C880 350 870 420 800 470C760 500 772 560 740 600C800 690 880 690 960 720z'
world(W,H,[(282,234),(640,635),(301,1053),(621,1455)],sea,'M742 606C640 720 640 770 520 800C380 836 200 780 -20 830',lambda x,y:(x>735 and 350<y<730) or (abs(y-(810))<70 and x<560) or (560<=x<760 and 600<y<800),[(860,470,.95,'#c96f3b'),(880,640,.9,'#b8e026')],(430,824),[(700,130,1.1),(820,180,1.1),(80,480,1.05),(210,520,1.15),(620,960,1),(760,1010,1.15),(850,950,1),(110,1330,1.1),(220,1390,1),(860,1640,1)],(820,1180),[(900,400),(830,560),(910,560),(850,690)],.92,9,'n/mapt.svg')
