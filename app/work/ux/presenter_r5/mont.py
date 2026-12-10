import sys
from PIL import Image
names=sys.argv[2:]; out=sys.argv[1]
ims=[Image.open(n+'.png').convert('RGB') for n in names]
h=700; ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]
W=sum(i.width for i in ims)+6*(len(ims)-1); m=Image.new('RGB',(W,h),'white'); x=0
for i in ims: m.paste(i,(x,0)); x+=i.width+6
m.save(out+'.png')
