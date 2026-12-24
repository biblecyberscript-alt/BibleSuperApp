# Предметы для лендинга: иконки дорожной карты и планшет автора (прозрачный фон)
import sys,os; sys.path.insert(0,'/tmp/b3'); from lib import *; import lib
import bmesh
which,q,out=sys.argv[1:4]; S=reset(); lib.S=S; V=Vector; R=math.radians
I='/home/user/biblesuperapp/landing/v3/img/'
import subprocess
def tex(n):
    p=f'/tmp/b3/tex/_{n}.png'
    if not os.path.exists(p):
        from PIL import Image; Image.open(I+n+'.webp').convert('RGB').save(p)
    return p
lime=mat('lime','#a9d41a',.28,0,Coat_Weight=.6,Coat_Roughness=.12); gl=mat('gl','#1c2b31',.22,.35,Coat_Weight=.8,Coat_Roughness=.08); met=mat('met','#a7b2b6',.22,1); dark=mat('dark','#10181b',.3,.2,Coat_Weight=.5); gold=mat('gold','#a4d010',.24,1); glow=emis('glow','#c8f23a',s=9)
def lathe(name,prof,m,seg=96):
    bm=bmesh.new(); rings=[]
    for r,z in prof:
        rings.append([bm.verts.new((max(r,1e-5)*math.cos(2*math.pi*i/seg),max(r,1e-5)*math.sin(2*math.pi*i/seg),z)) for i in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    me=bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new(name,me)); me.materials.append(m)
    for f in me.polygons: f.use_smooth=True
    return o
def place(o,loc,rot=(0,0,0),s=1): o.location=loc; o.rotation_euler=[R(a) for a in rot]; o.scale=(s,s,s); return o
def icontile(i,s=.2):
    p=f'/tmp/b3/tex/_ic{i}.png'
    if not os.path.exists(p):
        from PIL import Image; a=Image.open(I+'icons.webp').convert('RGB'); w,h=a.width//5,a.height//4; a.crop(((i%5)*w,(i//5)*h,(i%5+1)*w,(i//5+1)*h)).save(p)
    r=link(bpy.data.objects.new('t',None)); b=rbox('tile',s,s,s*.22,s*.24,dark if i>4 else lime,10,s*.03); b.parent=r
    f=plane('fc',s*.84,s*.84,emis('ic',img=p,s=1.1)); f.parent=r; f.location=(0,0,s*.112); return r
def phone(img,h=1.5):
    r=link(bpy.data.objects.new('ph',None)); w=h*430/932; t=h*.045
    b=rbox('b',w+.05,h+.05,t,.13,met,14,.02); b.parent=r; g=rbox('g',w+.02,h+.02,.004,.115,dark,14,.001); g.parent=r; g.location=(0,0,t/2+.001)
    # экран со скруглением
    f=rbox('s',w-.012,h-.012,.002,.10,emis('s',img=img,s=1.0),14,.0003); f.parent=r; f.location=(0,0,t/2+.004)
    me=f.data; uv=me.uv_layers.new() if not me.uv_layers else me.uv_layers[0]
    for lp in me.loops: c=me.vertices[lp.vertex_index].co; uv.data[lp.index].uv=(c.x/(w-.012)+.5,c.y/(h-.012)+.5)
    return r
def key(kind='std'):
    area((-2.6,-2.6,3.4),(0,0,0),260,1.8,'#ffffff'); area((3.2,-1.2,1.6),(0,0,.1),180,1.2,'#cfeef2'); area((1.8,3.0,1.6),(0,0,0),420,1.6,'#b8e026'); area((-3,2.4,.4),(0,0,0),260,1.4,'#5fc7c4'); area((0,-3,-2.2),(0,0,0),90,1.6,'#b8e026')
CAMV=((0,-5.2,1.1),(0,0,0),70)
if which=='r1':   # прототип
    p=phone(tex('s-home')); p.rotation_euler=(R(78),R(-14),R(24)); CAMV=((0,-5.2,1.1),(0,0,.06),84)
    for i,(x,y,z,s,a,b) in enumerate(((-.78,-.1,.55,.34,70,-20),(.80,-.3,.62,.30,80,25),(-.82,-.45,-.38,.26,65,-30),(.78,-.35,-.42,.36,75,18))): t=icontile((0,1,3,4)[i],s); t.location=(x,y,z); t.rotation_euler=(R(a),R(b*.5),R(b))
if which=='r2':   # монеты
    def coin(loc,rot):
        r=link(bpy.data.objects.new('c',None)); H=.13;Rr=.62
        c=lathe('c',[(0,-H/2),(Rr*.80,-H/2),(Rr*.84,-H/2+.0),(Rr*.86,-H/2-.012),(Rr*.96,-H/2-.012),(Rr,-H/2+.02),(Rr,H/2-.02),(Rr*.96,H/2+.012),(Rr*.86,H/2+.012),(Rr*.84,H/2),(Rr*.8,H/2),(0,H/2)],gold); c.parent=r
        for sx,sy,oy in ((.44,.13,0),(.13,.156,.142),(.13,.156,-.142)): b=rbox('x',sx,sy,.05,.02,gold,8,.008); b.parent=r; b.location=(0,oy,H/2+.01)
        r.location=loc; r.rotation_euler=[R(a) for a in rot]
    rn=random.Random(2)
    for i in range(5): coin((-.22+rn.uniform(-.05,.05),rn.uniform(-.04,.04),-.86+i*.15),(rn.uniform(-2,2),rn.uniform(-2,2),rn.uniform(0,90)))
    for i in range(2): coin((.62+rn.uniform(-.04,.04),-.42,-.86+i*.15),(0,0,i*35))
    coin((.22,-.25,.52),(66,-18,20))
if which=='r3':   # ракета
    r=link(bpy.data.objects.new('rk',None))
    pr=[(0,1.12),(.05,1.08),(.14,.93),(.235,.70),(.30,.42),(.325,.12),(.315,-.18),(.27,-.45),(.215,-.60)]
    from mathutils import interpolate
    pts=interpolate.poly_3d_calc if False else None
    fine=[]
    for a,b in zip(pr,pr[1:]):
        for k in range(6): u=k/6; fine.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))
    fine.append(pr[-1])
    # сглаживание профиля
    for _ in range(6): fine=[fine[0]]+[((fine[i-1][0]+2*fine[i][0]+fine[i+1][0])/4,(fine[i-1][1]+2*fine[i][1]+fine[i+1][1])/4) for i in range(1,len(fine)-1)]+[fine[-1]]
    wh=mat('wh','#e8eef0',.25,.1,Coat_Weight=.8,Coat_Roughness=.08)
    top=[p for p in fine if p[1]>.62]; bod=[p for p in fine if p[1]<=.66]
    lathe('nose',[(a*1.008,b) for a,b in top],lime).parent=r; lathe('body',bod,wh).parent=r
    n=lathe('noz',[(.17,-.58),(.20,-.62),(.24,-.76),(.21,-.76),(.0,-.62)],dark); n.parent=r
    for z in (.30,): 
        t=lathe('win',[(0,0),(.115,0),(.15,.0),(.165,.02),(.165,.05),(.13,.06),(.115,.035),(0,.035)],met); t.parent=r; t.location=(0,-.27,z); t.rotation_euler=(R(90),0,0)
        g=lathe('wg',[(.116,0),(.08,.03),(0,.042)],emis('w','#9fdad8',s=1.2)); g.parent=r; g.location=(0,-.31,z); g.rotation_euler=(R(90),0,0)
    lathe('ring',[(.324,-.14),(.345,-.15),(.345,-.23),(.318,-.24)],lime).parent=r
    for k in range(3):
        a=k*2*math.pi/3-math.pi/2+.5; bm=bmesh.new(); pf=[(.26,-.12),(.36,-.22),(.56,-.52),(.60,-.86),(.52,-.80),(.40,-.66),(.24,-.56)]
        v=[bm.verts.new((x,-.028,z)) for x,z in pf]; f=bm.faces.new(v); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[x for x in e['geom'] if isinstance(x,bmesh.types.BMVert)],vec=(0,.056,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        me=bpy.data.meshes.new('fin'); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new('fin',me)); me.materials.append(lime); m=o.modifiers.new('b','BEVEL'); m.width=.024; m.segments=5; o.rotation_euler=(0,0,a); o.parent=r
        for p in me.polygons: p.use_smooth=True
    CAMV=((0,-5.2,1.1),(0,0,.03),76); fl=lathe('fl',[(.0,-1.55),(.05,-1.38),(.12,-1.12),(.17,-.92),(.15,-.74),(0,-.7)],emis('fl','#c9f03a',s=5)); fl.parent=r; f2=lathe('f2',[(0,-1.25),(.05,-1.08),(.09,-.92),(.07,-.74),(0,-.7)],emis('f2','#fbffe6',s=16)); f2.parent=r; f2.location=(0,-.10,0)
    r.rotation_euler=(R(10),R(28),0); r.location=(-.05,0,.12); r.scale=(.86,)*3
