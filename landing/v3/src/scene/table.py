import sys,os; sys.path.insert(0,'/tmp/b3'); from lib import *; import lib
# запуск: table.py сцена(A|B|C) качество(p|f) выход
shot,q,out=sys.argv[1:4]; HAIR=(q in 'msf') or os.environ.get('HAIR')
S=reset(); lib.S=S; V=Vector
TZ=.74
# ---- комната
wall=mat('wall','#1b272c',.8); fl=mat('floor','#11181b',.45); bump(wall,30,.3,.004)
w=plane('w',9,4,wall); w.rotation_euler=(math.radians(90),0,0); w.location=(0,3.4,1.6)
f=plane('f',9,9,fl)
tb=mat('table','#23292b',.34,Coat_Weight=.25,Coat_Roughness=.2); bump(tb,60,.06,.0006)
t=cyl('table',.82,.035,tb); t.location=(0,0,TZ-.0175)
l=cyl('leg',.05,.7,mat('leg','#0c0f10',.4,1)); l.location=(0,0,.35)
# фон: полка, лампы, растения — вне фокуса
rng=random.Random(4)
shelf=mat('shelf','#2a2019',.6)
for z in (1.05,1.5,1.95):
    for sx in (-1,1):
        b=rbox('sh',1.5,.28,.03,.005,shelf); b.location=(sx*2.0,3.15,z)
        x=sx*2.0-.7
        while x<sx*2.0+.62:
            wd=rng.uniform(.02,.055); hh=rng.uniform(.17,.3)
            if rng.random()<.78:
                bk=rbox('bk',wd,.18,hh,.003,mat('b',rng.choice(['#6b2f22','#24424a','#8a7a55','#39464b','#1c2a30','#59651d','#a89f8a']),.7),2); bk.location=(x+wd/2,3.12,z+.015+hh/2)
            x+=wd+.004
warm=emis('warm','#ffb765',s=26)
for x,y,z,r in ((-2.55,2.9,1.72,.045),(2.5,2.95,1.27,.05),(-1.05,3.1,2.2,.035),(1.15,3.1,2.25,.035)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z)); bpy.context.object.data.materials.append(warm)
# ---- ноутбук
alu=mat('alu','#8d9496',.32,1); blk=mat('blk','#0a0c0d',.25); key=mat('key','#0d1011',.55)
def laptop(x,y,deg,open_=108):
    r=link(bpy.data.objects.new('lap',None)); W,D=.42,.285
    b=rbox('base',W,D,.0125,.013,alu,8,.003); b.parent=r; b.location=(0,0,.0075)
    kb=rbox('kb',W*.8,.115,.001,.004,blk); kb.parent=r; kb.location=(0,.052,.0140)
    for ro in range(5):
        for c in range(14):
            k=rbox('k',W*.8/14*.86,.0172,.0016,.002,key,3,.0005); k.parent=r; k.location=((c-6.5)*W*.8/14,.092-ro*.0205,.0152)
    tp=rbox('tp',.15,.092,.0006,.006,mat('tp','#7f8688',.25,1)); tp.parent=r; tp.location=(0,-.075,.0139)
    h=link(bpy.data.objects.new('hinge',None)); h.parent=r; h.location=(0,D/2-.004,.013); h.rotation_euler=(math.radians(open_-90),0,0)   # крышка вдоль +Z
    # крышка
    ld=rbox('lid',W,.275,.0055,.012,alu,8,.002); ld.parent=h; ld.rotation_euler=(math.radians(90),0,0); ld.location=(0,.003,.1375)
    bz=rbox('bez',W-.004,.271,.0008,.011,blk,8,.0003); bz.parent=h; bz.rotation_euler=(math.radians(90),0,0); bz.location=(0,-.0002,.1375)
    sc=plane('screen',W-.016,.259,emis('scr','#10191d',s=1.0)); sc.parent=h; sc.rotation_euler=(math.radians(90),0,0); sc.location=(0,-.0011,.1395)
    r.location=(x,y,TZ); r.rotation_euler=(0,0,math.radians(deg)); return r,sc
def slab(sx,sy,m,img,s,r):  # планшет/телефон: лицом к +Z
    root=link(bpy.data.objects.new('slab',None)); b=rbox('body',sx,sy,.0075,r,m,8,.002); b.parent=root
    g=rbox('glass',sx-.002,sy-.002,.0006,r-.001,blk,8,.0002); g.parent=root; g.location=(0,0,.0039)
    p=plane('disp',sx-.012,sy-.012,emis('disp',img=img,s=s)); p.parent=root; p.location=(0,0,.0044); return root
def orient(o,loc,normal,up):
    n=V(normal).normalized(); u=V(up); u=(u-n*u.dot(n)).normalized(); x=u.cross(n); M=Matrix((x,u,n)).transposed().to_4x4(); M.translation=V(loc); o.matrix_world=M; bpy.context.view_layer.update(); return x,u,n
