"""Объёмные буквы первого экрана: контуры Roboto Flex -> geo/letters.json"""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
SRC='/tmp/npm/node_modules/@fontsource-variable/roboto-flex/files/roboto-flex-cyrillic-standard-normal.woff2'
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
def flat(p0,pts,op):   # кривая -> точки
    o=[];n=7
    if op=='qCurveTo':
        for i in range(len(pts)-1):
            c=pts[i];e=pts[i+1] if i==len(pts)-2 else((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
            o+=[((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*e[1]) for t in[(j+1)/n for j in range(n)]];p0=e
    return o or pts
def word(t,wdth,wght=900,tr=0):
    f=instancer.instantiateVariableFont(TTFont(SRC),dict(opsz=144,slnt=0,wdth=wdth,wght=wght));gs=f.getGlyphSet();cm=f.getBestCmap();x=0;L=[]
    for ch in t:
        g=gs[cm[ord(ch)]];p=DecomposingRecordingPen(gs);g.draw(p);cs=[];cur=[]
        for op,a in p.value:
            if op=='moveTo':cur=[a[0]];cs.append(cur)
            elif op=='lineTo':cur.append(a[0])
            elif op=='qCurveTo':cur+=flat(cur[-1],a,op)
        ar=lambda c:sum(c[i-1][0]*c[i][1]-c[i][0]*c[i-1][1] for i in range(len(c)))
        sg=max((ar(c) for c in cs),key=abs,default=0)
        if not sg:x+=g.width+tr;continue
        so=unary_union([Polygon(c).buffer(0) for c in cs if ar(c)*sg>0]);ho=[Polygon(c).buffer(0) for c in cs if ar(c)*sg<0]
        if ho:so=so.difference(unary_union(ho))
        for q in(so.geoms if hasattr(so,'geoms') else [so]):
            q=orient(q.simplify(2));R=lambda r:[round(v) for u in list(r.coords)[:-1] for v in(u[0]+x,u[1])];L.append([R(q.exterior)]+[R(i) for i in q.interiors])
        x+=g.width+tr
    return dict(w=x-tr,cap=f['OS/2'].sCapHeight,g=L)
D={'a':word('ПЛАТФОРМА',92,900,-6),'b':word('БИБЛЕЙСКИХ',92,900,-6),'c':word('ИНСТРУМЕНТОВ',151,1000,-10),'a2':word('ПЛАТФОРМА',125,900,-6),'b2':word('БИБЛЕЙСКИХ',112,900,-6),'c2':word('ИНСТРУМЕНТОВ',84,900,-6)}
for k,v in D.items():print(k,v['w'],v['cap'])
json.dump(D,open('../geo/letters.json','w'),separators=(',',':'))
