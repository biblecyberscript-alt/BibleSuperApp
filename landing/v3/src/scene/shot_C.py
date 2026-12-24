# Диван: MODE=phone (миссия) или book (финал)
MODE=os.environ.get('MODE','phone')
for n in ('table','leg','lap'):
    o=bpy.data.objects.get(n)
    if o: bpy.data.objects.remove(o)
sm=mat('sofa','#2b3a40',.9,Sheen_Weight=.5); bump(sm,900,.5,.001); folds(sm,.004)
def cush(x,y,z,sx,sy,sz,r=.06,rx=0):
    o=rbox('c',sx,sy,sz,r,sm,10,.05); o.location=(x,y,z); o.rotation_euler=(math.radians(rx),0,0); o.modifiers['b'].segments=8; o.modifiers['b'].width=min(sz*.45,.055); return o
cush(0,.05,.16,2.7,.95,.26)
for x in (-.82,0,.82): cush(x,-.02,.36,.815,.82,.17); cush(x,.40,.68,.815,.60,.20,.08,78)
for x in (-1.36,1.36): cush(x,.02,.36,.24,.98,.50,.08)
cush(0,.56,.50,2.7,.20,.72)
rug=rbox('rug',3.6,2.2,.02,.05,mat('rug','#39443f',.95)); rug.location=(0,-.9,.01); bump(rug.data.materials[0],300,1,.01)
def lean_to(p,to,deg):
    d=V(to)-p.pos('Hips'); d.z=0; d.normalize(); ax=V((0,0,1)).cross(d); p.lean(ax,deg)
def seat(n,x,y=.02,deg=0,dz=0):
    p=person(n,x,y,deg); p.root.location.z+=.02+dz; p.up(); return p
def lap_arms(p,at=None,side=None):
    f,u=p.fwd('Hips'); f=V((f.x,f.y,0)).normalized(); r=f.cross(V((0,0,1))); h=p.pos('Hips')
    for s_,sg in (('Right',1),('Left',-1)):
        wr=h+f*.40+r*sg*.13+V((0,0,.16)); p.arm_ik(s_,wr,p.pos(s_+'ForeArm')+r*sg*.2+V((0,0,-.2)),(f-r*sg*.3+V((0,0,-.25))),V((0,0,-1))); p.curl(s_,16)
def point(n,side,at,back=.17):
    b=P[n]; s_=b.pos(side+'Arm'); d=(V(at)-s_).normalized(); w=V(at)-d*back; b.arm_ik(side,w,b.pos(side+'ForeArm')+V((0,0,-.3)),d,V((0,0,-1))); b.curl(side,(60,80,50),('Middle','Ring','Pinky'),thumb=25)
PH=V((0,-.44,.80)) if MODE=='phone' else V((0,-.34,.74))
a=seat('lime',0); lean_to(a,(0,-1,.8),10); a.look(PH,neck=.6)
if MODE=='phone':
    ph=slab(.078,.168,blk,'/tmp/b3/tex/bible.png',2.2,.012); px,pu,pn=orient(ph,PH,(0,.62,.75),(0,.6,.7)); ph.children[2].name='screen'
    a.arm_ik('Right',PH-pu*.10-pn*.035-px*-.06,a.pos('RightForeArm')+V((-.12,0,-.25)),(pu*1+px*-.3),pn); a.curl('Right',(20,45,35),thumb=6)
    a.arm_ik('Left',PH-pu*.10-pn*.035-px*.06,a.pos('LeftForeArm')+V((.12,0,-.25)),(pu*1+px*.3),pn); a.curl('Left',(20,45,35),thumb=6)
