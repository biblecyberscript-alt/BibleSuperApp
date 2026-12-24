# Основатель за столом разработчика: справа место под текст
for n in ('table','leg','lap'):
    o=bpy.data.objects.get(n)
    if o: bpy.data.objects.remove(o)
wood=mat('desk','#3a2a20',.5); bump(wood,40,.1,.001)
d=rbox('desk',2.0,.85,.035,.02,wood); d.location=(0,0,TZ-.0175)
PPL['man']=('o1',1.84,'#2c3a44',(.022,.014,.010),.045,0); JE['man']='#1d2328'
lp,scr=laptop(-.10,-.02,172,112); scr.data.materials[0]=emis('scr2',img='/tmp/b3/tex/design.png',s=.9)
m=person('man',-.02,.66,0)
def lean_to(p,to,deg):
    e=V(to)-p.pos('Hips'); e.z=0; e.normalize(); p.lean(V((0,0,1)).cross(e),deg)
lean_to(m,(0,0,0),8); m.look((-.06,-.0,.93),neck=.5)
m.arm_ik('Right',(-.20,.16,TZ+.055),(-.42,.52,.80),(.12,-1,-.12),(0,0,-1)); m.curl('Right',16); m.arm_ik('Left',(.03,.15,TZ+.055),(.30,.52,.80),(-.14,-1,-.12),(0,0,-1)); m.curl('Left',16)
m.face(mouthSmile=.42,browInnerUp=.12)
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; S.world.node_tree.nodes['Background'].inputs[0].default_value=(.010,.016,.018,1)
# лампа
stl=mat('st','#0d0f10',.35,1); bpy.ops.mesh.primitive_cone_add(radius1=.10,radius2=.045,depth=.13,location=(.66,.22,1.20),end_fill_type='NOTHING',rotation=(0,math.radians(28),0)); hd=bpy.context.object; hd.data.materials.append(stl); so=hd.modifiers.new('s','SOLIDIFY'); so.thickness=.003
bl=bpy.ops.mesh.primitive_uv_sphere_add(radius=.032,location=(.645,.22,1.175)); bpy.context.object.data.materials.append(emis('bulb','#ffc27a',s=30))
p1=cyl('p1',.007,.44,stl,edge=.001); p1.location=(.76,.24,.98); p1.rotation_euler=(0,math.radians(12),0); p2=cyl('p2',.075,.018,stl); p2.location=(.80,.24,TZ+.009)
area((.64,.22,1.14),(.25,.2,TZ),26,.09,'#ffc27a')
# эскизы экранов и кружка, телефон
pap=mat('paper','#d8d6cc',.85); ink=mat('ink','#39434a',.8)
for i,(x,y,r) in enumerate(((.40,-.16,14),(.52,-.05,-8),(-.62,-.10,-16))):
    a=plane('pap',.21,.297,pap); a.location=(x,y,TZ+.001+i*.0006); a.rotation_euler=(0,0,math.radians(r))
    for k in range(3):
        f_=plane('i',.045,.09,ink); f_.parent=a; f_.location=(-.065+k*.065,.03,.0004); g_=plane('i',.041,.086,pap); g_.parent=a; g_.location=(-.065+k*.065,.03,.0007)
        for z in range(3): h_=plane('i',.028,.004,ink); h_.parent=a; h_.location=(-.065+k*.065,.05-z*.02,.001)
        h_=plane('i',.05,.0025,ink); h_.parent=a; h_.location=(-.06+k*.06,-.05,.0004)
ph=slab(.076,.16,blk,'/tmp/b3/tex/bible.png',1,.012); orient(ph,(.24,-.26,TZ+.005),(0,0,1),(-.25,1,0))
mg=cyl('mug',.041,.095,mat('mug','#a9cf2a',.35)); mg.location=(-.50,.12,TZ+.0475)
area((-.9,-1.5,2.1),(0,.6,1.1),34,.9,'#ffe6c8',spread=120); area((-1.6,1.9,1.9),(0,.6,1.1),24,.4,'#c6e848',spread=70); area((1.9,1.9,1.9),(0,.6,1.1),12,.4,'#9fc4d6',spread=70); area((0,1.9,2.9),(0,3.4,1.2),90,2.4,'#3f7484')
CAMS=[((.62,-1.30,1.36),(.16,.40,1.04),38,2.4,(-.02,.5,1.2)),((-.10,-1.15,1.42),(-.02,.6,1.18),55,2.4,(-.02,.5,1.2))]
