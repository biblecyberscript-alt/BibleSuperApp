from PIL import Image,ImageDraw,ImageFont
import random
I='/home/user/biblesuperapp/landing/v3/img/'
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s)
W,H=1280,720
def base(c='#141b1f'):
    m=Image.new('RGB',(W,H),c);return m,ImageDraw.Draw(m)
def put(m,f,box,crop=None):
    i=Image.open(I+f).convert('RGBA');x,y,w,h=box
    s=max(w/i.width,h/i.height);i=i.resize((int(i.width*s)+1,int(i.height*s)+1)).crop((0,0,w,h));m.paste(i,(x,y),i)
def bars(d):
    d.rectangle((0,0,W,44),fill='#0e1417');[d.ellipse((18+i*26,15,32+i*26,29),fill=c) for i,c in enumerate(('#e0604f','#e3b341','#6ab04c'))]
# макет экранов
m,d=base('#1d262b');bars(d);d.rectangle((0,44,190,H),fill='#141c20');d.rectangle((1080,44,W,H),fill='#141c20')
for i,f in enumerate(('s-home.webp','s-reader.webp','s-jesus.webp','s-shop.webp')):put(m,f,(215+i*215,150,195,422));d.text((215+i*215,120),('Главная','Чтение','Досье','Мастерская')[i],font=F(16),fill='#9ab')
for i in range(14):d.rounded_rectangle((20,70+i*42,60+random.randint(40,110),84+i*42),6,fill='#33434b' if i!=3 else '#b8e026')
for i in range(12):d.rounded_rectangle((1100,70+i*48,1100+random.randint(70,150),88+i*48),6,fill='#2b3940')
m.save('/tmp/b3/tex/design.png')
# код
m,d=base('#10171a');bars(d);random.seed(3)
for y in range(26):
    x=70+random.choice((0,26,52,78));d.text((20,60+y*25),str(y+1),font=F(14),fill='#3f5058')
    while x<random.randint(300,760):
        w=random.randint(24,120);d.rounded_rectangle((x,62+y*25,x+w,74+y*25),5,fill=random.choice(('#b8e026','#5cc3c0','#d7a867','#8fa4ae','#8fa4ae','#a58be0')));x+=w+10
put(m,'s-text.webp',(960,70,280,606));m.save('/tmp/b3/tex/code.png')
# карта, комикс, портрет
m,d=base();put(m,'v-map.webp',(0,44,980,676));bars(d);d.rectangle((980,44,W,H),fill='#141c20')
for i in range(9):d.rounded_rectangle((1005,80+i*66,1250,128+i*66),10,fill='#22303a' if i!=2 else '#5d7a13')
m.save('/tmp/b3/tex/mapw.png')
m,d=base();put(m,'g-studio.webp',(130,0,1010,720));m.save('/tmp/b3/tex/comic.png')
m,d=base('#e9e4d8');bars(d)
for i in range(4):put(m,f'p{i}.webp',(60+i*300,90,270,560))
m.save('/tmp/b3/tex/art.png')
