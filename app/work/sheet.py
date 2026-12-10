import sys
from PIL import Image
names = sys.argv[2:]; out = sys.argv[1]
ims = [Image.open('shots/' + n + '.png').resize((390, 844)) for n in names]
W = Image.new('RGB', (len(ims) * 400, 844), 'white')
for i, im in enumerate(ims): W.paste(im, (i * 400, 0))
W.save(out)
