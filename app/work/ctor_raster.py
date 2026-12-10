# Растрирует work/ctor_svg/*.svg в work/ctor_webp/<id>.webp (их подхватывает build_characters.py) (600×480, прозрачный фон, фигура снизу по центру)
import asyncio, pathlib, io
from playwright.async_api import async_playwright
from PIL import Image
W = pathlib.Path(__file__).resolve().parent; OUT = W / 'ctor_webp'; OUT.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 600, 'height': 480}, device_scale_factor=1)
        for f in sorted((W / 'ctor_svg').glob('*.svg')):
            svg = f.read_text(encoding='utf-8').replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" width="600" height="480" ', 1)
            await pg.set_content('<html><body style="margin:0;background:transparent">' + svg + '</body></html>')
            png = await pg.screenshot(omit_background=True)
            Image.open(io.BytesIO(png)).convert('RGBA').save(OUT / (f.stem + '.webp'), quality=88)
            print(f.stem)
        await b.close()
asyncio.run(main())
