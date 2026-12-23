"""Снимки приложения (/tmp/w/st3, /tmp/w/scr) -> img/*.webp"""
from PIL import Image,ImageDraw
import os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/');S='/tmp/w/st3/';A='/home/user/app5/app/assets/'
def sv(i,n,q=84):i.save(O+n+'.webp',quality=q,method=6);print(n,i.size,os.path.getsize(O+n+'.webp')//1024,'KB')
def crop(n,o,x0,y0,x1,y1,w=720):
    i=Image.open(S+n+'.png').convert('RGB').crop([round(v*3) for v in(x0,y0,x1,y1)]);sv(i.resize((w,round(i.height*w/i.width)),Image.LANCZOS),o)
for a in[('jesus','w-jesus',0,56,390,395),('jbap','w-john',0,56,390,300),('jlinks','w-links',0,30,390,465),('jfam','w-family',0,30,390,560),('jchron','w-chron',0,30,390,420),('stop','w-guide',0,489,390,775),('samaria','w-samaria',0,56,390,395),('map','w-map',60,120,390,620),('game','w-game',0,60,390,600),('home','w-formats',0,345,390,745)]:crop(*a)
for n in('home','text','shop','reader'):
    i=Image.open(S+n+'.png').convert('RGB').resize((780,1688),Image.LANCZOS);sv(i,'s-'+n,86)
at=Image.new('RGB',(5*176,4*176))
for k in range(20):at.paste(Image.open(f'/tmp/w/scr/ic{k:02}.png').convert('RGB').resize((176,176),Image.LANCZOS),(k%5*176,k//5*176))
sv(at,'icons',88)
for n in('video','social','music','comic','game','chat')+tuple(f'd{i}' for i in range(10)):
    i=Image.open(f'/tmp/w/scr/{n}.png').convert('RGB');sv(i,'g-'+n,78)
i=Image.open('/tmp/w/scr/studio.png').convert('RGB');sv(i,'g-studio',86)
for st in('anime','lowpoly','cyber','cube','dino'):
    i=Image.open(A+f'ill/jhn4-{st}.webp').convert('RGB');print(i.size);sv(i.resize((620,round(i.height*620/i.width)),Image.LANCZOS),'ill-'+st,80)
for m in('w1-hello','w3-point','w2-think'):
    i=Image.open(A+f'guide/{m}.webp').convert('RGBA');i=i.crop(i.getbbox());i.thumbnail((640,900));sv(i,'m-'+m[:2],86)
sv(Image.open(A+'brand/logo.webp').convert('RGBA'),'logo',90)
for k in range(7):sv(Image.open(f'/tmp/w/scr/i{k}.png').convert('RGB').resize((512,672),Image.LANCZOS),f'i{k}',84)
for k in range(5):sv(Image.open(f'/tmp/w/scr/p{k}.png').convert('RGB').resize((480,576),Image.LANCZOS),f'p{k}',84)
from PIL import ImageFilter
i=Image.open('/tmp/w/rec/map/0045.jpg').convert('RGB').crop((60,180,780,1180)).resize((180,250)).filter(ImageFilter.MedianFilter(9)).resize((90,125));i.save(O+'terrain.png');i.resize((360,500)).save('/tmp/w/terr.png')