if which=='r4':   # открытая мастерская
    W,D,H=1.25,.95,.62
    for loc,sz in (((0,0,-.30),(W,D,.05)),((0,-D/2,0),(W,.05,H)),((0,D/2,0),(W,.05,H)),((-W/2,0,0),(.05,D,H)),((W/2,0,0),(.05,D,H))):
        o=rbox('bx',sz[0],sz[1],sz[2],.012,gl,4,.012); o.location=(loc[0],loc[1],loc[2]-.45)
    for y,s in ((-D/2,-1),(D/2,1)): o=rbox('fp',W+.02,.42,.035,.012,gl,4,.01); o.location=(0,y+s*.17,-.45+H/2-.10+(.02)); o.rotation_euler=(R(-s*38),0,0)
    for x,s in ((-W/2,-1),(W/2,1)): o=rbox('fp',.42,D,.035,.012,gl,4,.01); o.location=(x+s*.17,0,-.45+H/2-.10); o.rotation_euler=(0,R(s*38),0)
    st=rbox('st',.16,.004,H,.003,lime); st.location=(0,-D/2-.027,-.45)
    e=plane('in',W*.9,D*.9,emis('in','#b8e026',s=5)); e.location=(0,0,-.55)
    for i,(k,x,y,z,s,a,b,c) in enumerate(((0,-.42,-.12,.18,.36,70,-14,-20),(1,.30,-.18,.30,.40,74,10,16),(5,-.02,.10,.62,.30,80,-10,-8),(8,-.62,.0,.72,.26,72,20,-26),(4,.66,.02,.82,.30,78,-16,24),(13,.14,-.05,1.02,.26,84,12,6),(3,-.26,.02,1.10,.24,76,-22,-14),(17,.02,-.30,-.06,.28,64,20,10))):
        t=icontile(k,s); t.location=(x,y,z-.12); t.rotation_euler=(R(a),R(b),R(c))
    CAMV=((0,-5.2,1.9),(0,0,.06),64)
