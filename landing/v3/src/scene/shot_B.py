# Решение: камера за плечом парня с телефоном, все тянутся к нему
PH=V((0,-.62,1.04)); TG=PH
ph=slab(.078,.168,blk,'/tmp/b3/tex/bible.png',1.3,.012); px,pu,pn=orient(ph,PH,(.02,-.80,.42),(0,.3,1)); ph.children[2].name='screen'
tab=slab(.27,.2,mat('tb','#2b3033',.35,1),'/tmp/b3/tex/bible.png',0,.012); orient(tab,(.42,.12,TZ+.008),(0,0,-1),(.4,1,0))
def seat(n,ang,r): a=math.radians(ang); x,y=r*math.cos(a),r*math.sin(a); return person(n,x,y,math.degrees(math.atan2(-y,-x))+90)
def lean_to(p,to,deg):
    d=V(to)-p.pos('Hips'); d.z=0; d.normalize(); ax=V((0,0,1)).cross(d); p.lean(ax,deg)
def rest_arms(p,sp=.2,fw=.33):
    f,u=p.fwd('Hips'); f=V((f.x,f.y,0)).normalized(); r=f.cross(V((0,0,1))); c=p.pos('Spine2')
    for s_,sg in (('Right',1),('Left',-1)):
        wr=V((c.x,c.y,0))+f*fw+r*sg*sp*.5; wr.z=TZ+.045; el=V((c.x,c.y,0))+f*.12+r*sg*(sp+.18); el.z=TZ-.02
        p.arm_ik(s_,wr,el,(f-r*sg*.7),V((0,0,-1))); p.curl(s_,18)

a=seat('lime',-90,1.08); lean_to(a,PH,9); a.look(PH,neck=.6)
def thumb(s_,sg):
    for j,k in ((1,.62),(2,.28),(3,.30)):
        n=f'{s_}HandThumb{j}'; c=b.pos(f'{s_}HandThumb{j+1}')-b.pos(n); b.rotw(n,c.rotation_difference(pu*1+pn*(.35 if j==1 else .05)+px*sg*(k-.2)))
b=a; b.arm_ik('Right',PH-pu*.118-pn*.012+px*.073,b.pos('RightForeArm')+V((.16,0,-.2)),(pu*1-pn*.52-px*.10),(-px*1+pn*.15)); b.curl('Right',(22,24,14)); thumb('Right',-1)
b.arm_ik('Left',PH-pu*.118-pn*.012-px*.073,b.pos('LeftForeArm')+V((-.16,0,-.2)),(pu*1-pn*.52+px*.10),(px*1+pn*.15)); b.curl('Left',(22,24,14)); thumb('Left',1)
EY=P['lime'].pos('Head')+V((0,0,.02))
a=seat('cream',-148,1.0); lean_to(a,PH,24); rest_arms(a); a.look(PH)
a=seat('rust',172,.98); lean_to(a,PH,26); rest_arms(a); a.look(PH)
a=seat('blond',118,.92); lean_to(a,PH,34); rest_arms(a); a.look(PH)
a=seat('teal',58,.92); lean_to(a,PH,34); rest_arms(a); a.look(PH)
a=seat('beanie',8,.98); lean_to(a,PH,26); rest_arms(a); a.look(PH)
def point(n,side,at,back=.17):
    b=P[n]; s_=b.pos(side+'Arm'); d=(V(at)-s_).normalized(); w=V(at)-d*back; b.arm_ik(side,w,b.pos(side+'ForeArm')+V((0,0,-.3)),d,V((0,0,-1))); b.curl(side,(60,80,50),('Middle','Ring','Pinky'),thumb=25)
point('beanie','Right',PH+V((.16,.10,.02))); point('rust','Left',PH+V((-.16,.12,.03)))
trim(P['teal'],.02)
for n,k in dict(cream=.7,rust=.8,blond=.7,beanie=.7,teal=.85).items(): P[n].face(mouthSmile=k,browInnerUp=.4,eyeWideLeft=.15,eyeWideRight=.15,jawOpen=.14 if n in('rust','teal') else 0)
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=(.010,.017,.019,1)
area((-.2,.0,2.5),(0,.3,.9),48,1.1,'#ffe6c8',spread=120)
area((-2.5,1.4,1.9),(0,.3,1.1),15,.35,'#c6e848',spread=70); area((2.6,1.5,1.9),(0,.3,1.1),15,.35,'#c6e848',spread=70)
area((-1.8,-2.0,2.0),(0,.0,1.1),16,1.2,'#9fc4d6'); area((0,1.9,2.9),(0,3.4,1.2),110,2.4,'#3f7484')
CAMS=[(tuple(PH+pn*.25),tuple(PH),24,None,None),((.40,-1.72,1.46),(.02,-.20,1.0),29,4,tuple(PH))]
KEYS=[(0,tuple(PH+pn*.232),tuple(PH),24),(7,tuple(PH+pn*.25),tuple(PH),24),(15,(.21,-.93,1.27),(.015,-.58,1.03),25),(24,(.40,-1.28,1.42),(.02,-.42,1.03),27),(39,(.40,-1.72,1.46),(.02,-.20,1.0),29)]
FOC=tuple(PH)
