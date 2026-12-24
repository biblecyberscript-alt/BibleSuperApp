# Земля из открытых снимков NASA (через пакет three-globe): день, ночные огни, облака, атмосфера
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
D='/tmp/w/npm/package/example/'
L=lambda p,m='RGB':np.asarray(Image.open(D+p).convert(m))
day,night,cl,top,wat=L('img/earth-blue-marble.jpg'),L('img/earth-night.jpg'),np.asarray(Image.open(D+'clouds/clouds.png').convert('RGBA'))[...,3],L('img/earth-topology.png','L'),L('img/earth-water.png','L')
print(day.shape,night.shape,cl.shape,top.shape)
N=1400;S=N*2;R=S*.47
y,x=np.mgrid[0:S,0:S].astype(np.float32);x=(x-S/2)/R;y=-(y-S/2)/R;r2=x*x+y*y;r=np.sqrt(r2);inn=r2<1;z=np.sqrt(np.clip(1-r2,0,1))
la0,lo0=np.radians(27),np.radians(27)
Y=y*np.cos(la0)+z*np.sin(la0);Z=z*np.cos(la0)-y*np.sin(la0)
lat=np.arcsin(np.clip(Y,-1,1));lon=np.arctan2(x,Z)+lo0
def samp(t,dl=0):
    h,w=t.shape[:2];u=((lon+dl)/(2*np.pi)+.5)%1*(w-1);v=(.5-lat/np.pi)*(h-1);a=np.clip(u.astype(int),0,w-2);b=np.clip(v.astype(int),0,h-2);f=(u-a);g=(v-b)
    if t.ndim==3:f=f[...,None];g=g[...,None]
    return ((t[b,a]*(1-f)+t[b,a+1]*f)*(1-g)+(t[b+1,a]*(1-f)+t[b+1,a+1]*f)*g).astype(np.float32)/255
sun=np.array([-.62,.42,.66]);sun/=np.linalg.norm(sun);nl=x*sun[0]+y*sun[1]+z*sun[2]
d=np.clip((nl+.06)/.5,0,1);d=d*d*(3-2*d);lit=np.clip(nl,0,1)**.7
DY=samp(day)**1.05;c=samp(cl,.35);W=samp(wat);h=sun+np.array([0,0,1]);h/=np.linalg.norm(h);sp=np.clip(x*h[0]+y*h[1]+z*h[2],0,1)**60*W*.45
col=DY*(lit*1.45)[...,None]+sp[...,None]*np.array([1,.95,.85]);cc=(c*.8)[...,None];col=col*(1-cc)+cc*(lit*1.15)[...,None]*np.array([1,1,1.02])
n=samp(night)[...,0:1];n=np.clip(n-.16,0,1)*2.1*np.array([1.1,.82,.5]);col=col*d[...,None]+n*(1-d)[...,None]*(1-c*.6)[...,None]
rim=(1-z)**3.2*np.clip(nl+.35,0,1);col+=rim[...,None]*np.array([.28,.62,.85])*1.05
g=np.exp(-np.clip(r-1,0,1)*62)*np.clip(x*sun[0]+y*sun[1]+.35,0,1)*.5;out=g[...,None]*np.array([.22,.55,.75])
e=np.clip((1-r)*R,0,1)[...,None];im=np.where(inn[...,None],col*e+out*(1-e),out)
im=np.clip(im,0,1)**(1/1.12);Image.fromarray((im*255).astype(np.uint8)).resize((N,N),Image.LANCZOS).save('/home/user/biblesuperapp/landing/v3/img/earth.webp',quality=88)