# ---- люди
PPL=dict(cream=('cream',1.70,'#d9cfbb',(.030,.014,.008),.22,0),rust=('rust',1.70,'#9c4523',(.012,.007,.005),.06,.008),blond=('blond',1.82,'#25344e',(.33,.19,.08),.07,0),
 lime=('o2',1.78,'#9cc71c',(.085,.042,.022),.075,0),beanie=('beanie',1.78,'#6b7479',(.015,.010,.008),.05,0),teal=('teal',1.66,'#17595d',(.010,.007,.006),.14,0))
P={}
JE=dict(cream='#2b3f58',rust='#1f262b',blond='#3a4048',lime='#26364b',beanie='#1b1f22',teal='#2f3437')
def person(n,x,y,deg,z=-.42):
    f_,h,c,hc,ln,cu=PPL[n]; p=Man(f_,h); p.name=n; p.place(x,y,deg,0); dress(p,c,jeans=JE[n])
    hip=p.pos('Hips').z; p.root.location.z+=(.50-hip); 
    d=V((x,y,0))-V((p.pos('Hips').x,p.pos('Hips').y,0)); p.root.location.x+=d.x; p.root.location.y+=d.y; p.up(); P[n]=p; return p
exec(open(f'/tmp/b3/shot_{shot}.py').read())
if HAIR:
    for n,p in P.items():
        f_,h,c,hc,ln,cu=PPL[n]; hairstrands(p,45000 if q=='f' else 25000,length=ln,color=hc,curl=cu,seg=8)
if os.environ.get('SAVE'): bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/b3/{shot}.blend')
W,H,SP={'t':(320,180,4),'s':(1216,684,22),'p':(800,450,10),'m':(1280,720,40),'f':(1920,1080,96)}[q]
if os.environ.get('DUMP'):
    from bpy_extras.object_utils import world_to_camera_view as wc
    sc=bpy.data.objects.get('screen'); S.render.resolution_x=W;S.render.resolution_y=H; print('SCREEN',[[round(c,4) for c in wc(S,S.camera,sc.matrix_world@v.co)][:2] for v in sc.data.vertices])
CAMS=globals().get('CAMS')
if os.environ.get('SEQ'):
    import json
    from bpy_extras.object_utils import world_to_camera_view as wc
    FR=[int(x) for x in os.environ['SEQ'].split(',')]; K=KEYS
    def cr(t):
        # Эрмит по времени ключей
        i=max(0,min(len(K)-2,sum(1 for k in K if k[0]<=t)-1)); k0,k1=K[i],K[i+1]; u=(t-k0[0])/(k1[0]-k0[0]); dt=k1[0]-k0[0]
        def val(j,g):
            def m(q):
                if q==0 or q==len(K)-1: return V((0,0,0)) if g(K[q]).__class__ is V else 0
                return (g(K[q+1])-g(K[q-1]))/(K[q+1][0]-K[q-1][0])
            h=u; p0,p1=g(k0),g(k1); m0,m1=m(i)*dt,m(i+1)*dt
            return p0*(2*h**3-3*h**2+1)+m0*(h**3-2*h**2+h)+p1*(-2*h**3+3*h**2)+m1*(h**3-h**2)
        return val(0,lambda k:V(k[1])),val(1,lambda k:V(k[2])),val(2,lambda k:float(k[3]))
    co=cam(K[0][1],K[0][2],K[0][3],float(os.environ.get('FST','6')),K[0][2]); sc=bpy.data.objects['screen']; R=json.load(open(out+'.json')) if os.path.exists(out+'.json') else {}
    S.render.use_persistent_data=True; S.render.resolution_x=W; S.render.resolution_y=H
    for fr in FR:
        l,to,ln=cr(fr); co.location=l; co.rotation_euler=(to-l).to_track_quat('-Z','Y').to_euler(); co.data.lens=ln; fo=V(FOC) if FOC else sc.matrix_world.translation; co.data.dof.focus_distance=(fo-l).length; bpy.context.view_layer.update()
        R[str(fr)]=[[round(c,5) for c in wc(S,co,sc.matrix_world@v.co)][:2] for v in sc.data.vertices]
        if not os.environ.get('DRY'): render(f'{out}_{fr:03d}.png',W,H,SP)
        json.dump(R,open(out+'.json','w'))
elif CAMS:
    for i,(a,b,ln,fs,fo) in enumerate(CAMS):
        if os.environ.get('CAM') and str(i) not in os.environ['CAM']: continue
        cam(a,b,ln,fs,fo); render(out.replace('.png',f'{i}.png'),W,H,SP)
else: render(out,W,H,SP)
