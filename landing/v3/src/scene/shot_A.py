# Проблема: все смотрят в планшет с игрой
lp,scr=laptop(0,-.22,0,106)
TAB=V((.60,.30,.90)); 
tab=slab(.27,.2,mat('tb','#2b3033',.3,1),'/tmp/b3/tex/game.png',2.2,.012); tx,tu,tn=orient(tab,TAB,(-.45,-.60,.62),(0,.3,1))
ph=slab(.072,.15,blk,'/tmp/b3/tex/bible.png',1.0,.01)
def seat(n,ang,r): a=math.radians(ang); x,y=r*math.cos(a),r*math.sin(a); return person(n,x,y,math.degrees(math.atan2(-y,-x))+90)
def lean_to(p,to,deg):
    d=V(to)-p.pos('Hips'); d.z=0; d.normalize(); ax=V((0,0,1)).cross(d); p.lean(ax,deg)
TG=TAB
def rest_arms(p,sp=.2,fw=.33):
    f,u=p.fwd('Hips'); f=V((f.x,f.y,0)).normalized(); r=f.cross(V((0,0,1))); c=p.pos('Spine2')
    for s_,sg in (('Right',1),('Left',-1)):
        wr=V((c.x,c.y,0))+f*fw+r*sg*sp*.5; wr.z=TZ+.045; el=V((c.x,c.y,0))+f*.12+r*sg*(sp+.18); el.z=TZ-.02
        p.arm_ik(s_,wr,el,(f-r*sg*.7),V((0,0,-1))); p.curl(s_,18)
a=seat('cream',163,.90); lean_to(a,TG,26); rest_arms(a); a.look(TG)
a=seat('rust',136,1.0); lean_to(a,TG,18); rest_arms(a); a.look(TG)
a=seat('blond',108,1.10); lean_to(a,TG,12); rest_arms(a); a.look(TG)
a=seat('lime',79,1.04); lean_to(a,TG,26); rest_arms(a); a.look(TG)
a=seat('beanie',52,1.12); lean_to(a,(0,0,0),6); rest_arms(a); a.look(TG)
a=seat('teal',21,1.16); lean_to(a,TG,6); rest_arms(a); a.look(TG)
b=P['beanie']
b.arm_ik('Right',TAB-tx*.165-tu*.06-tn*.03,b.pos('RightForeArm')+V((-.1,0,-.2)),(tx*.35+tu*.6+tn*.2),tn); b.curl('Right',(20,45,30),thumb=18)
b.arm_ik('Left',TAB+tx*.165-tu*.06-tn*.03,b.pos('LeftForeArm')+V((.1,0,-.2)),(-tx*.35+tu*.6+tn*.2),tn); b.curl('Left',(20,45,30),thumb=18)
# телефон с Библией забыт в руке парня в лаймовом
b=P['lime']; PH=V((.325,.37,.88)); px,pu,pn=orient(ph,PH,(-.2,-.8,.6),(.12,.3,1))
b.arm_ik('Right',PH-pu*.085-pn*.045+px*.02,b.pos('RightForeArm')+V((-.2,0,-.2)),(pu*1+px*.1),pn); b.curl('Right',(25,40,30),thumb=20)
# девушка показывает пальцем
def point(n,side,at,back=.17):
    b=P[n]; s_=b.pos(side+'Arm'); d=(V(at)-s_).normalized(); w=s_+d*min((V(at)-s_).length-back,.50*b.k); b.arm_ik(side,w,b.pos(side+'ForeArm')+V((0,0,-.3)),d,V((0,0,-1))); b.curl(side,(60,80,50),('Middle','Ring','Pinky'),thumb=25)
point('rust','Left',TAB+V((-.1,0,.06)))
for n,k in dict(cream=.5,rust=.7,blond=.6,lime=.75,beanie=.5,teal=.8).items(): P[n].face(mouthSmile=k,browInnerUp=.35,jawOpen=.12 if n in('lime','teal') else 0)
trim(P['teal'],.02)
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=(.010,.016,.019,1)
area((-.2,-.3,2.5),(0,.6,.9),38,1.1,'#ffe6c8',spread=120)
area((-2.5,1.6,1.9),(0,.5,1.1),26,.35,'#ff2a22',spread=70); area((2.6,1.7,1.9),(0,.5,1.1),26,.35,'#ff2a22',spread=70)
area((-1.6,-2.2,1.9),(0,.4,1.1),22,1.4,'#9fc4d6'); area((0,1.9,2.9),(0,3.4,1.2),110,2.4,'#3f7484')
CAMS=[((0,-1.72,1.24),(0,.35,1.0),35,2.4,(.1,.45,1.1)),((0,-.90,1.10),(0,.35,.93),27,5.6,(0,.1,.95))]

sw=scr.matrix_world; sc0=sw@V((0,0,0)); sn=(sw.to_3x3()@V((0,0,1))).normalized()
FILL=sc0+sn*.30
KEYS=[(0,(0,-1.86,1.27),(0,.35,1.0),35),(16,(0,-.90,1.10),(0,.35,.93),27),(22,(0,-.88,1.095),(0,.35,.928),27),(35,tuple(sc0+sn*.21),tuple(sc0),27)]
FOC=None
