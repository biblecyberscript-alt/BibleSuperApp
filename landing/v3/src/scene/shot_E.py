# Большая творческая студия: ряды столов, люди за мониторами
for n in ('table','leg','lap'):
    o=bpy.data.objects.get(n)
    if o: bpy.data.objects.remove(o)
for k,v in dict(d1=('o1',1.82,'#2c4453',(.022,.014,.010),.045,0),d2=('o3',1.80,'#4a3a2c',(.06,.03,.018),.07,0),d3=('o5',1.80,'#33402f',(.35,.33,.30),.09,0),d4=('gamer',1.76,'#1d2225',(.012,.009,.008),.04,0),d5=('beanie',1.78,'#5a4b63',(.015,.010,.008),.05,0),d6=('blond',1.84,'#6e6247',(.33,.19,.08),.07,0),d7=('rust',1.70,'#7c3b52',(.012,.007,.005),.06,.008),d8=('cream',1.70,'#31606a',(.030,.014,.008),.22,0)).items(): PPL[k]=v; JE[k]='#222a30'
wood=mat('desk','#33291f',.5); stl=mat('st','#0d0f10',.35,1); pap=mat('paper','#cfcabb',.85)
imgs=['bible','game']
def lean_to(p,to,deg):
    e=V(to)-p.pos('Hips'); e.z=0; e.normalize(); p.lean(V((0,0,1)).cross(e),deg)
def station(n,x,y,deg,img,kind='mon'):
    R=Matrix.Translation((x,y,0))@Matrix.Rotation(math.radians(deg),4,'Z')
    d=rbox('desk',1.5,.75,.035,.015,wood); d.matrix_world=R@Matrix.Translation((0,0,TZ-.0175))
    for sx in (-.68,.68): l=cyl('l',.02,.7,stl,12); l.matrix_world=R@Matrix.Translation((sx,.0,.36))
    if kind=='mon':
        m=rbox('mon',.62,.37,.02,.012,stl); m.matrix_world=R@Matrix.Translation((0,-.12,TZ+.36))@Matrix.Rotation(math.radians(-90),4,'X')
        s_=plane('ms',.60,.35,emis('ms',img=img,s=1.5)); s_.matrix_world=R@Matrix.Translation((0,-.105,TZ+.36))@Matrix.Rotation(math.radians(90),4,'X')@Matrix.Rotation(math.pi,4,'Y')
        st=cyl('st',.02,.2,stl,16); st.matrix_world=R@Matrix.Translation((0,-.14,TZ+.1)); area(R@V((0,-.08,TZ+.36)),R@V((0,.6,1.2)),3.2,.4,'#cfe3e8')
    else:
        t=rbox('tb',.42,.30,.012,.012,stl); T=R@Matrix.Translation((0,.10,TZ+.06))@Matrix.Rotation(math.radians(-18),4,'X')@Matrix.Rotation(math.pi,4,'Z'); t.matrix_world=T; s_=plane('ms',.40,.28,emis('ms',img=img,s=1.5)); s_.matrix_world=T@Matrix.Translation((0,0,.008)); area(R@V((0,.12,TZ+.12)),R@V((0,.5,1.3)),2.2,.3,'#cfe3e8')
    for i in range(3): a=plane('pp',.21,.29,pap); a.matrix_world=R@Matrix.Translation((.45+.03*i,.0+.05*i,TZ+.001+i*.0008))@Matrix.Rotation(i*.4,4,'Z')
    p=person(n,x,y,deg); w=R@V((0,.62,0)); p.root.location.x+=w.x-p.pos('Hips').x; p.root.location.y+=w.y-p.pos('Hips').y; p.up()
    lean_to(p,(x,y,0),9); p.look(R@V((0,-.05,TZ+(.34 if kind=='mon' else .05))),neck=.5)
    f=(R.to_3x3()@V((0,-1,0))); r=R.to_3x3()@V((-1,0,0))
    for s_,sg in (('Right',1),('Left',-1)):
        p.arm_ik(s_,R@V((-sg*.13,.22,TZ+.055)),R@V((-sg*.42,.55,.80)),f-r*sg*.15,V((0,0,-1))); p.curl(s_,18)
    p.face(mouthSmile=.35); return p
I=os.environ.get('IMGS','/tmp/b3/tex/bible.png').split(',')
g=lambda i:I[i%len(I)]
station('d8',-1.25,-.9,200,g(0),'tab'); station('d1',.55,-.55,170,g(1)); station('d7',2.05,-.2,165,g(2),'tab')
station('d3',-2.2,1.05,195,g(3)); station('d6',-.45,1.15,182,g(4)); station('d4',1.25,1.35,175,g(5)); 
station('d2',-3.3,2.6,195,g(0)) ; station('d5',-1.3,2.75,185,g(2)); station('teal',.6,2.85,178,g(1)); station('beanie',2.5,2.6,170,g(4))
wo=[o for o in bpy.data.objects if o.name in('w',)]
for o in list(bpy.data.objects):
    if o.name.split('.')[0] in('sh','bk','w'): o.location.y+=2.2
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=(.012,.019,.021,1)
for x,y in ((-1.4,-.4),(1.1,-.1),(-1.6,1.6),(.9,1.9),(-2.4,3.1),(2.4,2.6)):
    bpy.ops.mesh.primitive_cone_add(radius1=.20,radius2=.05,depth=.16,location=(x,y,2.12),end_fill_type='NOTHING'); bpy.context.object.data.materials.append(stl); area((x,y,2.05),(x,y,0),34,.22,'#ffc98a',spread=130)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=(x,y,2.06)); bpy.context.object.data.materials.append(warm); c_=cyl('cord',.004,1.2,stl,8,.001); c_.location=(x,y,2.8)
area((3.6,0,2.4),(0,1,1),60,.8,'#c6e848',spread=90); area((-3.6,-1.5,2.4),(0,1,1),40,1.2,'#9fc4d6')
CAMS=[((.1,-4.1,2.05),(-.25,.9,.95),33,4,(0,.2,1.1))]