if which=='tab':  # планшет автора и стилус
    w,h=1.40,1.0; T=link(bpy.data.objects.new('T',None)); b=rbox('b',w+.09,h+.09,.05,.075,met,14,.014); b.parent=T; g=rbox('g',w+.075,h+.075,.004,.07,dark,14,.001); g.parent=T; g.location=(0,0,.026)
    f=rbox('s',w,h,.002,.035,emis('s',img=tex('g-studio'),s=1.0),12,.0003); f.parent=T; f.location=(0,0,.0295); me=f.data; uv=me.uv_layers.new() if not me.uv_layers else me.uv_layers[0]
    for lp in me.loops: c=me.vertices[lp.vertex_index].co; uv.data[lp.index].uv=(c.x/w+.5,c.y/h+.5)
    T.rotation_euler=(R(4),0,R(9))
    wh=mat('wh','#eef2f3',.3,0,Coat_Weight=.5); sr=.017
    P=lathe('pen',[(0,0),(.002,.002),(.0045,.022),(sr*.93,.105),(sr,.125),(sr,1.02),(sr*.9,1.05),(0,1.058)],wh,64); rg=lathe('rg',[(sr*1.01,.96),(sr*1.03,.962),(sr*1.03,.975),(sr*1.01,.977)],met); rg.parent=P; tp=lathe('tp',[(0,-.0006),(.0032,.001),(.0056,.025),(.0052,.027)],dark); tp.parent=P
    bt=rbox('bt',.012,.10,.006,.005,mat('bt','#9aa4a8',.3),5,.002); bt.parent=P; bt.rotation_euler=(R(90),0,0); bt.location=(0,-sr,.26)
    tip=V((.20,-.10,.052)); P.location=tip; d=V((.62,-.36,.66)); P.rotation_mode='QUATERNION'; P.rotation_quaternion=d.to_track_quat('Z','Y')
    CAMV=((-.12,-2.35,2.35),(.06,-.03,.04),64)
key()
if which=='tab': S.objects  # свет тот же
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.034,1)
S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
a,b,l=CAMV; cam(a,b,l,16,b)
W,H,sp={'p':(420,420,16),'f':(1200,1200,72)}[q]
if which=='tab': H=int(W*.82)
render(out,W,H,sp)
