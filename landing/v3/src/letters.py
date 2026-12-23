"""Объёмные буквы первого экрана: контуры Roboto Flex -> geo/letters.json"""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
SRC='/tmp/npm/node_modules/@fontsource-variable/roboto-flex/files/roboto-flex-cyrillic-standard-normal.woff2'
def word(t,wdth,wght=900,tr=0):
    f=instancer.instantiateVariableFont(TTFont(SRC),dict(opsz=144,slnt=0,wdth=wdth,wght=wght));gs=f.getGlyphSet();cm=f.getBestCmap();x=0;L=[]
    for ch in t:
        g=gs[cm[ord(ch)]];p=DecomposingRecordingPen(gs);g.draw(p);c=[]
        for op,a in p.value:
            pts=[[round(q[0]+x),round(q[1])] for q in a if q]
            if op=='qCurveTo':  # цепочка квадратичных кривых
                for i in range(len(pts)-1):
                    e=pts[i+1] if i==len(pts)-2 else [(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];c.append(['Q',*pts[i],*e])
            elif op in('moveTo','lineTo'):c.append([op[0].upper(),*pts[0]])
            elif op=='curveTo':c.append(['C',*sum(pts,[])])
        L.append(c);x+=g.width+tr
    return dict(w=x-tr,cap=f['OS/2'].sCapHeight,g=L)
D={'a':word('ПЛАТФОРМА',92,900,-6),'b':word('БИБЛЕЙСКИХ',92,900,-6),'c':word('ИНСТРУМЕНТОВ',151,1000,-10),'a2':word('ПЛАТФОРМА',125,900,-6),'b2':word('БИБЛЕЙСКИХ',112,900,-6),'c2':word('ИНСТРУМЕНТОВ',84,900,-6)}
for k,v in D.items():print(k,v['w'],v['cap'])
json.dump(D,open('../geo/letters.json','w'),separators=(',',':'))
