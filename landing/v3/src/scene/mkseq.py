import sys,json,os,glob
from PIL import Image
name,K=sys.argv[1],[int(x) for x in sys.argv[2].split(',')]
q=json.load(open(f'/tmp/b3/seq/{name}.json')); out='/home/user/biblesuperapp/landing/v3/seq'; tot=0
for f in glob.glob(f'{out}/{name.lower()}[0-9]*'): os.remove(f)
for n,k in enumerate(K):
    p=f'{out}/{name.lower()}{n:02d}.webp'; Image.open(f'/tmp/b3/seq/{name}_{k:03d}.png').convert('RGB').save(p,quality=84,method=5); tot+=os.path.getsize(p)
def four(v):
    if len(v)==4: return v
    def X(a,b,c,d):
        x1,y1,x2,y2,x3,y3,x4,y4=*a,*b,*c,*d; D=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4); A=x1*y2-y1*x2; B=x3*y4-y3*x4
        return [round((A*(x3-x4)-(x1-x2)*B)/D,5),round((A*(y3-y4)-(y1-y2)*B)/D,5)]
    R,T,L,B=(v[35],v[0]),(v[8],v[9]),(v[17],v[18]),(v[26],v[27])
    return [X(*L,*B),X(*B,*R),X(*R,*T),X(*T,*L)]
json.dump([four(q[str(k)]) for k in K],open(f'{out}/{name.lower()}.json','w'),separators=(',',':')); print(len(K),tot//1024,'KB')
