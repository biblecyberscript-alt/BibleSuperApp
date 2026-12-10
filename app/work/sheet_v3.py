import sys, pathlib
from PIL import Image
D = pathlib.Path(__file__).resolve().parent / 'shots_v3'
names, out = sys.argv[2:], sys.argv[1]
ims = [Image.open(D / (n + '.png')).resize((390, 844)) for n in names]
sh = Image.new('RGB', (390 * len(ims) + 10 * (len(ims) - 1), 844), 'white')
for i, im in enumerate(ims): sh.paste(im, (i * 400, 0))
sh.save(D / (out + '.png'))
