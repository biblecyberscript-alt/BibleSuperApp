from PIL import Image, ImageFilter, ImageChops, ImageDraw
import numpy as np, json
FW,FH=480,1039
def L(n): return Image.open(n).convert('RGBA')
def fr(im): return im.resize((FW,FH),Image.LANCZOS)
old=Image.open('/tmp/shots/m-scr-before-hw.webp').convert('RGB') if False else None
src=Image.open('/home/user/biblesuperapp/landing/reel-live/img/m-scr.webp').convert('RGB')  # 600x1298 ×12
mission=[src.crop((0,i*1298,600,(i+1)*1298)).convert('RGBA') for i in range(6)]
# --- путеводитель: оверлей с прозрачностью (только шторка и персонаж)
gd=np.asarray(L('/tmp/shots/h2-guide.png')).astype(int); rd=np.asarray(L('/tmp/shots/h2-reader.png')).astype(int)
diff=np.abs(gd[:,:,:3]-rd[:,:,:3]).sum(2)
a=np.zeros(diff.shape,np.uint8); a[diff>36]=255; a[:780]=0; a[:1058,:508]=0
st=1058  # верх шторки (529 css)
a[st+40:]=255
m=Image.fromarray(a).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
gov=Image.open('/tmp/shots/h2-guide.png').convert('RGBA'); gov.putalpha(m)
# --- Пётр: шторка от верхней кромки, скруглённые углы
pe=Image.open('/tmp/shots/h2-peter.png').convert('RGBA'); pa=np.asarray(pe).astype(int)
colm=pa[:,390,:3].sum(1); top=next(y for y in range(150,500) if colm[y]-colm[y-3]>90); print('peter top',top)
mk=Image.new('L',pe.size,0); ImageDraw.Draw(mk).rounded_rectangle((0,top,pe.width,pe.height+80),radius=56,fill=255); pe.putalpha(mk)
frames={'shop0':L('/tmp/shots/h-shop0.png'),'shop1':L('/tmp/shots/h-shop1.png'),'reader':L('/tmp/shots/h2-reader.png'),'guideOv':gov,'peterOv':pe,
 'links':L('/tmp/shots/h2-links.png'),'chron':L('/tmp/shots/h2-chron.png'),'map':L('/tmp/shots/g-map600.png'),'ill0':L('/tmp/shots/h2-ill0.png'),'ill1':L('/tmp/shots/h2-ill1.png'),
 'ill2':L('/tmp/shots/h2-ill2.png'),'home':L('/tmp/shots/h2-home.png'),'glist':L('/tmp/shots/h2-glist.png'),'splash':L('/tmp/shots/h2-splash.png'),'gbg':L('/tmp/shots/h2-gbg.png'),'card':L('/tmp/shots/h2-card.png')}
S=Image.new('RGBA',(FW*3,FH*8),(0,0,0,0))
slots={}
allf=[('m%d'%i,f) for i,f in enumerate(mission)]+list(frames.items())
for s,(k,im) in enumerate(allf):
    S.paste(fr(im),((s%3)*FW,(s//3)*FH)); slots[k]=s
S.save('/home/user/biblesuperapp/landing/reel-live/img/m-scr.webp',quality=80,method=6)
json.dump({'slots':slots,'peterTop':top/2},open('/tmp/shots/h2-slots.json','w'))
print(slots)
S.resize((360,2078)).save('/tmp/shots/hsprite-s.png')