else:
    # раскрытая Библия на коленях
    pg=mat('page','#efe6d2',.8); cv=mat('cover','#2a1a12',.55); bk=link(bpy.data.objects.new('book',None))
    import bmesh
    for sg in (-1,1):
        bm=bmesh.new(); NX=24; rows=[]
        for i in range(NX+1):
            u=i/NX; x=sg*(u*.15); z=.030*math.sin(min(1,u*2.2)*math.pi/2)*(1-.45*u)+.004; rows.append([bm.verts.new((x,y_,z)) for y_ in (-.115,.115)])
        for i in range(NX): bm.faces.new((rows[i][0],rows[i+1][0],rows[i+1][1],rows[i][1]) if sg>0 else (rows[i+1][0],rows[i][0],rows[i][1],rows[i+1][1]))
        uvl=bm.loops.layers.uv.new()
        me=bpy.data.meshes.new('pg'); bm.to_mesh(me); 
        for f_ in me.polygons: f_.use_smooth=True
        me.materials.append(pg); o=link(bpy.data.objects.new('pg',me)); o.parent=bk; so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; so.offset=-1
        c_=rbox('cv',.158,.24,.004,.006,cv); c_.parent=bk; c_.location=(sg*.079,0,-.012)
    # строки текста на страницах
    t=pg.node_tree; b_=t.nodes['Principled BSDF']; tc=t.nodes.new('ShaderNodeTexCoord'); se=t.nodes.new('ShaderNodeSeparateXYZ'); w_=t.nodes.new('ShaderNodeTexWave'); w_.bands_direction='Y'; w_.inputs['Scale'].default_value=36; w_.inputs['Distortion'].default_value=.0
    nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=260; mx=t.nodes.new('ShaderNodeMath'); mx.operation='MULTIPLY'; gt=t.nodes.new('ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=.36
    t.links.new(tc.outputs['Object'],w_.inputs['Vector']); t.links.new(tc.outputs['Object'],nz.inputs['Vector']); t.links.new(w_.outputs[1],mx.inputs[0]); t.links.new(nz.outputs[0],mx.inputs[1]); t.links.new(mx.outputs[0],gt.inputs[0])
    mi=t.nodes.new('ShaderNodeMix'); mi.data_type='RGBA'; mi.inputs[6].default_value=col('#efe6d2'); mi.inputs[7].default_value=col('#8c8474'); t.links.new(gt.outputs[0],mi.inputs[0]); t.links.new(mi.outputs[2],b_.inputs['Base Color'])
    px,pu,pn=orient(bk,PH,(0,.12,1),(0,-1,.1)); px,pu,pn=orient(bk,PH,(0,.45,.9),(0,.9,-.45))
    a.arm_ik('Right',PH+V((-.17,.03,-.03)),a.pos('RightForeArm')+V((-.15,0,-.2)),(.35,-.9,.1),(.3,0,1)); a.curl('Right',(15,30,20),thumb=10)
    a.arm_ik('Left',PH+V((.17,.03,-.03)),a.pos('LeftForeArm')+V((.15,0,-.2)),(-.35,-.9,.1),(-.3,0,1)); a.curl('Left',(15,30,20),thumb=10)
a=seat('cream',-.46,-.02,14); lean_to(a,PH,15); lap_arms(a); a.look(PH); 
a=seat('rust',-.92,-.04,24); lean_to(a,PH,22); lap_arms(a); a.look(PH)
a=seat('beanie',.47,-.02,-14); lean_to(a,PH,15); lap_arms(a); a.look(PH)
a=seat('teal',.93,-.04,-24); lean_to(a,PH,22); lap_arms(a); a.look(PH); trim(a,.02)
a=seat('blond',.30,.86,4,.38); lean_to(a,PH,30); a.look(PH)
b=a; b.arm_ik('Right',(.02,.60,1.10),b.pos('RightForeArm')+V((-.2,0,-.2)),(-.6,-.6,-.2),(0,0,-1)); b.curl('Right',14); b.arm_ik('Left',(.66,.60,1.10),b.pos('LeftForeArm')+V((.2,0,-.2)),(-.5,-.7,-.2),(0,0,-1)); b.curl('Left',14)
if MODE=='phone': point('cream','Left',PH+V((-.10,-.02,.03))); point('teal','Right',PH+V((.16,.0,.05)))
else: point('beanie','Right',PH+V((.09,.02,.06)),.15)
for n,k in dict(lime=.6,cream=.7,rust=.8,blond=.7,beanie=.6,teal=.85).items(): P[n].face(mouthSmile=k,browInnerUp=.35,jawOpen=.15 if n in('rust','teal') and MODE=='phone' else 0)
if q!='p':
    for p in P.values(): pass
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=(.010,.016,.018,1)
if MODE=='phone':
    area((-.4,-2.0,2.7),(0,0,.8),70,1.3,'#ffe6c8',spread=130); area((0,-.42,1.02),(0,.1,1.2),1.6,.16,'#cfe0ea')
    area((-2.6,1.3,2.0),(0,0,1.0),24,.4,'#c6e848',spread=80); area((2.6,1.3,2.0),(0,0,1.0),24,.4,'#c6e848',spread=80); area((0,1.9,2.9),(0,3.4,1.2),110,2.4,'#3f7484')
    CAMS=[((0,-3.0,1.25),(0,0,.90),43,3.2,(0,-.2,1))]
else:
    # торшер
    bpy.ops.mesh.primitive_cone_add(radius1=.24,radius2=.16,depth=.28,location=(-1.85,.55,1.62),end_fill_type='NOTHING'); sh=bpy.context.object; sh.data.materials.append(emis('shade','#ffbe78',s=5)); st=cyl('st',.012,1.5,mat('st','#111',.4,1)) if False else cyl('st',.012,1.5,mat('st','#111111',.4,1)); st.location=(-1.85,.55,.75)
    area((-1.8,.35,1.62),(0,-.1,.8),70,.35,'#ffb46a'); area((.3,-1.9,2.7),(0,0,.8),46,1.3,'#ffe6c8',spread=130)
    area((2.6,1.3,2.0),(0,0,1.0),26,.4,'#c6e848',spread=80); area((0,1.9,2.9),(0,3.4,1.2),110,2.4,'#3f7484')
    CAMS=[((.0,-3.1,1.2),(0,0,.98),38,3.2,(0,-.2,1))]
