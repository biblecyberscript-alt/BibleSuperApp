import bpy,math,sys,random
import numpy as np
from mathutils import Vector,Matrix,Quaternion,Euler
from mathutils.bvhtree import BVHTree
S=None
def reset():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; return S
def col(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(name,color='#888888',rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=col(color); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def emis(name,color=None,img=None,s=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear()
    o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=s
    if img:
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(img); t.links.new(i.outputs[0],e.inputs[0])
    else: e.inputs[0].default_value=col(color)
    t.links.new(e.outputs[0],o.inputs[0]); return m
def bump(m,scale=900,strength=.25,dist=.0006,big=0):
    t=m.node_tree; b=t.nodes['Principled BSDF']; tc=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale
    t.links.new(tc.outputs['Object'],n.inputs['Vector']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=strength; u.inputs['Distance'].default_value=dist
    t.links.new(n.outputs[0],u.inputs['Height'])
    old=b.inputs['Normal'].links
    if old: t.links.new(old[0].from_socket,u.inputs['Normal'])
    t.links.new(u.outputs[0],b.inputs['Normal'])
def link(o): S.collection.objects.link(o); return o
def rbox(name,sx,sy,sz,r,m,seg=6,edge=.0015):
    # скруглённая плита: контур в XY со скруглением r, толщина sz
    import bmesh
    bm=bmesh.new(); pts=[]
    for cx,cy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(seg+1):
            a=math.radians(a0+90*i/seg); pts.append((cx*(sx/2-r)+r*math.cos(a),cy*(sy/2-r)+r*math.sin(a)))
    f=bm.faces.new([bm.verts.new((x,y,-sz/2)) for x,y in pts]); g=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,sz),verts=[v for v in g['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); o=link(bpy.data.objects.new(name,me)); me.materials.append(m)
    b=o.modifiers.new('b','BEVEL'); b.width=min(edge,sz*.45); b.segments=3; b.limit_method='ANGLE'
    for p in me.polygons: p.use_smooth=True
    w=o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def plane(name,sx,sy,m,uvflip=False):
    me=bpy.data.meshes.new(name); me.from_pydata([(-sx/2,-sy/2,0),(sx/2,-sy/2,0),(sx/2,sy/2,0),(-sx/2,sy/2,0)],[],[(0,1,2,3)])
    u=me.uv_layers.new(); 
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=c
    me.materials.append(m); return link(bpy.data.objects.new(name,me))
def cyl(name,r,h,m,seg=96,edge=.004):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=h); me=bpy.data.meshes.new(name); bm.to_mesh(me); me.materials.append(m)
    o=link(bpy.data.objects.new(name,me)); b=o.modifiers.new('b','BEVEL'); b.width=edge; b.segments=4; b.limit_method='ANGLE'
    for p in me.polygons: p.use_smooth=True
    o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def area(loc,to,e,size,c,sy=None,spread=180):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col(c)[:3]; l.spread=math.radians(spread)
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,to,lens,f=2.0,focus=None,sx=0,sy=0,name='cam'):
    c=bpy.data.cameras.new(name); c.lens=lens; c.shift_x=sx; c.shift_y=sy; o=link(bpy.data.objects.new(name,c)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
    S.camera=o; return o

# ---------- люди
class Man:
    def __init__(s,name,h=None):
        before=set(bpy.data.objects); acts=set(bpy.data.actions)
        bpy.ops.import_scene.gltf(filepath=f'/tmp/b3/ch/out/{name}.glb')
        new=[o for o in bpy.data.objects if o not in before]
        for o in new:
            if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
        new=[o for o in bpy.data.objects if o not in before]
        s.name=name; s.arm=[o for o in new if o.type=='ARMATURE'][0]; s.mesh=[o for o in new if o.type=='MESH'][0]
        s.root=link(bpy.data.objects.new(name+'_root',None))
        top=s.arm
        while top.parent: top=top.parent
        top.parent=s.root
        a=[x for x in bpy.data.actions if x not in acts and x.name.startswith('Sit idle')][0]
        s.arm.animation_data_create(); s.arm.animation_data.action=a
        try: s.arm.animation_data.action_slot=a.slots[0]
        except Exception as e: print(e)
        for t in list(s.arm.animation_data.nla_tracks): s.arm.animation_data.nla_tracks.remove(t)
        S.frame_set(1); bpy.context.view_layer.update()
        keep={b.name:b.matrix_basis.copy() for b in s.arm.pose.bones}
        s.arm.animation_data_clear()
        for b in s.arm.pose.bones: b.matrix_basis=keep[b.name]
        if s.mesh.data.shape_keys: s.mesh.data.shape_keys.animation_data_clear()
        s.k=1
        if h:
            z=max(b.tail_local.z for b in s.arm.data.bones); s.k=h/z*1.0; s.root.scale=(s.k,)*3
        s.up()
    def up(s): bpy.context.view_layer.update()
    def place(s,x,y,deg,z=0): s.root.location=(x,y,z); s.root.rotation_euler=(0,0,math.radians(deg)); s.up()
    def P(s,b): return s.arm.pose.bones[b]
    def wm(s,b): return s.arm.matrix_world@s.P(b).matrix
    def pos(s,b): return s.wm(b).to_translation()
    def setw(s,b,m): s.P(b).matrix=s.arm.matrix_world.inverted()@m; s.up()
    def rotw(s,b,q):
        m=s.wm(b); l=m.to_translation(); s.setw(b,Matrix.Translation(l)@q.to_matrix().to_4x4()@Matrix.Translation(-l)@m)
    def fwd(s,b):
        rest=s.arm.data.bones[b].matrix_local; d=s.P(b).matrix@rest.inverted()
        aw=s.arm.matrix_world.to_3x3()
        return (aw@(d.to_3x3()@Vector((0,-1,0)))).normalized(), (aw@(d.to_3x3()@Vector((0,0,1)))).normalized()
    def look(s,to,neck=.45,head=1,tilt=0,eyes=True):
        to=Vector(to)
        for b,w in (('Neck',neck),('Head',head)):
            f,u=s.fwd(b); d=(to-(s.pos('Head')+Vector((0,0,.08*s.k)))).normalized(); q=f.rotation_difference(d); s.rotw(b,Quaternion().slerp(q,w))
        if tilt: f,u=s.fwd('Head'); s.rotw('Head',Quaternion(f,math.radians(tilt)))
        # выровнять макушку вверх
        f,u=s.fwd('Head'); up=Vector((0,0,1)); up=(up-f*up.dot(f)).normalized(); u2=(u-f*u.dot(f)).normalized(); q=u2.rotation_difference(up); s.rotw('Head',Quaternion().slerp(q,.75))
        if tilt: s.rotw('Head',Quaternion(f,math.radians(tilt)))
        if eyes:
            for e in ('LeftEye','RightEye'):
                f,u=s.fwd(e); d=(to-s.pos(e)).normalized(); q=f.rotation_difference(d)
                if q.angle>.5: q=Quaternion().slerp(q,.5/q.angle)
                s.rotw(e,q)
    def lean(s,axis,deg,bones=('Spine','Spine1','Spine2')):
        for b in bones: s.rotw(b,Quaternion(Vector(axis),math.radians(deg/len(bones))))
    def arm_ik(s,side,wrist,elbow,hand=None,palm=None):
        """wrist, elbow — точки мира; hand — направление пальцев, palm — куда смотрит ладонь"""
        A,F,H=(side+x for x in ('Arm','ForeArm','Hand')); wrist=Vector(wrist); elbow=Vector(elbow)
        a=s.pos(A); l1=(s.pos(F)-a).length; l2=(s.pos(H)-s.pos(F)).length
        d=wrist-a; L=min(d.length,(l1+l2)*.995); n=d.normalized(); wrist=a+n*L
        x=(l1*l1-l2*l2+L*L)/(2*L); y=math.sqrt(max(0,l1*l1-x*x)); p=elbow-a; p=(p-n*p.dot(n)).normalized(); E=a+n*x+p*y
        s.rotw(A,(s.pos(F)-s.pos(A)).rotation_difference(E-s.pos(A))); s.rotw(F,(s.pos(H)-s.pos(F)).rotation_difference(wrist-s.pos(F)))
        if hand is not None:
            m=s.pos(side+'HandMiddle1')-s.pos(H); s.rotw(H,m.rotation_difference(Vector(hand)))
            if palm is not None:
                f=(s.pos(side+'HandMiddle1')-s.pos(H)).normalized(); ac=(s.pos(side+'HandIndex1')-s.pos(side+'HandPinky1')).normalized(); pn=f.cross(ac) if side=='Left' else ac.cross(f)
                pn=(pn-f*pn.dot(f)).normalized(); t=Vector(palm); t=(t-f*t.dot(f)).normalized(); ang=math.atan2(pn.cross(t).dot(f),pn.dot(t)); 
                # половину поворота отдать предплечью
                fa=(s.pos(H)-s.pos(F)).normalized(); w=s.wm(H); s.rotw(F,Quaternion(fa,ang*.45)); s.setw(H,w); s.rotw(H,Quaternion(f,ang))
    def curl(s,side,deg,fingers=('Index','Middle','Ring','Pinky'),thumb=None):
        for i,fn in enumerate(fingers):
            for j in (1,2,3):
                b=f'{side}Hand{fn}{j}'; d=(deg[j-1] if isinstance(deg,(tuple,list)) else deg)
                f=(s.pos(f'{side}Hand{fn}{j+1}')-s.pos(b)).normalized(); ac=(s.pos(side+'HandIndex1')-s.pos(side+'HandPinky1')).normalized(); ax=ac if side=='Right' else -ac
                pn=f.cross(ac) if side=='Left' else ac.cross(f); s.rotw(b,Quaternion(f.cross(pn).normalized(),math.radians(d)))
        if thumb:
            for j in (1,2,3):
                b=f'{side}HandThumb{j}'; f=(s.pos(f'{side}HandThumb{j+1}')-s.pos(b)).normalized(); t=(s.pos(side+'HandMiddle1')-s.pos(b)).normalized(); s.rotw(b,Quaternion(f.cross(t).normalized(),math.radians(thumb)))
    def face(s,**k):
        kb=s.mesh.data.shape_keys.key_blocks
        for a,v in k.items():
            for n in ([a] if a in kb else [a+'Left',a+'Right']):
                if n in kb: kb[n].value=v

def dress(p,cloth=None,hide_phone=True,jeans='#20262c',keepmap=False,rough=.85):
    """материалы: кожа с подповерхностным рассеянием, ткань с плетением"""
    me=p.mesh.data
    for i_,m in enumerate(list(me.materials)):
        t=m.node_tree; b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None); n=m.name.split('.')[0]
        if not b: continue
        if n in('Skin','Skin details'):
            b.inputs['Subsurface Weight'].default_value=.35; b.inputs['Subsurface Radius'].default_value=(1,.32,.16); b.inputs['Subsurface Scale'].default_value=.006
            for l in list(b.inputs['Roughness'].links): t.links.remove(l)
            b.inputs['Roughness'].default_value=.46; b.inputs['Specular IOR Level'].default_value=.45
            if n=='Skin': bump(m,1400,.12,.0004)
        if n=='Eyes': b.inputs['Roughness'].default_value=.05; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.02
        if n=='Outfit' and cloth:
            for l in list(b.inputs['Base Color'].links):
                if not keepmap: t.links.remove(l)
            if not keepmap: b.inputs['Base Color'].default_value=col(cloth)
            for l in list(b.inputs['Roughness'].links): t.links.remove(l)
            b.inputs['Roughness'].default_value=rough; b.inputs['Sheen Weight'].default_value=.35; b.inputs['Sheen Roughness'].default_value=.4; bump(m,1100,.5,.0008); folds(m); puff(p,i_); pants(p,i_,jeans)
    if hide_phone:
        import bmesh
        ids={i for i,m in enumerate(me.materials) if m.name.startswith('Phone')}
        # спрятать через маску группы нельзя быстро, поэтому прозрачный материал
        for i in ids:
            m=me.materials[i]; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); tr=t.nodes.new('ShaderNodeBsdfTransparent'); t.links.new(tr.outputs[0],o.inputs[0])

def hairstrands(p,n=45000,length=.09,color=(.10,.05,.028),rad=.00006,off=.006,curl=0,seg=10,rough=.3,seed=1,wave=.002,under=True):
    dg=bpy.context.evaluated_depsgraph_get(); ev=p.mesh.evaluated_get(dg); me=ev.to_mesh(); mw=np.array(p.mesh.matrix_world)
    hi=[i for i,m in enumerate(p.mesh.data.materials) if m.name.split('.')[0]=='Hair']
    me.calc_loop_triangles(); T=me.loop_triangles; nt=len(T)
    mi=np.empty(nt,'i'); T.foreach_get('material_index',mi); vi=np.empty(nt*3,'i'); T.foreach_get('vertices',vi); li=np.empty(nt*3,'i'); T.foreach_get('loops',li); vi=vi.reshape(-1,3); li=li.reshape(-1,3)
    co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)@mw[:3,:3].T+mw[:3,3]
    uv=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    sel=np.isin(mi,hi); vi=vi[sel]; li=li[sel]; A,B,C=co[vi[:,0]],co[vi[:,1]],co[vi[:,2]]; ua,ub,uc=uv[li[:,0]],uv[li[:,1]],uv[li[:,2]]
    # dP/dv
    e1,e2=B-A,C-A; d1,d2=ub-ua,uc-ua; det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; det[abs(det)<1e-12]=1e-12
    dv=(-d2[:,0:1]*e1+d1[:,0:1]*e2)/det[:,None]; ln=np.linalg.norm(dv,axis=1,keepdims=True); dv/=np.maximum(ln,1e-9)
    nr=np.cross(e1,e2); ar=np.linalg.norm(nr,axis=1); nr/=np.maximum(ar,1e-12)[:,None]; keep=(ar>1e-10); 
    # усреднить направление по вершинам (по позиции, чтобы сшить швы)
    acc={}
    key=np.round(co,4)
    vd=np.zeros_like(co)
    for k in range(3): np.add.at(vd,vi[:,k],dv*ar[:,None])
    img=None
    mt=p.mesh.data.materials[hi[0]]
    for nd in mt.node_tree.nodes:
        if nd.type=='TEX_IMAGE' and nd.image: img=nd.image; break
    al=None
    if img: W,H=img.size; px=np.empty(W*H*4,'f'); img.pixels.foreach_get(px); al=px.reshape(H,W,4)[:,:,3]
    bv=BVHTree.FromPolygons([tuple(x) for x in co],[tuple(int(a) for a in x) for x in vi])
    rng=np.random.default_rng(seed); pr=ar*keep; pr/=pr.sum(); t=rng.choice(len(vi),int(n*1.6),p=pr); r1=np.sqrt(rng.random(len(t))); r2=rng.random(len(t)); w=np.stack([1-r1,r1*(1-r2),r1*r2],1)
    P0=(np.stack([A[t],B[t],C[t]],1)*w[:,:,None]).sum(1); U0=(np.stack([ua[t],ub[t],uc[t]],1)*w[:,:,None]).sum(1)
    if al is not None:
        ok=al[np.clip((U0[:,1]%1*H).astype(int),0,H-1),np.clip((U0[:,0]%1*W).astype(int),0,W-1)]>.5; P0=P0[ok];t=t[ok]
    P0=P0[:n]; t=t[:n]; N=len(P0); half=seg//2; st=length/seg
    out=np.zeros((N,seg+1,3)); nor=np.zeros((N,seg+1,3)); 
    def dirat(tr,q):
        a=vd[vi[tr]]; # взвесить обратным расстоянием
        dd=[1/(1e-5+math.dist(q,co[v])) for v in vi[tr]]; x=a[0]*dd[0]+a[1]*dd[1]+a[2]*dd[2]; l=math.sqrt(x[0]**2+x[1]**2+x[2]**2) or 1; return x/l
    for i in range(N):
        out[i,half]=P0[i]; nor[i,half]=nr[t[i]]
        for sg in (1,-1):
            q=P0[i].copy(); tr=t[i]; d0=dirat(tr,q)*sg; stop=False
            for j in range(1,half+1):
                if not stop:
                    d=dirat(tr,q)*sg
                    if d@d0<0: d=-d
                    d=d*.7+d0*.3; d/=math.sqrt(d@d) or 1; d0=d; q2=q+d*st
                    r=bv.find_nearest(Vector(q2),.02)
                    if r[0] is None: stop=True
                    else:
                        c=np.array(r[0]); 
                        if r[3]>st*.55: q=q2; stop=True  # край пряди: чуть выступить и закончиться
                        else: q=c; tr=r[2]
                idx=half+j*sg; out[i,idx]=q if not stop else q+d0*st*.0; nor[i,idx]=nr[tr]
    ev.to_mesh_clear()
    # наружу от головы
    hc=np.array(p.pos('Head'))+np.array([0,0,.07*p.k]); s=np.sign(((out-hc)*nor).sum(2,keepdims=True)); s[s==0]=1; nor*=s
    o1=rng.random((N,1,1))**2*off; tt=np.linspace(0,1,seg+1)[None,:,None]
    cl=rng.integers(0,max(1,N//60),N); cv=rng.normal(0,1,(N//60+1,3)); 
    ph=rng.random((N,1,1))*6.28; fq=rng.uniform(4,9,(N,1,1)); nz=rng.normal(0,1,(N,1,3)); 
    out+=nor*o1+np.sin(tt*fq+ph)*nz*wave+cv[cl][:,None,:]*wave*.6
    if curl:
        a=tt*rng.uniform(14,26,(N,1,1))+ph; g=np.gradient(out,axis=1); g/=np.maximum(np.linalg.norm(g,axis=2,keepdims=True),1e-9); s1=np.cross(g,nor); out+=(np.cos(a)*nor+np.sin(a)*s1)*curl+nor*curl
    fly=rng.random(N)<.03; out[fly]+=(tt*rng.normal(0,1,(N,1,3))*.012)[fly]
    hc=bpy.data.hair_curves.new(p.name+'_hair'); hc.add_curves([seg+1]*N); hc.points.foreach_set('position',out.reshape(-1).astype('f'))
    ra=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); ra.data.foreach_set('value',(np.repeat(np.linspace(1,.35,seg+1)[None],N,0)*rad).reshape(-1).astype('f'))
    m=bpy.data.materials.new('strand'); m.use_nodes=True; tr=m.node_tree; tr.nodes.clear(); o=tr.nodes.new('ShaderNodeOutputMaterial'); h=tr.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization='COLOR'; h.inputs['Color'].default_value=(*color,1); h.inputs['Roughness'].default_value=rough; h.inputs['Radial Roughness'].default_value=.4; h.inputs['Random Roughness'].default_value=.3
    tr.links.new(h.outputs[0],o.inputs[0]); hc.materials.append(m); link(bpy.data.objects.new(p.name+'_hair',hc))
    # подложка темнее
    b=next(n for n in mt.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for l in list(b.inputs['Base Color'].links): mt.node_tree.links.remove(l)
    b.inputs['Base Color'].default_value=(*[c*.45 for c in color],1); b.inputs['Roughness'].default_value=.6; b.inputs['Specular IOR Level'].default_value=.15
def render(path,w,h,spp,look='AgX - Medium High Contrast',exp=0):
    S.render.engine='CYCLES'; c=S.cycles; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=12; c.sample_clamp_indirect=4; c.caustics_reflective=c.caustics_refractive=False
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.filepath=path; S.render.image_settings.file_format='PNG'; S.view_settings.view_transform='AgX'; S.view_settings.exposure=exp
    try: S.view_settings.look=look
    except Exception as e: print('look',e)
    bpy.ops.render.render(write_still=True)
def trim(p,dz=.012,half=.075):
    """поднять чёлку: волосы перед лицом ниже бровей поджимаются к линии бровей (в исходной позе)"""
    me=p.mesh.data; hi=[i for i,m in enumerate(me.materials) if m.name.split('.')[0]=='Hair']; vs=set()
    for f in me.polygons:
        if f.material_index in hi: vs.update(f.vertices)
    inv=p.arm.matrix_world.inverted()
    e=(p.arm.data.bones['LeftEye'].head_local+p.arm.data.bones['RightEye'].head_local)/2
    ks=me.shape_keys.key_blocks if me.shape_keys else None; b=ks[0].data if ks else me.vertices; top=e.z+.105; line=e.z+dz+.012
    n=0
    for i in vs:
        c=b[i].co
        if c.y<e.y+.012 and abs(c.x-e.x)<half and c.z<top:
            fall=max(0,min(1,(half-abs(c.x-e.x))/.022)); lo=e.z-.09
            if c.z<line+.03:
                z=line+.03*max(0,(c.z-lo))/(line+.03-lo); d=(z-c.z)*fall
                if d>0:
                    n+=1
                    if ks:
                        for k in ks: k.data[i].co.z+=d
                    me.vertices[i].co.z+=d
    print(p.name,'trim',n)
def beanie(p,color='#15181a'):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=140,v_segments=40,radius=1)
    H=p.wm('Head'); f,u=p.fwd('Head'); r=f.cross(u).normalized(); k=p.k
    for v in list(bm.verts):
        if v.co.z<-.18: bm.verts.remove(v)
    for v in bm.verts:
        a=math.atan2(v.co.y,v.co.x); z=v.co.z; rib=.0016*math.cos(a*46); cuff=.007 if z<.2 else 0
        R=1+(.02*math.sin(a*3+z*4)+.015*math.sin(a*5+1))*max(0,z); v.co=Vector((v.co.x*(.086*R+rib+cuff),v.co.y*(.107*R+rib+cuff),z*.135+(.02*max(0,z)**2)))
        v.co.y+=.02*max(0,z)
    me=bpy.data.meshes.new('beanie'); bm.to_mesh(me); 
    for f_ in me.polygons: f_.use_smooth=True
    m=mat('knit',color,.95,Sheen_Weight=.5); bump(m,700,.6,.0012); me.materials.append(m); o=link(bpy.data.objects.new('beanie',me)); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.004
    M=Matrix((r,-f,u)).transposed().to_4x4(); M.translation=p.pos('Head')+u*(.115*k)+f*(.012*k); o.matrix_world=M@Matrix.Scale(k,4)@Matrix.Rotation(math.radians(9),4,'X'); return o

def folds(m,dist=.0065):
    """складки ткани: вытянутый искажённый шум, два масштаба"""
    t=m.node_tree; b=t.nodes['Principled BSDF'] if 'Principled BSDF' in t.nodes else next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
    tc=t.nodes.new('ShaderNodeTexCoord'); prev=b.inputs['Normal'].links[0].from_socket if b.inputs['Normal'].links else None
    for sc,st,di,sx in ((5.5,1,dist,(1,1,2.6)),(15,.8,dist*.35,(1.4,1,1.8))):
        mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=sx; mp.inputs['Rotation'].default_value=(.3,.5,.2)
        n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=2; n.inputs['Distortion'].default_value=1.6
        ab=t.nodes.new('ShaderNodeMath'); ab.operation='SUBTRACT'; ab.inputs[1].default_value=.5; a2=t.nodes.new('ShaderNodeMath'); a2.operation='ABSOLUTE'; sm=t.nodes.new('ShaderNodeMath'); sm.operation='POWER'; sm.inputs[1].default_value=1.1
        u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=st; u.inputs['Distance'].default_value=di*2.2
        t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs['Vector']); t.links.new(n.outputs[0],ab.inputs[0]); t.links.new(ab.outputs[0],a2.inputs[0]); t.links.new(a2.outputs[0],sm.inputs[0]); t.links.new(sm.outputs[0],u.inputs['Height'])
        if prev: t.links.new(prev,u.inputs['Normal'])
        prev=u.outputs[0]
    t.links.new(prev,b.inputs['Normal'])
def pants(p,mi,color):
    """низ одежды отдельным материалом: связные части сетки, которые опускаются ниже колен"""
    me=p.mesh.data; par={}
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    fs=[g for g in me.polygons if g.material_index==mi]
    for g in fs:
        for v in g.vertices: par.setdefault(v,v)
    for g in fs:
        a=f(g.vertices[0])
        for v in g.vertices[1:]:
            b=f(v)
            if a!=b: par[b]=a
    lo={}
    for v in par: r=f(v); lo[r]=min(lo.get(r,9),me.vertices[v].co.z)
    hip=p.arm.data.bones['Hips'].head_local.z; m=mat('jeans',color,.85,Sheen_Weight=.2); bump(m,900,.5,.0007); folds(m,.007); me.materials.append(m); k=len(me.materials)-1; n=0
    for g in fs:
        if lo[f(g.vertices[0])]<hip*.86 and max(me.vertices[v].co.z for v in g.vertices)<hip*1.16: g.material_index=k; n+=1
    print(p.name,'pants',n,len(fs))
def puff(p,mi,d=.007):
    """ткань чуть свободнее тела"""
    me=p.mesh.data; vs=set()
    for f in me.polygons:
        if f.material_index==mi: vs.update(f.vertices)
    ks=me.shape_keys.key_blocks if me.shape_keys else []
    nm={i:me.vertices[i].normal.copy() for i in vs}; zc=p.arm.data.bones['Neck'].head_local.z
    for i in vs:
        z=me.vertices[i].co.z; k=d*max(0,min(1,(zc-z+.01)/.06)); o=nm[i]*k; me.vertices[i].co+=o
        for kb in ks: kb.data[i].co+=o
