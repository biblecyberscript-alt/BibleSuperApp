"""Мини-лепка: гладкие формы из примитивов (SDF) -> сетка треугольников с тенями в углах (AO)."""
import numpy as np, json
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
import fast_simplification as fs
V=lambda *a:np.array(a,np.float32)
def rot(ax,ay,az):
    c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]]);Y=np.array([[c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]]);Z=np.array([[c(az),-s(az),0],[s(az),c(az),0],[0,0,1]])
    return (Y@X@Z).astype(np.float32)
class Field:
    def __init__(s,lo,hi,h,k=.25):
        s.lo=V(*lo);s.h=h;s.n=np.ceil((V(*hi)-s.lo)/h).astype(int)+1;s.d=np.full(s.n,.9,np.float32);s.k=k
        s.ax=[s.lo[i]+h*np.arange(s.n[i],dtype=np.float32) for i in range(3)]
    def _box(s,a,b,m):
        i0=np.clip(np.floor((a-m-s.lo)/s.h).astype(int),0,s.n);i1=np.clip(np.ceil((b+m-s.lo)/s.h).astype(int)+1,0,s.n)
        sl=tuple(slice(*t) for t in zip(i0,i1));g=np.meshgrid(*[s.ax[i][sl[i]] for i in range(3)],indexing='ij',sparse=True);return sl,g
    def add(s,f,a,b,k=None,cut=False):
        k=s.k if k is None else k;sl,(x,y,z)=s._box(np.asarray(a,np.float32),np.asarray(b,np.float32),k+3*s.h)
        if s.d[sl].size==0:return s
        d=f(x,y,z);o=s.d[sl]
        if cut:d=-d;h=np.maximum(k-abs(o-d),0)/max(k,1e-6);s.d[sl]=np.maximum(o,d)+h*h*k*.25
        else:h=np.maximum(k-abs(o-d),0)/max(k,1e-6);s.d[sl]=np.minimum(o,d)-h*h*k*.25
        return s
    def cap(s,p,q,r0,r1=None,k=None,cut=False,w=0,wf=9.):
        p,q=V(*p),V(*q);r1=r0 if r1 is None else r1;u=q-p;L=float(u@u);R=max(r0,r1)
        def f(x,y,z):
            t=np.clip(((x-p[0])*u[0]+(y-p[1])*u[1]+(z-p[2])*u[2])/L,0,1)
            d=np.sqrt((x-p[0]-u[0]*t)**2+(y-p[1]-u[1]*t)**2+(z-p[2]-u[2]*t)**2)-(r0+(r1-r0)*t)
            if w:d=d-w*np.sin(t*wf*np.sqrt(L)+2.2*np.sin(3.1*x+1.7*y)+2.*np.sin(2.3*z-1.3*y))
            return d
        return s.add(f,np.minimum(p,q)-R,np.maximum(p,q)+R,k,cut)
    def ell(s,c,r,R=None,k=None,cut=False,w=0):
        c,r=V(*c),V(*r);M=np.eye(3,dtype=np.float32) if R is None else R;m=float(max(r))
        def f(x,y,z):
            x,y,z=x-c[0],y-c[1],z-c[2];a=M[0,0]*x+M[1,0]*y+M[2,0]*z;b=M[0,1]*x+M[1,1]*y+M[2,1]*z;e=M[0,2]*x+M[1,2]*y+M[2,2]*z
            k0=np.sqrt((a/r[0])**2+(b/r[1])**2+(e/r[2])**2);k1=np.sqrt((a/r[0]**2)**2+(b/r[1]**2)**2+(e/r[2]**2)**2)+1e-6
            d=k0*(k0-1)/k1
            if w:d=d-w*np.sin(4.*a+2*np.sin(3*b))*np.sin(3.3*b+1.7*e)
            return d
        return s.add(f,c-m,c+m,k,cut)
    def box(s,c,b,r=.1,R=None,k=None,cut=False):
        c,b=V(*c),V(*b);M=np.eye(3,dtype=np.float32) if R is None else R;m=float(np.linalg.norm(b))
        def f(x,y,z):
            x,y,z=x-c[0],y-c[1],z-c[2];q=[abs(M[0,i]*x+M[1,i]*y+M[2,i]*z)-b[i]+r for i in range(3)]
            return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
        return s.add(f,c-m,c+m,k,cut)
    def tor(s,c,R0,r,R=None,k=None,sy=1.):
        c=V(*c);M=np.eye(3,dtype=np.float32) if R is None else R;m=R0+r
        def f(x,y,z):
            x,y,z=x-c[0],y-c[1],z-c[2];a=M[0,0]*x+M[1,0]*y+M[2,0]*z;b=(M[0,1]*x+M[1,1]*y+M[2,1]*z)/sy;e=M[0,2]*x+M[1,2]*y+M[2,2]*z
            return np.sqrt((np.sqrt(a*a+e*e)-R0)**2+b*b)-r
        return s.add(f,c-m,c+m,k)
class Model:
    """parts: {имя:(Field,цвет)}; все поля на одной решётке"""
    def __init__(s,lo,hi,h):s.lo,s.hi,s.h=lo,hi,h;s.parts=[];s.grp=0
    def part(s,col,k=.25,tris=4000,mat=0):f=Field(s.lo,s.hi,s.h,k);s.parts.append([f,col,tris,s.grp]);return f
    def build(s,floor=0.,carve=True):
        F=[p[0].d for p in s.parts];U=np.minimum.reduce(F)
        if floor is not None:y=s.parts[0][0].ax[1][None,:,None];U=np.minimum(U,np.broadcast_to(y-floor,U.shape))
        out={}
        for f,col,tris,grp in s.parts:
            P,N,C,I=out.setdefault(grp,([],[],[],[]));n=sum(map(len,P))
            if f.d.min()>0:continue
            v,t,_,_=marching_cubes(f.d,0.)
            t=t[:,::-1].copy()
            if len(t)>tris:v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=tris,agg=5)
            g=[map_coordinates(np.gradient(f.d,axis=i),v.T,order=1) for i in range(3)];nn=np.stack(g,1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
            if (fn*nn[t[:,0]]).sum()<0:t=t[:,::-1]
            ao=np.ones(len(v))
            for d,w in ((.12,.9),(.3,.65),(.62,.4)):
                q=v+nn*(d/s.h);ao-=w*np.clip(1-map_coordinates(U,q.T,order=1,mode='nearest')/d,0,1)*.62
            ao=np.clip(ao,.16,1)
            c=np.ones((len(v),4));c[:,:3]=np.array(col)[None];c[:,3]=ao
            P.append(v*s.h+s.parts[0][0].lo);N.append(nn);C.append(c);I.append(t+n)
        r={g:tuple(np.concatenate(x) for x in q) for g,q in out.items()}
        return r[0] if list(r)==[0] else r
def hexc(h):
    c=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]);return tuple(c)   # sRGB, в линейное переводит шейдер
def save(path,models):
    """[{name:(P,N,C,I)}] -> json-заголовок + квантованные буферы: pos u16x3+pad, normal i8x4, color u8x4, index u16/u32"""
    head={};blob=b''
    def put(a):
        nonlocal blob
        o=len(blob);b=a.tobytes();blob+=b+b'\0'*((-len(b))%4);return [o,int(a.size)]
    for name,(P,N,C,I) in models.items():
        lo=P.min(0);sz=float((P.max(0)-lo).max());q=np.zeros((len(P),4),np.uint16);q[:,:3]=np.round((P-lo)/sz*65535)
        nn=np.zeros((len(P),4),np.int8);nn[:,:3]=np.round(N*127);cc=np.round(np.clip(C,0,1)*255).astype(np.uint8)
        I=I.astype(np.uint16 if len(P)<65536 else np.uint32)
        head[name]=dict(lo=[round(float(x),4) for x in lo],s=round(sz,4),p=put(q),n=put(nn),c=put(cc),i=put(I.ravel()),i32=bool(len(P)>=65536))
        print(name,len(P),'v',len(I),'t')
    h=json.dumps(head).encode();h+=b' '*((-len(h)-4)%4)
    open(path,'wb').write(np.uint32(len(h)).tobytes()+h+blob);print(path,(len(h)+len(blob))//1024,'KB')
